param([switch]$Apply)
$ErrorActionPreference = 'Stop'
$mongo = 'memap-mongo'
$postgres = 'memap-org-all-repo-profile-db-1'
$keycloak = 'memap-keycloak'
# Không nhận URI từ .env hoặc tham số để tránh seed nhầm server chung.
$endpoint = docker context inspect --format '{{.Endpoints.docker.Host}}'
if ($LASTEXITCODE -ne 0 -or "$endpoint" -notmatch '^npipe:') { throw 'Only local Docker Desktop named-pipe context is allowed.' }
foreach ($container in @($mongo, $postgres)) {
    $info = docker inspect $container | ConvertFrom-Json
    if ($LASTEXITCODE -ne 0 -or $info[0].Config.Labels.'com.docker.compose.project' -ne 'memap-org-all-repo') {
        throw "Unexpected local database container: $container"
    }
}
function Read-DemoAccount([string]$Username, [string]$Role) {
    $result = docker exec $keycloak /opt/keycloak/bin/kcadm.sh get users -r tech_map -q "username=$Username" -q exact=true --fields id,username,email,enabled,firstName,lastName
    if ($LASTEXITCODE -ne 0) { throw 'Authenticate the local kcadm CLI before running this script; no data changed.' }
    $users = @((($result -join "`n") | ConvertFrom-Json))
    if ($users.Count -ne 1 -or $users[0].username -ne $Username -or !$users[0].enabled -or !$users[0].email) {
        throw "Expected exactly one enabled $Username with email in local Keycloak."
    }
    $account = $users[0]
    $rolesJson = docker exec $keycloak /opt/keycloak/bin/kcadm.sh get "users/$($account.id)/role-mappings/realm" -r tech_map --fields name
    if ($LASTEXITCODE -ne 0) { throw 'Could not verify account roles.' }
    $roles = @(($rolesJson -join "`n") | ConvertFrom-Json)
    if ($Role -notin $roles.name) { throw "Missing $Role realm role on $Username" }
    return $account
}
$teacher = Read-DemoAccount 'teacher-test' 'TEACHER'
$student = Read-DemoAccount 'student-test' 'STUDENT'
$oldEncoding = $OutputEncoding
try {
    $OutputEncoding = [Text.UTF8Encoding]::new($false)
    $scriptText = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'seed-local-accounts-demo.js') -Raw -Encoding UTF8
    # Kiểm tra Mongo trước khi thêm profile.
    $scriptText | docker exec -i -e "DEMO_TEACHER_ID=$($teacher.id)" -e "DEMO_STUDENT_ID=$($student.id)" -e DEMO_WRITE=false $mongo mongosh --quiet --file /dev/stdin
    if ($LASTEXITCODE -ne 0) { throw 'Mongo fixture preflight failed; no data changed.' }
    if (!$Apply) { Write-Output 'Dry-run complete. Use -Apply to insert demo profiles and content.'; return }
    $sql = @'
\set ON_ERROR_STOP on
BEGIN;
INSERT INTO users (id,user_id,username,email,first_name,last_name,gender,status,role,join_at)
VALUES (:'teacherId',:'teacherId','teacher-test',:'teacherEmail','Giáo viên','Demo',2,0,1,LOCALTIMESTAMP)
ON CONFLICT (user_id) DO NOTHING;
INSERT INTO users (id,user_id,username,email,first_name,last_name,gender,status,role,join_at)
VALUES (:'studentId',:'studentId','student-test',:'studentEmail','Học sinh','Demo',2,0,0,LOCALTIMESTAMP)
ON CONFLICT (user_id) DO NOTHING;
SELECT 1 / CASE WHEN COUNT(*)=2 THEN 1 ELSE 0 END AS verified_profiles FROM users
WHERE (user_id=:'teacherId' AND username='teacher-test' AND role=1 AND status=0)
OR (user_id=:'studentId' AND username='student-test' AND role=0 AND status=0);
COMMIT;
'@
    $sql | docker exec -i $postgres psql -U profile_user -d profile_service -v "teacherId=$($teacher.id)" -v "studentId=$($student.id)" -v "teacherEmail=$($teacher.email)" -v "studentEmail=$($student.email)"
    if ($LASTEXITCODE -ne 0) { throw 'Profile transaction failed; Mongo has not been changed.' }
    $scriptText | docker exec -i -e "DEMO_TEACHER_ID=$($teacher.id)" -e "DEMO_STUDENT_ID=$($student.id)" -e DEMO_WRITE=true $mongo mongosh --quiet --file /dev/stdin
    if ($LASTEXITCODE -ne 0) { throw 'Mongo transaction failed; profiles may exist. Rerun safely; do not delete data.' }
} finally { $OutputEncoding = $oldEncoding }
