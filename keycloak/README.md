# Local Keycloak

From the repository root:

```powershell
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d
powershell -NoProfile -ExecutionPolicy Bypass -File keycloak/seed-dev-profiles.ps1
```

Keycloak runs in development mode at http://localhost:8080, bound to the host
loopback interface. Realm `tech_map` is imported from `tech_map-realm.json` on
the first start. Its data persists in the `keycloak-dev-data` named volume,
independently of the application's PostgreSQL and MongoDB data.

## Accounts

| Purpose | Username | Password |
| --- | --- | --- |
| Keycloak administration (`/admin`) | `admin` | `local-admin-password` |
| Application administrator | `admin.dev` | `DevPassword123!` |
| Application teacher | `teacher.dev` | `DevPassword123!` |
| Application student | `student.dev` | `DevPassword123!` |

These credentials and the profile service client secret are for local
development only. These are new accounts, not copies of online Keycloak users.

The seed script adds matching application profiles without overwriting existing
rows. This is necessary because Teacher/Student profile provisioning normally
requires an invitation. It can be rerun against this same Keycloak instance.

## Clients and URLs

- `memap-frontend`: public client, authorization code with PKCE S256;
  redirects/logout redirects `http://localhost:5173/*`.
- `memap-admin`: public client with the same flow at `http://localhost:4000/*`.
- `memap-profile-service`: confidential service account with realm administration
  permissions for the Profile service's existing user-management API calls.
- Public token issuer: `http://localhost:8080/realms/tech_map`.
- Container-side certificate endpoint:
  `http://keycloak:8080/realms/tech_map/protocol/openid-connect/certs`.

Both frontend `.env.local` files have been configured for these local clients.
Restart their dev servers after changing environment settings. Keep the frontend
ports at 5173 and 4000 to match the registered redirects and web origins.

Existing realms are skipped on startup import; editing the JSON does not change
an already imported realm. Use the Keycloak admin console to update that realm.
The `basic` client scope is included so access tokens carry the `sub` user ID.

Official container/import documentation:
https://www.keycloak.org/server/containers
https://www.keycloak.org/server/importExport
