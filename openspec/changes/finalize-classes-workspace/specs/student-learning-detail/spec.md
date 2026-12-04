# Spec Delta

## Purpose

Cho phép teacher xem tiến độ, hoạt động và bài nộp của một học sinh trong đúng lớp hiện tại bằng một trang chi tiết có thể điều hướng và kiểm tra được.

## ADDED Requirements

### Requirement: Authorized student detail
Student Detail SHALL require teacher management access to the class and SHALL return only the selected student's data within that class's permitted allocation and historical-evidence scope.

#### Scenario: Teacher opens enrolled student's detail
- **WHEN** the class owner opens a student in the class
- **THEN** the page shows that student's class-scoped profile and learning information

#### Scenario: Student or foreign identifier access
- **WHEN** a student or an unauthorized teacher calls Student Detail directly, or substitutes an ID outside the class
- **THEN** the API denies access without disclosing profile, result or membership information

#### Scenario: Historical membership
- **WHEN** the selected student is no longer an active member
- **THEN** access follows the existing class history policy and the system neither grants new write access nor deletes historical learning evidence

### Requirement: Student detail navigation
Student Detail SHALL provide Overview, Roadmaps, Submissions and Activity History sections and SHALL retain class and student context across direct links and browser navigation.

#### Scenario: Switch sections
- **WHEN** the teacher selects a Student Detail section
- **THEN** the selected section is reflected in the URL and other students or classes are not loaded

#### Scenario: Return to Students
- **WHEN** the teacher returns from Student Detail
- **THEN** the class context and supported search, sort, filter and page state are restored

### Requirement: Student learning overview
Student Overview SHALL show class roadmap progress, valid quiz performance, assignment submission/grading state, overdue obligations and recent learning activity as distinct measures.

#### Scenario: No valid quiz results
- **WHEN** the student has no valid graded quiz attempt
- **THEN** quiz performance is shown as unavailable and no average is calculated

#### Scenario: Assignment pending grading
- **WHEN** the student's assignment is submitted but not graded
- **THEN** the overview shows Pending Review and does not treat the grade as zero

#### Scenario: No recent activity
- **WHEN** the selected student has no recorded learning activity in the class
- **THEN** the overview shows an empty activity state and does not fabricate a timeline event

### Requirement: Student roadmap progress detail
Student Roadmaps SHALL show only roadmaps allocated to the student in the class and SHALL keep node completion, activity results, resource evidence and deadlines distinct.

#### Scenario: View assigned roadmap
- **WHEN** the teacher opens a roadmap in Student Detail
- **THEN** its hierarchy and read-only timeline reflect the student's applicable allocation and Published learning content

#### Scenario: Inspect learning evidence
- **WHEN** a node contains quiz, assignment, flashcard or tracked resources
- **THEN** each available status, score, deadline and completion time is shown from its own authorized evidence source

#### Scenario: Resource evidence is not node completion
- **WHEN** a resource is completed but required node activities are not complete
- **THEN** the resource shows completed while node completion remains governed by the established node rules

### Requirement: Student submissions history
Student Submissions SHALL show assignments applicable to the selected student and class, including deadline, submission time, review state, timeliness, authorized score/feedback and a link to the existing review flow.

#### Scenario: Submitted assignment
- **WHEN** the selected student has submitted an applicable assignment
- **THEN** its submission round, latest state and late/on-time status are displayed independently from grading state

#### Scenario: Missing assignment
- **WHEN** an applicable deadline has passed without a submission
- **THEN** the assignment appears as Missing in the read model without creating a database submission record

### Requirement: Learning activity history
Activity History SHALL use meaningful learning timestamps already recorded by existing services and SHALL not create a second event log or expose raw heartbeat noise.

#### Scenario: Recorded learning events
- **WHEN** node completion, resource completion, quiz submission/result, assignment submission/grading or supported flashcard completion has recorded evidence
- **THEN** the page presents those events in chronological order with class and roadmap context

#### Scenario: No event evidence
- **WHEN** an event has no trustworthy recorded timestamp or is only a heartbeat
- **THEN** it is omitted rather than synthesized
