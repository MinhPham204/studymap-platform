# Spec Delta

## Purpose

Ghi nhận dữ kiện học và tính hoàn thành node theo các hoạt động bắt buộc, bảo đảm cùng học sinh ở nhiều lớp/phiên bản có tiến độ và thời gian học độc lập.

## ADDED Requirements

### Requirement: Completion from required activities
The system SHALL complete a learning node only when every required Activity is satisfied. Quiz is satisfied when a grading-complete attempt with successfully consumed AI Credit has saved `isPassed=true` under its passing-score snapshot. A lower later attempt SHALL NOT revoke that pass. Assignment submission satisfies its activity while pending grading, and teacher rejection revokes that satisfaction. Optional activities SHALL NOT block completion.

#### Scenario: Quiz uses its saved passing-score result
- **WHEN** a learner completes attempts under different passing-score settings
- **THEN** each attempt retains its saved pass/fail result and the node is satisfied if any fully graded attempt is passed

#### Scenario: Pending Quiz grading
- **WHEN** a Quiz attempt is still being graded or its AI Credit consume has not succeeded
- **THEN** it does not satisfy the required Quiz activity and does not contribute to the best score

#### Scenario: Lower retry preserves Quiz completion
- **WHEN** a learner has passed the required Quiz and later completes a lower-scoring attempt
- **THEN** the required Quiz remains satisfied

#### Scenario: Pending assignment then rejection
- **WHEN** a student submits the required assignment and the teacher later rejects it
- **THEN** the node initially shows completion with pending grading, then shows the rejected activity as missing until resubmission

#### Scenario: Real learning nodes only
- **WHEN** progress is calculated for decorative nodes or an empty roadmap
- **THEN** decoration and edges do not count, and an empty roadmap returns zero lessons without division by zero or a false completion certificate

### Requirement: Required answers
The system SHALL reject quiz submission when a question flagged as requiring an answer is unanswered. This flag SHALL NOT create a separate node completion requirement.

#### Scenario: Required response omitted
- **WHEN** a required-response question is omitted or blank
- **THEN** submission is rejected without saving a score or submitted time

### Requirement: Document learning evidence
PDF and Learning Content SHALL complete only after manual Complete confirmation. Video SHALL retain its current tracking. The server SHALL mark a node `DONE` only after each required component in the active context is satisfied; optional components do not block completion. Personal evidence is scoped by user and roadmap; allocation evidence by user, allocation, and Published version. Client-supplied `DONE` SHALL be rejected.

#### Scenario: Open or scroll alone is insufficient
- **WHEN** a learner opens or scrolls through Learning Content or a PDF without confirming Complete
- **THEN** no completed resource evidence is recorded

#### Scenario: Manual PDF completion
- **WHEN** a learner confirms Complete for a Published PDF in an authorized context
- **THEN** the server records the PDF completion for that context

#### Scenario: Manual Learning Content completion
- **WHEN** a learner confirms Complete for non-empty Published Learning Content
- **THEN** the server records content completion, but the node remains incomplete while any required component is unsatisfied

#### Scenario: Personal and allocation evidence remain isolated
- **WHEN** the same learner completes a component in Personal Learning and later opens an allocation
- **THEN** only the personal node uses the personal evidence; allocation completion still requires its own required evidence

#### Scenario: All required evidence completes the node
- **WHEN** all required current-context resources and activities are complete
- **THEN** the server persists `NodeProgress=DONE` only for that learner and context

#### Scenario: A missing required item blocks completion
- **WHEN** content, a required resource, or a required activity is missing or incomplete
- **THEN** the node remains not `DONE`; optional items do not affect this result

### Requirement: Video coverage and quiz gate
The system SHALL measure the union of actually played intervals and SHALL NOT credit seeks or repeated coverage twice. At least two thirds of the video SHALL be covered before its activity passes or a related quiz can start.

#### Scenario: Seek or repeat
- **WHEN** a learner seeks across an unwatched segment or repeats a watched segment
- **THEN** the missing coverage remains missing and the quiz remains blocked until two thirds is covered

### Requirement: Scoped active study time
The system SHALL derive active study time from interaction heartbeats with a two-minute timeout. Duplicate events, overlapping tabs, idle periods and cross-class intervals SHALL NOT inflate time. Only learner activity SHALL update lastActiveAt.

#### Scenario: Cross-class and retry
- **WHEN** a student switches class/allocation/node or retries a heartbeat
- **THEN** no interval is credited twice or assigned to both contexts and a late event cannot move activity backward

### Requirement: Authorized progress views
Students SHALL read their own progress only. Class owners SHALL read progress for current students in their class. Source owners and other teachers SHALL NOT gain class-result access by substituting IDs.

#### Scenario: Revoked enrollment
- **WHEN** a learner leaves a class or loses required group access
- **THEN** further evidence writes and private progress reads are denied while historical evidence remains stored
