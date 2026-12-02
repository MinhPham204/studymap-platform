param(
    [Parameter(Mandatory = $true)][Guid]$StudentId,
    [Parameter(Mandatory = $true)][Guid]$OwnerId,
    [Parameter(Mandatory = $true)][string]$Username,
    [Parameter(Mandatory = $true)][string]$Email,
    [string]$FirstName = 'Demo',
    [string]$LastName = 'Student',
    [string]$PostgresContainer = 'profile-service-profile-db-1',
    [string]$PostgresUser = 'profile_user',
    [string]$MongoContainer = 'memap-mongo',
    [string]$DockerNetwork = 'memap-org-all-repo_memap-network'
)
$ErrorActionPreference = 'Stop'
$taskMongoInspection = docker inspect $MongoContainer | ConvertFrom-Json
if ($LASTEXITCODE -ne 0) { throw 'MongoDB container not found.' }
if ($DockerNetwork -notin $taskMongoInspection[0].NetworkSettings.Networks.PSObject.Properties.Name) {
    docker network connect $DockerNetwork $MongoContainer
    if ($LASTEXITCODE -ne 0) { throw 'Failed to attach MongoDB to the StudyMap network.' }
}
function ConvertTo-SqlLiteral([string]$Value) { return "'" + $Value.Replace("'", "''") + "'" }
$taskStudentSql = ConvertTo-SqlLiteral $StudentId.ToString()
$taskUsernameSql = ConvertTo-SqlLiteral $Username
$taskEmailSql = ConvertTo-SqlLiteral $Email
$taskFirstNameSql = ConvertTo-SqlLiteral $FirstName
$taskLastNameSql = ConvertTo-SqlLiteral $LastName
$taskProfileIdSql = ConvertTo-SqlLiteral ([Guid]::NewGuid().ToString())
$taskSql = @"
INSERT INTO users (id, user_id, username, email, first_name, last_name, role, status, join_at)
VALUES ($taskProfileIdSql, $taskStudentSql, $taskUsernameSql, $taskEmailSql, $taskFirstNameSql, $taskLastNameSql, 0, 0, CURRENT_TIMESTAMP)
ON CONFLICT DO NOTHING;
SELECT username, user_id FROM users WHERE user_id = $taskStudentSql;
"@
$taskOldOutputEncoding = $OutputEncoding
try {
    $OutputEncoding = [System.Text.UTF8Encoding]::new($false)
    $taskSql | docker exec -i $PostgresContainer psql -U $PostgresUser -d profile_service -v ON_ERROR_STOP=1
    if ($LASTEXITCODE -ne 0) { throw 'Failed to seed student profile.' }
    $taskProfileExists = docker exec $PostgresContainer psql -U $PostgresUser -d profile_service -At -c "SELECT COUNT(*) FROM users WHERE user_id = $taskStudentSql;"
    if ($LASTEXITCODE -ne 0 -or "$taskProfileExists".Trim() -ne '1') { throw 'Student profile missing or conflicting with another user.' }
    $taskOwnerExists = docker exec $PostgresContainer psql -U $PostgresUser -d profile_service -At -c "SELECT COUNT(*) FROM users WHERE user_id = $(ConvertTo-SqlLiteral $OwnerId.ToString());"
    if ($LASTEXITCODE -ne 0 -or "$taskOwnerExists".Trim() -ne '1') { throw 'Owner must have an existing local profile.' }
    Get-Content -LiteralPath (Join-Path $PSScriptRoot 'seed-learning-demo.js') -Raw -Encoding UTF8 |
        docker exec -i -e "DEMO_STUDENT_ID=$StudentId" -e "DEMO_OWNER_ID=$OwnerId" $MongoContainer mongosh --quiet --file /dev/stdin
    if ($LASTEXITCODE -ne 0) { throw 'Failed to seed learning demo data.' }
} finally {
    $OutputEncoding = $taskOldOutputEncoding
}
