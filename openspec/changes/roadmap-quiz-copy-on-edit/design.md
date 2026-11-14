# Design

## Context

`QuizQuestionsPage` currently calls `getAssetUsage`; any usage opens `CreateQuizModal`, whose handler creates a listed Library Quiz. `NodeActivityEditor` has the Draft node and attachment identity available, but its “Open” route loses that target context before the Quiz page. The backend already has `RoadmapDraftService.replaceActivity` with expected asset/checkpoint inputs and uses `mongoTransactionManager` for Quiz creation plus initial question batch.

## Goals / Non-Goals

**Goals:** Use an explicit, reload-safe Draft target; create an unlisted Quiz and replace the attachment in one Mongo transaction; reject stale targets atomically; preserve the existing Library-copy path.

**Non-Goals:** Changing `RoadmapAssetMutationGuard`, changing Published or class placements, adding versioning, changing question/result formats, or automatically replacing any other reference.

## Decisions

- Carry Draft origin as query parameters from the node editor through the Quiz edit link: roadmap, node, logical activity, source asset, checkpoint ID and sequence. Reconstructing only from `returnTo` is insufficient because that URL does not uniquely identify an attachment when a Quiz is reused multiple times.
- Add a dedicated authenticated teacher endpoint for create-and-replace in the Draft. Its request carries the source asset and checkpoint expectation plus Quiz settings, questions, and an idempotency request ID. The endpoint remains behind `@RequireEditAccess`; the service checks target attachment and asset ownership again.
- Implement create, question batch, attachment compare-and-set, and idempotency record within the existing `mongoTransactionManager`. A transaction abort removes the new Quiz and all questions if any stage fails. No out-of-transaction compensating cleanup is used.
- Add checkpoint sequence to the Mongo update predicate, in addition to checkpoint ID and the exact logical activity/type/source asset. This closes the race between the service pre-read and write.
- The Draft replacement preserves `logicalActivityId`, scope, node and position. It updates only one array element and returns the refreshed Draft. Quiz creation omits legacy `roadmapId`/`nodeId` and remains unlisted.
- On Library origin, retain `ContentLibraryService.createQuizWithQuestions` and navigate to Library; no attachment API is called. On Roadmap origin, successful save updates local Quiz identity/baseline and returns to the active editor; errors keep the current edit session dirty and intact.
- Keep mutation guard unchanged. Draft-only assets may be directly editable only when the guard permits; otherwise the same contextual copy behavior applies.

## Risks / Trade-offs

- [Mongo deployment lacks transaction support] → Existing transaction proof requires a replica set; run the opt-in integration test against the documented rehearsal Mongo URI and do not treat a skipped test as proof.
- [Editor reload loses navigation state] → Context is encoded in the route query and revalidated against the current Draft and source attachment before save.
- [Duplicate retry after network timeout] → Idempotency key/fingerprint returns the first result for the same payload and rejects reuse with different content.
- [Checkpoint update races during batch creation] → Compare-and-set failure aborts the transaction, leaving neither partial Quiz nor attachment change.

## Migration Plan

No data migration. Deploy backend endpoint first, then frontend. Roll back frontend independently; the endpoint is additive. If backend rollback is required, no existing records require cleanup because failed requests roll back and successful requests create regular Draft-only Quiz assets.
