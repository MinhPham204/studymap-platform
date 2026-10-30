# Spec Delta

## Purpose

Giúp người học và chủ lớp xem tiến độ, điểm và thời gian trong đúng ngữ cảnh lớp/phiên bản, đồng thời so sánh và xuất dữ liệu có thể đối chiếu với cùng mẫu số.

## ADDED Requirements

### Requirement: Scoped dashboard authorization
Students SHALL view only their own report. Class owners SHALL view current students in their classes; another teacher, source owner or outsider SHALL NOT read private reports, comparison or export by substituting IDs.

#### Scenario: Cross-class ID
- **WHEN** another teacher requests a private dashboard or export
- **THEN** access is denied without returning student data

### Requirement: Explicit score and progress denominators
The dashboard SHALL use each student's highest submitted quiz score, average scores over submitted students only, and average class progress over the entire roster. Pending grading SHALL remain distinct from zero; assignment grades SHALL NOT be mixed with the 100-point quiz scale without a confirmed conversion.

#### Scenario: One submission in a two-student class
- **WHEN** one student submits scores 40 and 80 and the other has not submitted
- **THEN** the class quiz average is 80 with one contributor and progress retains a two-student denominator

### Requirement: Activity and question statistics
Reports SHALL show node study time, missing activities, nodes abandoned for three days and students inactive for seven days. Question-error counts SHALL identify allocation/version and sample counts, without treating an unanswered optional question as a graded answer.

#### Scenario: Teacher grades a submission
- **WHEN** a teacher grades while the student has not studied for seven days
- **THEN** the student's inactive status remains unchanged

### Requirement: Comparison and export use the report contract
Comparison and CSV export SHALL use the same class/version scope and authorization as the dashboard. Each report SHALL identify its roster, allocations/versions, ALL_TIME window and generation time; comparison SHALL keep differing versions separate.

#### Scenario: Exported snapshot
- **WHEN** the owner exports the current dashboard
- **THEN** rows and denominators match its report contract, text is CSV escaped and spreadsheet formulas in student-controlled names are neutralized
