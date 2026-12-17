param([switch]$Apply)
$ErrorActionPreference = 'Stop'
$taskTeacher = 'ede13563-8159-45ad-981a-4b09c78e9a76'
$taskStudent = '909d4335-8a72-46de-9c5c-70cde8147382'
$taskProfiles = docker exec profile-service-profile-db-1 psql -U profile_user -d profile_service -At -c "SELECT COUNT(*) FROM users WHERE status=0 AND ((username='teacher-test' AND user_id='$taskTeacher' AND role=1) OR (username='student-test' AND user_id='$taskStudent' AND role=0));"
if ($LASTEXITCODE -ne 0 -or "$taskProfiles".Trim() -ne '2') { throw 'Expected active teacher-test and student-test profiles. No data changed.' }
$taskEncoding = $OutputEncoding
try {
    $OutputEncoding = [Text.UTF8Encoding]::new($false)
    $taskWrite = if ($Apply) { 'true' } else { 'false' }
    Get-Content -LiteralPath (Join-Path $PSScriptRoot 'seed-presentation-demo.js') -Raw -Encoding UTF8 |
        docker exec -i -e "DEMO_OWNER_ID=$taskTeacher" -e "DEMO_STUDENT_ID=$taskStudent" -e "DEMO_WRITE=$taskWrite" memap-mongo mongosh --quiet --file /dev/stdin
    if ($LASTEXITCODE -ne 0) { throw 'Demo fixture failed; no automatic delete/overwrite attempted.' }
} finally { $OutputEncoding = $taskEncoding }
