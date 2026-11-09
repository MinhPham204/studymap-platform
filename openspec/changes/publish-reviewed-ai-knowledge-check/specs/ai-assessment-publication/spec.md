## ADDED Requirements
### Requirement: Review exact saved AI draft
The system SHALL allow only the teacher owner to approve a nonempty valid saved revision with current authorized source; editing invalidates approval for publication.
#### Scenario: Stale revision
- **WHEN** approval or publish names an outdated revision or source
- **THEN** reject without learner artifact writes
### Requirement: Atomic idempotent publication
The system SHALL publish only an approved snapshot into existing learner quiz/flashcard models atomically with an immutable receipt and source provenance, explicit title and required defaults.
#### Scenario: Retry
- **WHEN** the same publication is retried with identical configuration
- **THEN** return the same IDs without duplicate writes; conflicting configuration is rejected
#### Scenario: Mixed content
- **WHEN** an approved draft contains quiz and cards
- **THEN** publish both or neither, with separate learner artifacts and immutable item IDs
### Requirement: Preserve history and learner access
The system SHALL retain old data and immutable AI publication content, enforce roadmap access for learner requests, and expose published content through current quiz/flashcard flows.
#### Scenario: Draft changed after publication
- **WHEN** a teacher edits/deletes/regenerates the source draft
- **THEN** published content and existing learner history remain unchanged
### Requirement: Honest UI lifecycle
The UI SHALL show approve/publish actions and published receipts in English, block dirty approvals, and distinguish lesson source versions from assessment publication.
#### Scenario: Error
- **WHEN** approve/publish fails
- **THEN** retain edits and show safe error without claiming success

#### Scenario: Published content appears in ordinary learning lists
- **WHEN** publication succeeds or a teacher/student reopens the node quiz list
- **THEN** learner Quiz artifacts are fetched through the role-appropriate endpoint and shown in ordinary Quizzes; publication errors are not disguised as an empty list

#### Scenario: Refresh after publication from either entry
- **WHEN** a teacher publishes from Create quiz, saved AI drafts, or Flashcards
- **THEN** the ordinary quiz/flashcard list refreshes, with the new flashcard set selected and no stale cache hiding the published content
