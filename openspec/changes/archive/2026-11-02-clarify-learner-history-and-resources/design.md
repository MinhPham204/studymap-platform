# Design

## Context

`ViewRoadmapPage` currently stores up to 12 Focus entries under `memap:roadmap-focus-history:{roadmapId}`; the key omits learner ID. The page shows “Learning History” in a card and modal, and “Session Snapshot” mixes current node progress with the last Focus entry. User manuals still describe Version/Learning History with selectable old graph snapshots, while A1 now keeps one Published current graph plus compact publish events/diffs. `RoadmapResourcesPanel` projects `node.resources` from Published, but rows show only titles/links and the outer modal is wider than the inner content.

## Goals / Non-Goals

**Goals:** Make learner labels truthful, isolate local Focus records by account, remove stale full graph history guidance, and make the Published resource catalogue readable and actionable.

**Non-Goals:** Build a version picker or restore flow; add persistent cross-device Focus history; change quiz/submission evidence contracts; create roadmap-level resources; alter storage permission.

## Decisions

1. **History semantics.** Rename the Focus card/modal to Focus Session History. Rename Session Snapshot to Study Overview with separate Current progress and Latest focus session fields. Explain local-only/12-entry limit near the history action. Use an authenticated learner ID plus roadmap ID for localStorage key. Do not import the old roadmap-only key because its owner cannot be established safely. Keep backend `createFocusSession`/`updateFocusedMinutes` behavior; it is not the source of the local history UI. A future B-owned change can introduce durable cross-device history after contract agreement.
2. **Version semantics.** Remove Version/Learning History promises from manuals and any learner-facing copy. Keep existing legacy version read API for legacy/evidence compatibility; do not make a new navigation path to it. Show version ID in an existing result only when persisted on that record. Audit historical quiz/assignment links so they do not route users to a non-existent graph picker.
3. **Resources catalogue layout.** Modal width and inner panel width match. Header has title, Published label and total resource/node counts; search filters node name and resource title. Groups follow the stable Published node-array order; resource rows follow `order`. Each group shows node title, count and a dedicated Open node button. Rows use a kind icon/chip, title, purpose and required/reference badge plus explicit Preview, Download or Open link action. Only a link action opens the file; clicking a group does not accidentally open a file. Use existing `getResourceHref`/storage URL policy and fallback for unavailable URLs.
4. **Interaction.** Preserve source Published graph without a second fetch or local copy. Search is transient UI state. Modal has labelled close button, Escape handling, focus handling and scroll containment. Mobile rows stack without hiding actions. Both resource and history UI must follow `memap-frontend/.github/instructions/typography.instructions.md`, `color-palette.instructions.md` and established components, using project Nunito/Noto Serif and color tokens. Prefer hover feedback while retaining focus-visible and touch targets.

## Risks / Trade-offs

- Old local Focus entries become inaccessible under the new learner-scoped key. This avoids showing one learner's data to another; data is ephemeral and remains in the browser until browser storage is cleared. Report this explicitly on apply.
- The catalogue cannot claim a pedagogical node order unless the Published graph supplies one; preserve array order and label order only where defined.
- Direct file URLs still depend on current storage authorization. The UI must present errors accessibly where practical and never imply that a displayed link grants durable access.

## Verification and handoff

Inspect source behavior and run frontend type-check/build plus OpenSpec strict validation on apply. Do not run UI tests for this change, as requested. After every implementation task is complete, create `docs/implementation-plan/CLARIFY-LEARNER-HISTORY-AND-RESOURCES-REPORT.md` with changed files, PASS/FAIL/NOT RUN, limits and handoff. Record B/C review NOT REQUIRED and UI test NOT RUN. Do not archive without request.
