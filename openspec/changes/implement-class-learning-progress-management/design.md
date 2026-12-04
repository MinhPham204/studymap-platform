# Design

## Context

See `proposal.md` for motivation and `specs/class-learning-progress/spec.md` for observable behavior. `roadmap-service` already owns Class, allocation, audience resolution, Published Learning Plan, activity inventory, completion evidence and effective schedules. The existing learner `learning-progress` route rejects the class owner and is scoped to the authenticated learner, so teacher reporting needs a separate read-only query path. `memap-frontend` already owns Class Detail navigation and learner detail presentations. Existing local edits in both submodules must be preserved.

The CodeGraph index for these submodules currently reports a different worktree. Its symbol/call results are a starting map only; implementation edits must use current submodule source and git diffs for confirmation.

## Goals / Non-Goals

**Goals:**

- Reuse current `ClassAllocationAudience`, Published/version resolution, effective Learning Plan/inventory, schedule resolver, completion rules and evidence repositories.
- Provide batch results for class/allocation summaries, per-student summaries, per-node aggregates and paged matrix rows without frontend per-student request loops or evidence-query N+1 behavior.
- Provide a teacher-only read path for one eligible student’s effective plan and evidence, and a Class Detail tab with Student, Node, Matrix and detail views.
- Keep progress read-only, distinguish unavailable data from zero progress, and keep learning status independent from deadline status.

**Non-Goals:**

- No new microservice, collection, learning event, migration, evidence writer, Published lifecycle change, placement-policy change, targeted individual announcement, automatic notification or scheduler.
- No historical report or retroactive deadline policy while D14 remains OPEN.

## Decisions

1. **Add teacher reporting routes under existing class/allocation controllers.** Use one batch query with optional allocation, learner search/status/overdue and pagination. When allocation is absent, return class and allocation summaries. When present, return allocation/Published context, global aggregates and the requested page. The precise DTO follows existing `ApiResponse` and controller conventions. A separate learner-plan read route carries `classId`, `allocationId` and `studentId`; server authorization checks ownership, allocation relationship and current audience instead of trusting IDs.

   *Alternative considered:* Reuse the learner route with a teacher-supplied student ID. Rejected because it is authenticated-user scoped and currently denies the class owner; changing it would risk altering learner contract and authorization.

2. **Build aggregation from the effective Published eligible node set and audience.** Exclude decorative nodes; keep Published ordering; apply existing group audience/enrollment identity, active placement, Published/class-only resource, requirement override and completion evaluator rules. Missing progress documents remain in the denominator as not completed. Group/resource/activity evidence loads are batched and scoped by class allocation, user, roadmap, current version and logical asset identity where those records support the scope. Future allocations follow existing dashboard policy.

   *Alternative considered:* Average learner percentages or call the existing summary once per student. Rejected because that changes the approved class denominator and creates repeated queries.

3. **Calculate learning and deadline statuses independently.** A learner with partial evidence is `IN_PROGRESS` even if completed-node count is zero. Use the shared effective schedule resolver; only evidence with a reliable completion timestamp can produce `ON_TIME` or `LATE`. For unresolved historical deadline changes, return `UNKNOWN`/unavailable rather than choosing retroactive semantics or using `updatedAt`.

   *Alternative considered:* Infer completion time from document updates or reinterpret old deadlines using today’s configuration. Rejected because it fabricates history and D14’s retroactive rule is still OPEN.

4. **Keep the frontend read-only and compose existing presentation.** Add Learning Progress to owner navigation, query the batch API for views, and pass an explicit allocation/student/node context to teacher detail. Reuse existing Student Learning Detail visual sections where they are not bound to self-only data hooks; add a teacher-safe data adapter/view only where required. Announcement action links into the existing whole-class/group flow for teacher review and manual send.

   *Alternative considered:* Mount the learner route/component as another user. Rejected because its authentication and mutation context belong to the signed-in learner.

5. **Make the matrix deliberately simple.** Keep student identity visible while horizontally scrolling node columns, preserve Published node order and allow page-by-student. Each cell has only the three learning states; deadline is a separate marker. Do not include decorative nodes or activity-level cells.

## Risks / Trade-offs

- [Large class query may be expensive] → batch repositories by current page and effective IDs, keep global aggregates in grouped/bulk queries, and measure with a representative fixture before claiming performance.
- [Existing evidence shapes lack reliable timestamps or identity fields] → expose UNKNOWN/unavailable for that facet; do not synthesize data or broaden historical scope.
- [Published resource/placement and activity rules are distributed across current services] → call existing resolvers and test current hidden/moved/removed behavior; do not introduce another placement policy.
- [Frontend source contains unrelated local edits] → inspect and preserve the exact diff before and after editing; report submodule diff independently.

## Migration Plan

No persistent schema migration or backfill is required. Deploy the additive read endpoints and frontend together. Rollback consists of reverting the new endpoints/UI; no learner evidence or class data is written by this feature.

## Open Questions

None that changes this implementation. Historical late status after a deadline edit remains governed by OPEN D14; this feature reports UNKNOWN where current evidence cannot resolve it and does not change the underlying policy.
