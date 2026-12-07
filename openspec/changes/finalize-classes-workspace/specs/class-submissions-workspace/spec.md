# Spec Delta

## Purpose

Cho phép teacher tìm, xem và review assignment submissions của cả lớp từ một nơi, theo allocation, deadline và trạng thái thực tế của từng học sinh.

## ADDED Requirements

### Requirement: Class-scoped submission access
Class Submissions SHALL include only assignments applicable to active class allocation audiences and SHALL require the authenticated teacher to manage the class.

#### Scenario: Teacher opens class submissions
- **WHEN** the class owner opens Submissions
- **THEN** results are limited to that class's current assignments, eligible students and permitted historical submission records

#### Scenario: Unauthorized identifiers
- **WHEN** a caller substitutes a class, allocation, student, assignment, submission or file identifier outside the teacher's class
- **THEN** the API denies access and does not reveal foreign submission or file data

### Requirement: Submission summary
The workspace SHALL report Total Submitted, Pending Review, Graded and Missing within a stated class/allocation scope; Missing SHALL mean an applicable assignment past its effective deadline with no submission.

#### Scenario: Submission states
- **WHEN** assignments have a mix of submitted, pending, graded and not-submitted obligations
- **THEN** each applicable obligation contributes to the correct summary state without counting an earlier submission round as a separate student obligation

#### Scenario: Not yet due
- **WHEN** an applicable assignment has no submission but its effective deadline has not passed
- **THEN** it is not counted as Missing

#### Scenario: Late submitted assignment
- **WHEN** an assignment is submitted after its effective deadline
- **THEN** it counts as submitted and late, not Missing, and remains available for grading

### Requirement: Unified submissions table and filters
The workspace SHALL list real submission rounds and computed missing obligations with student, assignment, roadmap/node, deadline, submitted time, review status, timeliness, score and available actions.

#### Scenario: Combined filters
- **WHEN** the teacher combines student, roadmap, assignment, review status or timeliness filters
- **THEN** the page, ordering and summary reflect the same authorized result scope

#### Scenario: Quick filters
- **WHEN** the teacher selects All, Pending Review, Graded, Late or Missing
- **THEN** the matching rows are shown and the filter is preserved in the URL

#### Scenario: Missing row is derived
- **WHEN** the teacher views an eligible student with no submission after deadline
- **THEN** the response presents a Missing row without inserting a submission or round into storage

#### Scenario: Empty or unavailable data
- **WHEN** there are no assignments, no submissions or no results matching filters
- **THEN** the UI shows the specific empty state and does not use a failed request as an empty result

### Requirement: Existing assignment review flow
Review SHALL reuse the existing assignment review and grading behavior while carrying class/allocation context and the filtered result sequence.

#### Scenario: Open a submission
- **WHEN** the teacher selects a real submission
- **THEN** the existing review screen shows its authorized content, files, score and feedback

#### Scenario: Previous or next review
- **WHEN** the teacher moves to the previous or next result
- **THEN** navigation stays within the current filtered, authorized sequence and skips missing rows that have no submission to review

#### Scenario: Review update
- **WHEN** grading succeeds or fails
- **THEN** the workspace updates the matching submission summaries or shows an error while retaining the filters and return location

#### Scenario: File access
- **WHEN** a teacher opens an attachment for a class submission
- **THEN** the existing storage authorization validates the class-scoped submission before returning the file
