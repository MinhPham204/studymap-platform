# Spec Delta

## Purpose

Cung cấp cho teacher một cách nhìn minh bạch về kết quả học tập trong lớp, có phạm vi dữ liệu rõ và không biến thứ hạng thành điểm đánh giá chính thức.

## ADDED Requirements

### Requirement: Teacher-only combined leaderboard
Leaderboard SHALL be visible only to an authorized class teacher and SHALL rank active students using class-scoped allocation results only.

#### Scenario: Teacher opens leaderboard
- **WHEN** the class owner opens the leaderboard
- **THEN** the response contains active students in that class and no self-learning or other-class results

#### Scenario: Student requests leaderboard
- **WHEN** a student calls the teacher leaderboard endpoint directly
- **THEN** the API denies the request without returning rank or score data

#### Scenario: Ranking scope changes
- **WHEN** a student leaves the class or an allocation audience changes
- **THEN** new leaderboard calculations follow the current active roster and allocation audience while preserving historical evidence

### Requirement: Weighted score components
Leaderboard Score SHALL combine normalized Learning Progress, Quiz Performance, Assignment Performance and On-time Completion at weights 40%, 30%, 20% and 10% respectively.

#### Scenario: All components apply
- **WHEN** all four components have comparable data
- **THEN** the score equals `0.4 × Learning Progress + 0.3 × Quiz Performance + 0.2 × Assignment Performance + 0.1 × On-time Completion`

#### Scenario: Class has no activity type
- **WHEN** the class has no quiz, assignment or due obligation for a component
- **THEN** that component is removed for all students and remaining component weights are re-normalized by their original ratios

#### Scenario: Component applies to class but student data is incomplete
- **WHEN** a student has an applicable quiz or assignment component without the graded data needed for comparison
- **THEN** the student score is provisional and no official rank is assigned; weights are not re-normalized for that student

### Requirement: Learning progress component
Learning Progress SHALL use the student's completed applicable node pairs divided by their eligible class allocation node pairs and SHALL exclude self-learning data.

#### Scenario: Student has no eligible class nodes
- **WHEN** no learning node applies to a student
- **THEN** the component is marked not comparable instead of assigning a zero or redistributing that student's weights

### Requirement: Quiz performance component
Quiz Performance SHALL average each applicable quiz's best valid graded attempt after normalizing the score by that quiz's maximum points.

#### Scenario: Multiple attempts
- **WHEN** a student has multiple attempts for an applicable quiz
- **THEN** only the best valid graded attempt contributes to that quiz's component

#### Scenario: Pending grading or no result
- **WHEN** an applicable attempt is in progress, awaits AI/manual grading or has no valid graded result
- **THEN** it does not become a zero score and the student's ranking remains provisional until comparable data exists

### Requirement: Assignment performance component
Assignment Performance SHALL use valid graded assignment results normalized to 100 and SHALL not treat missing, submitted-pending or ungraded work as a zero grade.

#### Scenario: Assignment is pending review
- **WHEN** an applicable assignment has no valid grade yet
- **THEN** its score is not included as zero and the student's leaderboard score is marked provisional

#### Scenario: Re-submission rounds
- **WHEN** an assignment has multiple submission rounds
- **THEN** the current graded result follows the existing submission-round policy and earlier evidence remains available without double-counting the obligation

### Requirement: On-time completion component
On-time Completion SHALL measure obligations with effective deadlines that have passed and apply to the student; future and no-deadline obligations SHALL be excluded.

#### Scenario: On-time, late and missing outcomes
- **WHEN** an applicable due obligation is completed on time, completed late or remains unfinished after deadline
- **THEN** only on-time completion meets the component criterion and late/unfinished obligations do not

#### Scenario: No applicable due obligations for a student
- **WHEN** the class has due obligations but none applies to one student
- **THEN** the student is not penalized or given a per-student weight boost and is not assigned an official rank until data is comparable

### Requirement: Ranking and presentation
Leaderboard SHALL order official scores descending, assign equal rank to equal scores using the same displayed precision, show Top 5 in Overview and provide a full teacher-only view.

#### Scenario: Equal scores
- **WHEN** two students have equal scores at the documented precision
- **THEN** they receive the same rank and no unapproved secondary tie-breaker changes their order

#### Scenario: Provisional score
- **WHEN** a student lacks sufficient comparable component data
- **THEN** the score is visibly marked Provisional and is not inserted into official rank order

#### Scenario: No rankable students
- **WHEN** no student has enough comparable data for an official rank
- **THEN** the leaderboard explains that there is not enough data instead of showing a fabricated order

#### Scenario: Full leaderboard
- **WHEN** the teacher selects View Full Leaderboard
- **THEN** the full list opens in a suitable screen or large dialog without adding a separate Leaderboard tab or gamification elements
