param(
    [Parameter(Mandatory = $true)][Guid]$TeacherId,
    [switch]$Apply,
    [string]$MongoContainer = 'memap-mongo',
    [string]$PostgresContainer = 'profile-service-profile-db-1'
)
$ErrorActionPreference = 'Stop'
# Fixed username/role prevents accidentally targeting another profile with a copied UUID.
$taskProfile = docker exec $PostgresContainer psql -U profile_user -d profile_service -At -c "SELECT COUNT(*) FROM users WHERE user_id = '$TeacherId' AND username = 'teacher-test' AND role = 1 AND status = 0;"
if ($LASTEXITCODE -ne 0 -or "$taskProfile".Trim() -ne '1') { throw 'Expected one active teacher-test teacher profile. No data changed.' }
$taskPreviousEncoding = $OutputEncoding
try {
    $OutputEncoding = [System.Text.UTF8Encoding]::new($false)
    $taskWrite = if ($Apply) { 'true' } else { 'false' }
    Get-Content -LiteralPath (Join-Path $PSScriptRoot 'seed-teacher-ai-demo.js') -Raw -Encoding UTF8 |
        docker exec -i -e "DEMO_TEACHER_ID=$TeacherId" -e "DEMO_WRITE=$taskWrite" $MongoContainer mongosh --quiet --file /dev/stdin
    if ($LASTEXITCODE -ne 0) { throw 'Teacher AI fixture operation failed. No automatic cleanup or overwrite was attempted.' }
} finally { $OutputEncoding = $taskPreviousEncoding }
