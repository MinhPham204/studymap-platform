# Spec Delta

## Purpose

Ghi nhận dữ kiện học và tính hoàn thành node theo các hoạt động bắt buộc, bảo đảm cùng học sinh ở nhiều lớp/phiên bản có tiến độ và thời gian học độc lập.

## ADDED Requirements

### Requirement: Completion from required activities
The system SHALL complete a learning node only when every required Activity is satisfied. Quiz uses its highest submitted score and passes at >=50%; assignment submission satisfies its activity while pending grading, and teacher rejection revokes that satisfaction. Optional activities SHALL NOT block completion.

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
The system SHALL store first opening separately from first completion. For PDF or in-app reader content, a learner SHALL explicitly confirm completion only after a valid reader session records `reachedEndAt`; reaching the end alone SHALL NOT complete it. DOCX downloads and external links SHALL permit manual confirmation marked `SELF_CONFIRMED`, distinct from reader evidence. A5 owns this updated contract.

#### Scenario: Open or scroll alone is insufficient
- **WHEN** a learner opens PDF or reaches its end without explicitly confirming
- **THEN** no completed evidence is recorded

#### Scenario: Reader completion
- **WHEN** a valid reader session records the end and the learner confirms
- **THEN** the first `completedAt` is saved with `READER_VERIFIED`

#### Scenario: Untracked document
- **WHEN** a learner opens a DOCX download or external link and confirms completion
- **THEN** the first `completedAt` is saved with `SELF_CONFIRMED`, without fabricated `reachedEndAt`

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
