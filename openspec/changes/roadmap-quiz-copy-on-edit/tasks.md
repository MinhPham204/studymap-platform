# Tasks

## 1. Backend Draft replacement transaction

- [x] 1.1 [A/A1] Add a validated create-and-replace Draft Quiz request and secured controller endpoint; verified teacher-only route and `@RequireEditAccess`.
- [x] 1.2 [A/A1] Implement idempotent transaction creating an unlisted Quiz without legacy roadmap/node fields, batch questions, then replacing only the expected Draft attachment; service tests pass. Rollback tests are opt-in and recorded in 1.5.
- [x] 1.3 [A/A1] Add checkpoint sequence and exact attachment predicates to replacement compare-and-set; tests verify stale checkpoint/source/attachment requests are rejected.
- [x] 1.4 [A/A1] Add tests for Quiz-only Draft, Published protection, class allocation/attempt reference protection, multi-node isolation, missing permission, duplicate request and publication after replacement; related Maven tests pass.
- [x] 1.5 [A/A1] Extend opt-in Mongo transaction tests for question-batch and attachment failures. NOT RUN against Mongo: `ROADMAP_MIGRATION_REHEARSAL_URI` is unset and Docker is unavailable in this environment; Maven confirms these 3 integration tests are skipped.

## 2. Frontend contextual editing

- [x] 2.1 [A/A1] Preserve exact Draft target context when opening a Quiz from NodeActivityEditor; tests cover attachment/checkpoint identity and reload-safe query context.
- [x] 2.2 [A/A1] Add Roadmap create-and-replace service client and route Quiz copy save by origin; tests verify Roadmap and Library use their respective APIs.
- [x] 2.3 [A/A1] Update copy panel text/action for Roadmap versus Library and preserve form state/error/dirty baseline; tests cover attachment/editor update and no false unsaved warning.
- [x] 2.4 [A/A1] Add frontend tests for Roadmap and Library flows, node isolation, cancel/error/loading, stale target and unsaved changes; focused Quiz editor and node editor tests pass (13/13).

## 3. Integration verification

- [x] 3.1 [A/A1] Run the related Maven suite (47 tests, 0 failures/errors, 3 opt-in Mongo transaction tests skipped because the rehearsal URI is unavailable); report prerequisite.
- [x] 3.2 [A/A1] Run frontend tests, type-check and lint. Focused tests pass 13/13; full suite has 10 baseline failures across unrelated components; app type-check reports existing project errors while node type-check passes; lint passes with 11 existing warnings.
- [x] 3.3 [A/A1] Validate using `openspec validate roadmap-quiz-copy-on-edit --strict`; task checkboxes reflect implementation and verification results, including skipped runtime integration tests.
