# Spec Delta

## Purpose

Cho phép admin chuẩn bị, xác nhận và theo dõi invitation cho nhiều học sinh/giáo viên từ workbook Excel trong một luồng có thể sửa, kiểm tra và xuất kết quả.

## ADDED Requirements

### Requirement: Admin imports users in a reviewable wizard
The system SHALL let an authorized admin download an Excel template and import `.xlsx` rows containing required Email and optional Role, then review and edit parsed rows before any invitations are created.

#### Scenario: Import template and preview
- **WHEN** admin uploads a valid workbook with Email and Role headers
- **THEN** the system shows parsed rows in the review step and creates no account, invitation, or email

#### Scenario: Default role fills missing roles
- **WHEN** admin selects a default role
- **THEN** the system fills only rows whose Role is empty and preserves explicit valid row roles

#### Scenario: Apply one role to all rows
- **WHEN** admin chooses Apply to all rows and confirms the overwrite
- **THEN** all row roles become the selected role

### Requirement: Import validation identifies correctable rows
The system SHALL validate workbook structure, normalized email addresses, roles, and duplicate rows, and MUST allow admins to continue with valid rows while excluding invalid or unresolved conflicting rows.

#### Scenario: Blank rows and duplicate email with same role
- **WHEN** the workbook contains fully blank rows or repeated normalized email addresses with the same role
- **THEN** blank rows are ignored and only the first duplicate row remains eligible

#### Scenario: Conflicting duplicate roles
- **WHEN** the same normalized email appears with different roles
- **THEN** the conflicting rows are marked unresolved and cannot be submitted until corrected or removed

#### Scenario: Invalid email or role
- **WHEN** a row has an empty or malformed email, or a role other than STUDENT or TEACHER
- **THEN** the row is marked invalid without silently assigning another role

#### Scenario: Admin edits a row
- **WHEN** admin changes an email or role after validation
- **THEN** the changed row is revalidated before it can be confirmed

### Requirement: Server validates eligibility without side effects
The system SHALL restrict bulk validation and creation to ADMIN, validate every email and role on the server, and recheck current account and invitation eligibility when creating each invitation.

#### Scenario: Read-only validation
- **WHEN** an admin validates a batch
- **THEN** the server reports existing active accounts, valid unexpired pending invitations, and other eligibility outcomes without creating Keycloak users, invitations, or email

#### Scenario: Non-admin requests bulk operations
- **WHEN** a STUDENT or TEACHER calls a bulk admin endpoint
- **THEN** the server rejects the request and produces no invitation side effect

#### Scenario: Eligibility changes after preview
- **WHEN** an account or invitation becomes ineligible after preview but before confirmation
- **THEN** the server skips or rejects that row with a stable outcome and continues processing independent rows

### Requirement: Batch creation is independent and duplicate-safe
The system SHALL process eligible rows independently, preserve successful rows when another row fails, and prevent concurrent or repeated requests from creating duplicate invitations for the same normalized email.

#### Scenario: Mixed batch outcomes
- **WHEN** a confirmed batch contains eligible rows and rows that already have an active account or valid pending invitation
- **THEN** eligible rows are processed and the others are reported as skipped without aborting the batch

#### Scenario: One row fails during creation
- **WHEN** Keycloak or profile persistence fails for one row
- **THEN** that row is reported failed, completed rows remain intact, and the remaining independent rows are processed

#### Scenario: Keycloak account is orphaned by persistence failure
- **WHEN** profile persistence fails after this operation created a Keycloak account
- **THEN** the system removes only that newly created, unused account when safe, or reports the uncompensated inconsistency

#### Scenario: Concurrent duplicate submission
- **WHEN** concurrent requests attempt to invite the same normalized email
- **THEN** at most one active invitation is created and other requests receive a duplicate-safe outcome

### Requirement: Invitation and email delivery outcomes are distinct
The system SHALL report invitation lifecycle separately from email delivery, preserve a created invitation when SMTP delivery fails, and let an admin retry email without provisioning another Keycloak account or invitation.

#### Scenario: Invitation created and email queued
- **WHEN** invitation creation succeeds and asynchronous delivery has not completed
- **THEN** results show the invitation outcome and email status QUEUED, not SENT

#### Scenario: SMTP send succeeds or fails
- **WHEN** the email sender completes successfully or fails
- **THEN** delivery status changes to SENT or FAILED respectively, without claiming SENT proves inbox delivery

#### Scenario: Retry failed email
- **WHEN** an admin retries email for a created invitation whose delivery failed
- **THEN** the system reuses the invitation identity, sends a valid token link, and does not create another account or invitation

#### Scenario: Invitation lifecycle restrictions
- **WHEN** admin retries or resends an invitation
- **THEN** ACCEPTED and REVOKED invitations are rejected; expired pending invitations may be reissued with the old token invalidated; unexpired pending invitations can retry email without creating a new invitation

#### Scenario: Late delivery callback
- **WHEN** delivery completion for an older send arrives after a newer send was requested
- **THEN** it cannot overwrite the newer delivery attempt status

#### Scenario: Refresh delivery states
- **WHEN** an admin requests current delivery states for a bounded list of invitation IDs
- **THEN** the API returns invitation and email states without creating or changing records

### Requirement: Admin receives exportable per-row results
The system SHALL show totals and per-row invitation and email outcomes, support filtering and selective retries, and export results or failed rows without tokens, secrets, or executable spreadsheet formulas.

#### Scenario: Results and selective retry
- **WHEN** batch processing completes
- **THEN** results distinguish created, skipped, invalid, and failed invitations from QUEUED, SENT, and FAILED email delivery and expose only applicable retry actions

#### Scenario: Export results
- **WHEN** admin exports results or failed rows
- **THEN** the workbook contains Row, Email, Role, Invitation Status, Email Status, Error Code, and Message as text-safe values

#### Scenario: Audit record
- **WHEN** an admin validates or performs invitation mutations
- **THEN** audit records actor, time, correlation where available, invitation ID where created, outcome, and error code without token or secret

#### Scenario: Close wizard
- **WHEN** admin closes the wizard after creating invitations
- **THEN** those invitations remain manageable in the existing Invitations list
