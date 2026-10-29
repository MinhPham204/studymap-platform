# Spec Delta

## Purpose

Allow teachers to allocate versioned learning content to private classes and groups with independent schedules and explicit learner access.

## ADDED Requirements

### Requirement: Class groups
The system SHALL let only the class owner create, rename and delete groups and add or remove current class students. Group access SHALL require current class membership.

#### Scenario: Invalid member
- **WHEN** the owner adds a student from a different class
- **THEN** the request is rejected without changing the group

#### Scenario: Leaving a class
- **WHEN** a student leaves or is removed from a class
- **THEN** old group membership grants no access to that class's allocations

### Requirement: Published content allocation
The system SHALL let owners allocate published roadmap versions and approved quizzes, flashcards and assignments to their class or a group, with a start date, optional deadline and completion requirements. Each allocation SHALL expose stable classId, allocationId and versionId identifiers. Draft, missing and unauthorized sources SHALL be rejected.

#### Scenario: Shared roadmap in two classes
- **WHEN** a teacher allocates the same published roadmap to two classes
- **THEN** each allocation has its own identity, schedule, audience and isolated learner results

#### Scenario: Multiple roadmaps
- **WHEN** a class receives several published roadmaps
- **THEN** students can distinguish and open each authorized allocation

### Requirement: Assigned roadmaps use the existing roadmap page
The system SHALL show authorized class/group roadmap allocations in the learner's existing Roadmap tab. Opening an allocation SHALL use the existing roadmap canvas and node-content panel with its immutable assigned snapshot, schedule and scoped learning results. Class detail SHALL provide management and navigation rather than a separate learner workspace. The system SHALL NOT silently open the mutable source or global result scope when allocation access fails.

#### Scenario: Open a roadmap shared by a class
- **WHEN** a learner opens an assigned roadmap from the Roadmap tab or class link
- **THEN** the existing roadmap page opens the assigned snapshot and submits learning evidence within that class/allocation/version

#### Scenario: Same roadmap in two classes
- **WHEN** the learner has two allocations of one roadmap
- **THEN** the list distinguishes their classes and each link retains its own schedule and result scope

#### Scenario: Access revoked or start date not reached
- **WHEN** an allocation link is opened without current access or before its start date
- **THEN** content access is denied without falling back to the mutable roadmap source

### Requirement: Assigned flashcards use the existing Flashcard tab
The system SHALL list authorized assigned flashcard sets in the learner's existing Flashcard tab and use the existing flashcard study page. Each class allocation SHALL keep its own session progress and published snapshot. Flashcards SHALL NOT have a separate study interface embedded directly in the roadmap page.

#### Scenario: Same set assigned in two classes
- **WHEN** a student receives the same flashcard source in two classes
- **THEN** the Flashcard tab distinguishes both class allocations and studying one does not complete the other

#### Scenario: Resume a scoped flashcard session
- **WHEN** the student resumes, rates or completes an assigned session through the existing study page
- **THEN** the common session APIs enforce membership and version scope and persist its own result

### Requirement: Explicit version selection
An allocation SHALL retain its selected published version when a newer source version appears. Only its owner SHALL explicitly switch it to another published version of the same roadmap. Switching SHALL preserve the prior version's learning evidence without counting it as new-version evidence.

#### Scenario: New publication
- **WHEN** the roadmap author publishes a newer version
- **THEN** existing allocations continue to serve their originally assigned version

#### Scenario: Owner switches one allocation
- **WHEN** an owner confirms a version switch in one class
- **THEN** that allocation serves the selected version, its audience is notified, and allocations in other classes remain unchanged

### Requirement: Allocation schedules
Owners SHALL set, edit and remove class/group allocation and node deadlines. Learner-facing content and submission APIs SHALL use the same effective schedule and enforce the start date. Late submissions SHALL remain allowed and be identified as late using the applicable deadline. An edit SHALL NOT mutate the global source schedule or another allocation.

#### Scenario: Late submission
- **WHEN** an authorized learner submits after the effective deadline
- **THEN** the submission is accepted with its submitted time and late classification

#### Scenario: Remove a node deadline
- **WHEN** an owner removes a node deadline
- **THEN** content and submission views consistently use the remaining applicable allocation deadline, or no deadline if none remains

#### Scenario: Invalid schedule
- **WHEN** an owner sets a deadline before the applicable start date
- **THEN** the request is rejected without changing the saved schedule

### Requirement: Class and group announcements
Owners SHALL publish announcements to a class or group. Only current authorized recipients SHALL receive or read that announcement. Notifications SHALL link to the relevant authorized class/allocation and include version/schedule changes when applicable.

#### Scenario: Group announcement
- **WHEN** an owner publishes an announcement to a group
- **THEN** current students in that group receive it and other students do not

### Requirement: Authenticated allocation contract
Learner access SHALL be derived from authenticated identity, current class membership, target group and start date. A/B integration SHALL receive classId, allocationId, versionId, effective schedule and learner permissions. Changing an ID SHALL NOT disclose another class's content or results.

#### Scenario: Same learner in two classes
- **WHEN** a learner submits work for the same content in two class allocations
- **THEN** each result remains scoped to its allocation and selected version after reload

#### Scenario: ID substitution
- **WHEN** an outsider substitutes a class, group, allocation or version ID
- **THEN** private reads and writes are denied and existing data is unchanged
