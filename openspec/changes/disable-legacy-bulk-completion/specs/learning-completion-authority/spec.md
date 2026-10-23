# Spec Delta

## Purpose

Prevent legacy caller-controlled completion commands from granting learning completion without verified learning evidence.

## ADDED Requirements

### Requirement: Retired bulk completion command
The authenticated legacy bulk completion API SHALL return HTTP 410 with a stable error code and explanation. It SHALL NOT read or modify progress or claim completion, regardless of caller role or supplied roadmap ID. The internal bulk completion service SHALL also reject the operation before persistence access.

#### Scenario: Authenticated bulk request
- **WHEN** any authenticated caller posts to the old bulk DONE endpoint
- **THEN** the response is HTTP 410 and no progress repository operation occurs

#### Scenario: Unauthenticated request
- **WHEN** an unauthenticated caller posts to the old bulk DONE endpoint
- **THEN** authentication rejects the request with HTTP 401

### Requirement: Caller cannot assert completion per node
The individual legacy status API SHALL reject caller-supplied DONE with HTTP 403 and a stable evidence-required error before accessing progress persistence. Invalid requests SHALL return HTTP 400. Repeated individual requests SHALL NOT replace the retired bulk completion operation.

#### Scenario: Individual DONE loop
- **WHEN** a caller submits DONE for one or more node IDs
- **THEN** each request is rejected and no completion state is created or overwritten

#### Scenario: Invalid request
- **WHEN** a caller submits a blank node ID or missing status
- **THEN** the request is rejected without accessing progress persistence

### Requirement: Learner controls reflect completion authority
Learner screens SHALL display existing completion status but SHALL NOT offer an actionable manual DONE command. They SHALL explain that completion depends on learning requirements. Progress reads, resets and non-completion updates SHALL retain their existing behavior.

#### Scenario: Historical completed node
- **WHEN** the learner opens a node with stored DONE status
- **THEN** its completed status remains visible, without a control to self-assert completion for other nodes

#### Scenario: Non-completion status selection
- **WHEN** the learner selects IN_PROGRESS, PENDING or SKIP
- **THEN** the existing non-completion update flow remains available
