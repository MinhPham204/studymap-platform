# Tasks

## 1. Frontend Excel foundation

- [x] 1.1 [Phase 0/Admin] Audit the installed `xlsx` version and reuse safe existing dependencies; add focused helpers to parse `.xlsx`, validate headers/cells, normalize email/role, ignore blank rows and detect duplicates/conflicts.
- [x] 1.2 [Phase 0/Admin] Add downloadable Email/Role template with STUDENT/TEACHER dropdown validation where supported; verify generated workbook opens and parsing round-trips without uploading or storing the original file.

## 2. Backend validation and eligibility

- [x] 2.1 [Phase 0/Admin] Extend existing `InvitationController`/`IInvitationService` with ADMIN-only read-only bulk validation for bounded row input; reuse `UserRepository`, `InvitationRepository`, normalization and current role/error contracts. Test eligibility cases and assert no Keycloak, DB-write, audit mutation or email side effects.
- [ ] 2.2 [Phase 0/Admin] Make create eligibility checks case-insensitive and race-safe per normalized email within the actual PostgreSQL transaction; preserve the single-invite endpoint behavior and add concurrent duplicate tests. Verify datasource/transaction manager and database-supported locking before choosing mechanism. **Implementation and PostgreSQL Testcontainers test are present, but the test was skipped because the Docker endpoint available to Testcontainers returned empty server metadata; concurrent database behavior is not verified in this workspace.**
- [x] 2.3 [Phase 0/Admin] Add safe compensation for a Keycloak account created by the current invite attempt when role assignment or local persistence fails; only delete that newly created unused identity and report/audit uncompensated failure. Test that pre-existing users are never deleted.

## 3. Delivery-aware email lifecycle

- [x] 3.1 [Phase 0/Admin] Inspect profile database schema initialization/update mechanism. Add only minimal invitation email delivery state/attempt metadata and additive response fields, exposing legacy records as UNKNOWN. Do not run schema changes against a real/persistent database.
- [x] 3.2 [Phase 0/Admin] Add invitation-specific asynchronous delivery completion handling that records QUEUED, SENT, or FAILED from actual SMTP completion, guards stale callbacks by attempt ID, and retains invitation on SMTP failure. Preserve existing shared email method signature and callers; test runtime SMTP failure and stale completion.
- [x] 3.3 [Phase 0/Admin] Add ADMIN-only retry-email operation and update resend state transitions for pending active, pending expired, expired, accepted, and revoked invitations. Rotate raw token on reissue, store only hash, invalidate prior token, and never create another account for mail retry. Test lifecycle and auth behavior.

## 4. Import wizard and row processing

- [x] 4.1 [Phase 0/Admin] Add the four-step centered `Import Users` wizard to the current Invitations page using existing Ant Design patterns; implement upload/template download, file summary, keyboard/focus/responsive states, and keep existing single invite/list/filter/actions intact.
- [x] 4.2 [Phase 0/Admin] Implement editable review table with summary counts, status filter, inline email/role edit, row removal, revalidation, default-role fill-only-empty, confirmed Apply-to-all overwrite, and Continue count; exclude invalid and unresolved conflicting rows.
- [x] 4.3 [Phase 0/Admin] Implement Confirm summary and sequential per-row calls to the existing create endpoint, relying on server revalidation and independent transactions. Prevent double submit; expose real progress; after ambiguous timeout query current invitation state before retry. Continue after individual row failures.

## 5. Results, exports and verification

- [x] 5.1 [Phase 0/Admin] Implement per-row invitation/email outcomes, filters and selective invitation/email retry; ensure email retry uses the existing invitation and only retry eligible rows.
- [x] 5.2 [Phase 0/Admin] Implement results and failed-rows `.xlsx` export with specified columns, importable failed rows, formula-injection safe text cells, no token/secret, and Done action that leaves created invitations in the current list.
- [x] 5.3 [Phase 0/Admin] Update relevant profile API documentation and add an implementation report. Run focused backend/frontend tests, lint/type-check/build for touched repos, OpenSpec validation, and safe end-to-end checks where available. Record PASS/FAIL/NOT RUN accurately; do not send bulk mail to real recipients or mutate persistent production data.
