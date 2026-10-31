<#
Nạp bù các node chưa có vector trong môi trường Docker local hiện tại.
Mặc định chỉ kiểm kê; dùng -Apply để phát sự kiện qua consumer ingest hiện hữu.
Không cập nhật MongoDB, không ghi lại vector đã có, không cấu hình đồng bộ tự động.
Embedding sử dụng API key của roadmap-ai-service và có thể phát sinh phí OpenAI.
#>
[CmdletBinding()]
param(
    [switch]$Apply,
    [ValidateRange(1, 10000)][int]$Limit = 10000
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.UTF8Encoding]::new($false)

function Get-ContainerEnvironment([string]$Name) {
    $raw = docker inspect $Name
    if ($LASTEXITCODE -ne 0) { throw "Không đọc được container $Name." }
    $info = @($raw | ConvertFrom-Json)[0]
    $values = @{}
    foreach ($entry in $info.Config.Env) {
        $pair = $entry -split '=', 2
        $values[$pair[0]] = $pair[1]
    }
    return $values
}

function Get-VectorCount([string]$RoadmapId, [string]$NodeId) {
    $roadmapSql = $RoadmapId.Replace("'", "''")
    $nodeSql = $NodeId.Replace("'", "''")
    $sql = "SELECT count(*) FROM ai.vector_store WHERE metadata->>'roadmapId'='$roadmapSql' AND metadata->>'nodeId'='$nodeSql' AND embedding IS NOT NULL AND length(content)>0;"
    $result = docker exec memap-org-all-repo-ai-db-1 psql -U roadmap_ai -d roadmap_ai -X -t -A -v ON_ERROR_STOP=1 -c $sql
    if ($LASTEXITCODE -ne 0) { throw 'Không kiểm tra được vector store.' }
    return [int](($result -join '').Trim())
}

$aiEnvironment = Get-ContainerEnvironment 'roadmap-ai-service'
if ($aiEnvironment['POSTGRES_URL'] -ne 'jdbc:postgresql://ai-db:5432/roadmap_ai' -or $aiEnvironment['PGVECTOR_SCHEMA'] -ne 'ai') {
    throw 'Cấu hình DB khác môi trường local đã khảo sát; dừng để tránh nạp nhầm.'
}

# Đọc nội dung vào bộ nhớ; không xuất bài học hoặc thông tin đăng nhập ra console.
# Nguồn MongoDB của AI phải khớp nguồn roadmap trước khi thực hiện nạp bù.
$mongoScript = @'
const source = db.getSiblingDB('roadmap_service');
const target = db.getSiblingDB('roadmap_ai');
const entries = [];
for (const roadmap of source.RoadMap.find({is_deleted: {$ne: true}})) {
  const copy = target.RoadMap.findOne({_id: roadmap._id, is_deleted: {$ne: true}});
  for (const node of roadmap.nodes || []) {
    const content = typeof node.content === 'string' ? node.content : '';
    if (!content.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').trim()) continue;
    if (!node.nodeId) throw new Error('Node missing nodeId');
    const mirroredNode = copy && (copy.nodes || []).find(n => n.nodeId === node.nodeId);
    if (!mirroredNode || mirroredNode.content !== content) {
      throw new Error('AI MongoDB source differs from roadmap source; stop backfill');
    }
    entries.push({roadmapId: String(roadmap._id), node: {nodeId: node.nodeId, label: node.label || '', content}});
  }
}
entries.sort((a,b) => b.node.content.length - a.node.content.length);
print(JSON.stringify(entries));
'@
$rawEntries = $mongoScript | docker exec -i memap-mongo mongosh --quiet --file /dev/stdin
if ($LASTEXITCODE -ne 0) { throw 'Không kiểm kê được nguồn node; chưa phát sự kiện.' }
$entries = @((($rawEntries -join "`n") | ConvertFrom-Json))
$duplicates = @($entries | Group-Object { $_.node.nodeId } | Where-Object Count -gt 1)
if ($duplicates.Count -gt 0) { throw 'Có nodeId trùng giữa các roadmap; cần xử lý filter RAG trước.' }

$pending = @()
$existing = 0
foreach ($entry in $entries) {
    if ((Get-VectorCount $entry.roadmapId $entry.node.nodeId) -gt 0) { $existing++ }
    else { $pending += $entry }
}
Write-Output "Node có nội dung: $($entries.Count); đã có vector: $existing; chưa có vector: $($pending.Count)."
if (-not $Apply) {
    Write-Output 'DRY RUN: chưa phát sự kiện hoặc gọi embedding API. Dùng -Apply để nạp các node còn thiếu.'
    return
}

$rabbitEnvironment = Get-ContainerEnvironment 'rabbitmq'
$rabbitUser = $rabbitEnvironment['RABBITMQ_DEFAULT_USER']
$rabbitPassword = $rabbitEnvironment['RABBITMQ_DEFAULT_PASS']
if (-not $rabbitUser -or -not $rabbitPassword) { throw 'Thiếu thông tin quản trị RabbitMQ của môi trường local.' }
$basic = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("${rabbitUser}:${rabbitPassword}"))
$headers = @{ Authorization = "Basic $basic" }
$baseUrl = 'http://127.0.0.1:15672/api'
try {
    $queue = Invoke-RestMethod -Uri "$baseUrl/queues/%2F/ai.ingest.node.queue" -Headers $headers -Method Get
} catch { throw 'Không đọc được hàng đợi RabbitMQ local; chưa phát sự kiện.' }
if ($queue.consumers -lt 1) { throw 'Không có consumer ingest đang chạy.' }
if ($queue.messages -gt 0) { throw 'Hàng đợi đang có tác vụ; đợi xử lý xong trước khi nạp bù.' }

$selected = @($pending | Select-Object -First $Limit)
$completed = 0
foreach ($entry in $selected) {
    $payload = $entry | ConvertTo-Json -Depth 8 -Compress
    $request = @{
        properties = @{
            content_type = 'application/json'
            delivery_mode = 2
            headers = @{ '__TypeId__' = 'com.techmap.aiservice.dto.rabbitmq.IngestNodeMessage' }
        }
        routing_key = 'ingest.node'
        payload = $payload
        payload_encoding = 'string'
    } | ConvertTo-Json -Depth 10 -Compress
    try {
        $result = Invoke-RestMethod -Uri "$baseUrl/exchanges/%2F/ai.events.exchange/publish" -Headers $headers -Method Post -ContentType 'application/json' -Body ([Text.Encoding]::UTF8.GetBytes($request))
    } catch { throw 'Không phát được sự kiện ingest; dừng, không in payload chứa nội dung bài học.' }
    if (-not $result.routed) { throw 'Sự kiện ingest không được định tuyến đến queue.' }
    $deadline = [DateTime]::UtcNow.AddSeconds(45)
    $chunks = 0
    do {
        Start-Sleep -Milliseconds 750
        $chunks = Get-VectorCount $entry.roadmapId $entry.node.nodeId
    } while ($chunks -eq 0 -and [DateTime]::UtcNow -lt $deadline)
    if ($chunks -eq 0) { throw "Không thấy vector sau 45 giây cho node $($entry.node.nodeId). Kiểm tra log ingest trước khi chạy lại." }
    $completed++
    Write-Output "PASS $completed/$($selected.Count): node=$($entry.node.nodeId); chunks=$chunks."
}
Write-Output "Hoàn tất nạp bù: $completed node. Không thay đổi Hocuspocus hoặc MongoDB nguồn."
