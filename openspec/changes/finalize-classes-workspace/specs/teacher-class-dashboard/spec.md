# Spec Delta

## Purpose

Giúp teacher điều hành lớp từ một Overview gọn, có dữ liệu tổng hợp đúng quyền và đường đi trực tiếp tới roadmap, học sinh, deadline và bài cần review.

## ADDED Requirements

### Requirement: Teacher dashboard access
Class dashboard data SHALL be scoped to a class managed by the authenticated teacher and to its current class allocations and Published learning content.

#### Scenario: Owner reads dashboard
- **WHEN** a teacher who owns the class requests its dashboard
- **THEN** the response contains only that class's active membership, allocations, learning results and applicable deadlines

#### Scenario: Unowned class or substituted identifier
- **WHEN** a teacher requests a class, allocation or student outside their managed class
- **THEN** the API denies access without revealing whether the foreign data exists

#### Scenario: Student requests teacher metrics
- **WHEN** a student calls a teacher dashboard operation directly
- **THEN** the API denies access and does not return other students' data

### Requirement: Action-first summary
Teacher Overview SHALL show Students, Class Progress, Pending Review and Overdue Students with values, scope labels and separate loading, unavailable and no-data states.

#### Scenario: Data loaded
- **WHEN** dashboard aggregates are available
- **THEN** each summary value and its denominator or scope are shown, and supported actions open the matching filtered class view

#### Scenario: Loading or failed aggregate
- **WHEN** one dashboard aggregate is loading or fails
- **THEN** the UI does not substitute zero or missing, and a failure in one section does not hide valid sections

#### Scenario: Empty class
- **WHEN** the class has no active students or no applicable learning obligations
- **THEN** the UI distinguishes an empty class or no-data state from a calculated zero progress value

### Requirement: Class progress aggregation
Class Progress SHALL use completed applicable learning nodes divided by eligible student-node pairs in current allocations; inactive members and unassigned nodes SHALL not enter the denominator.

#### Scenario: Active students have different progress
- **WHEN** eligible students have different node completion states across their allocations
- **THEN** completed and total counts include every eligible student-node pair, including not-started pairs, without counting the same pair twice

#### Scenario: Two classes share a roadmap
- **WHEN** the same student learns the same roadmap in two classes or allocations
- **THEN** each class aggregates only its own allocation-scoped completion

#### Scenario: No applicable nodes
- **WHEN** an allocation has no applicable learning nodes
- **THEN** those nodes do not create a false denominator and an empty total is reported as no data

### Requirement: Independent learning activity measures
Dashboard activity measures SHALL report quiz, assignment, flashcard and tracked-resource outcomes independently from node progress and SHALL not double-count them into a combined completion percentage.

#### Scenario: Pending assessment
- **WHEN** an assignment awaits grading or a quiz awaits valid grading
- **THEN** the dashboard reports its pending state and does not treat it as zero points or a graded result

#### Scenario: Resource evidence
- **WHEN** a supported PDF, video or other tracked resource has evidence
- **THEN** the dashboard presents that resource evidence separately and does not infer node completion from resource completion alone

### Requirement: Deadline and timeliness states
Deadline reporting SHALL use the existing class allocation hierarchy and distinguish Upcoming, Overdue, Completed On Time, Late and No Deadline from grading status.

#### Scenario: Upcoming deadline
- **WHEN** an applicable deadline is after the current time and within the default seven-day view
- **THEN** it appears in ascending deadline order with activity, type, roadmap, completion count and link to its class detail

#### Scenario: Overdue unfinished obligation
- **WHEN** the effective deadline has passed and the student has not completed or submitted the obligation
- **THEN** the obligation is Overdue and contributes once to the student's overdue count

#### Scenario: Late submission
- **WHEN** an assignment is submitted after its effective deadline
- **THEN** it is Late and remains reviewable; it is no longer counted as an unsubmitted overdue assignment

#### Scenario: Exact deadline boundary
- **WHEN** completion or submission time equals the effective deadline
- **THEN** it is Completed On Time, while a later timestamp is Late

#### Scenario: No deadline or future outside range
- **WHEN** an obligation has no deadline or is more than seven days away
- **THEN** it is excluded from Upcoming Deadlines and is not treated as overdue

### Requirement: Student performance preview
Teacher Overview SHALL provide a searchable, sortable and filterable preview of student progress and activity states with a path to the complete Students view and Student Detail.

#### Scenario: Filter by roadmap or overdue state
- **WHEN** the teacher filters the preview by an assigned roadmap or overdue state
- **THEN** only authorized students matching that class allocation are shown

#### Scenario: Open student detail
- **WHEN** the teacher selects a student row
- **THEN** the class-scoped Student Detail opens for that student without exposing other classes
