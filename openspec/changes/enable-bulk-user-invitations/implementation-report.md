# Implementation report — bulk user invitations

## Scope delivered

- Added the four-step `Import Users` wizard to the existing admin Invitations page. It reads `.xlsx` in the browser, normalizes and validates rows, supports role fill/edit/remove/filter, revalidates before confirmation, and submits invitations sequentially through the existing single-invite endpoint.
- Added ADMIN-only read-only APIs for bulk eligibility validation and batched email-delivery status refresh. Existing invitation creation remains the only create path.
- Added per-row invitation and email outcomes, selective retry, status refresh, and safe result/failed-row Excel exports. Failed-row workbooks can be imported again.
- Added delivery state (`QUEUED`, `SENT`, `FAILED`; legacy records map to `UNKNOWN`), stale-attempt protection, retry token rotation, and Keycloak cleanup for failures during role assignment or local persistence. Failed compensation emits `INVITATION_COMPENSATION_FAILED` for audit.
- Added an additive SQL migration for profile deployment. It was not run against a persistent database.

## Reuse and impact

- Reused `invitationService.inviteMember`, `InvitationController`, `IInvitationService`/`InvitationService`, `Invitation` and its repositories, existing Keycloak `IdentityClient`, audit projection, Ant Design, and the installed `xlsx` library.
- Added `ImportUsersDialog`, Excel parsing/export helpers, bounded validation/status DTOs and methods, invitation email delivery state/service, an additive Keycloak delete operation, and focused tests. No service or batch worker was added.
- Updated `profile-service` and `memap-admin-frontend`; updated the profile API/database docs and this OpenSpec change. No gateway route change was needed because existing profile routing already covers `/invitations`.
- The `xlsx` dependency is pinned to SheetJS 0.20.3. The template opens and round-trips; its role dropdown was omitted because the installed SheetJS writer did not preserve workbook data validation in the tested round-trip.

## Verification

| Check | Result |
|---|---|
| Focused profile-service invitation tests | PASS |
| PostgreSQL advisory-lock integration test | NOT RUN: Testcontainers could not connect to the Docker endpoint exposed in this workspace; the endpoint returned empty server metadata and the test was skipped by `disabledWithoutDocker` |
| Full profile-service `mvn test` | FAIL: existing Spring test context cannot resolve `http://${file-service.url}` in the test profile; focused invitation tests pass |
| Excel parser/export tests | PASS: 8 tests |
| Frontend TypeScript check | PASS |
| Frontend production build | PASS |
| ESLint on touched frontend files | PASS |
| Full frontend lint | FAIL: existing errors in unrelated storage, roadmap, data-table, and context files |
| `npm audit --omit=dev` | PASS: 0 vulnerabilities |
| `openspec validate enable-bulk-user-invitations` | PASS |
| Safe live-mail / persistent-database E2E | NOT RUN: no isolated profile database and mail sink were configured; no real recipients were contacted and no migration was applied |

## Remaining verification

Task 2.2 remains open until the PostgreSQL concurrency test can run against a usable isolated Postgres runtime. The implementation uses a transaction-scoped advisory lock keyed by normalized email and rechecks account/pending-invitation eligibility after acquiring it. The complete backend suite also needs a valid test `file-service.url` before it can provide a repository-wide result.

Email delivery uses the existing async executor rather than a durable queue. A process stop while an attempt is `QUEUED` can leave that state until an operator refreshes/reissues the invitation; SMTP delivery itself is never inferred from `QUEUED`.

The repository documents inspected for team ownership do not identify an owner or reviewer for this new Admin Dashboard task. No A/B/C assignment was inferred.
