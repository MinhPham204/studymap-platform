# Run from any directory after the dev stack is healthy.
# Adds only the three local demo profiles; existing rows are never overwritten.
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$token = Invoke-RestMethod -Method Post `
    -Uri 'http://localhost:8080/realms/tech_map/protocol/openid-connect/token' `
    -Body @{ grant_type = 'client_credentials'; client_id = 'memap-profile-service'; client_secret = 'local-profile-service-secret' }
$headers = @{ Authorization = 'Bearer ' + $token.access_token }
$roles = @{ 'student.dev' = 0; 'teacher.dev' = 1; 'admin.dev' = 2 }
foreach ($username in @('student.dev', 'teacher.dev', 'admin.dev')) {
    $users = @(Invoke-RestMethod -Headers $headers `
        -Uri ('http://localhost:8080/admin/realms/tech_map/users?exact=true&username=' + $username))
    if ($users.Count -ne 1) { throw "Expected one Keycloak user: $username" }
    $userId = [guid]::Parse($users[0].id).ToString()
    $profileId = [guid]::NewGuid().ToString()
    $role = $roles[$username]
    $sql = "INSERT INTO public.users (id,user_id,username,email,first_name,last_name,role,status,join_at) VALUES ('$profileId','$userId','$username','$username@example.test','Local','DEV',$role,0,CURRENT_TIMESTAMP) ON CONFLICT DO NOTHING;"
    $sql | & docker compose -f "$projectRoot/docker-compose.yml" -f "$projectRoot/docker-compose.dev.yml" exec -T profile-db sh -c 'exec psql -U $POSTGRES_USER -d $POSTGRES_DB -v ON_ERROR_STOP=1'
    if ($LASTEXITCODE -ne 0) { throw "Profile seed failed: $username" }
    Write-Output "Profile ready: $username"
}
