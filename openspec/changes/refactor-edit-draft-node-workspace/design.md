# Design

## Context

See `proposal.md` and the behavior contracts in `specs/draft-node-workspace/spec.md` and `specs/roadmap-kit-modal/spec.md`.

Current Edit Draft stores the selected object in the Redux editor slice. `EditorRoadmapPage` sizes an Allotment canvas/right pane from that selection; the pane renders `RightNodePanel` or `RightEdgePanel`. Node mutations already go through the existing React Flow/Yjs path (`useUpdateNode`, node/resource editors). `ContentEdit` owns the TipTap instance and autosaves content updates. `NodeActivityEditor` and Roadmap Kit use existing route-based creation/edit flows for some activity types. There is no indexed frontend CodeGraph database inside `memap-frontend`; the root index supplied call paths, and source was checked in the current submodule. The repository's `docs/codex/README.md`, `docs/TEAM_PLANS.md`, `docs/codex/TEAM_A.md` and `docs/codex/VERIFICATION.md` are absent in this checkout; the root `AGENTS.md` and user-provided decisions therefore govern, and verification follows `memap-frontend/AGENTS.md`.

## Goals / Non-Goals

**Goals:**

- Implement the confirmed D1–D11 interaction model in Edit Draft without changing domain contracts.
- Keep one canvas instance and preserve its viewport while centered Node Workspace or Roadmap Kit dialogs are open.
- Reuse existing properties, TipTap, resource, activity, storage, AI and route workflows.
- Keep Edge Inspector in the Allotment pane and retain its current data behavior.
- Preserve existing uncommitted learning/resource changes in `memap-frontend`.

**Non-Goals:**

- Change backend APIs, persistence architecture, roles, permission policy, activity placement eligibility, Publish, AI credits, storage quota or collaboration protocol.
- Add a global overlay/task manager, a second rich-text editor, new node fields, an Edge Modal, a bulk-selection toolbar or a separate mobile editor.
- Rewrite activity pages that are not needed to host an existing supported flow.

## Decisions

### 1. Keep selection in Redux; keep the active editing session local

Redux remains the source of canvas selection. A page-level workspace state records the open node ID and active section/subview; selection remains on close. The modal does not retarget itself when selection changes, and while open canvas interaction is blocked. A missing node or revoked write permission ends the session without applying stale callbacks.

**Alternative considered:** make modal visibility a side effect of `selectedComponent`. Rejected because D1 explicitly separates single-click selection from opening, and it would reopen during selection changes.

### 2. Keep the canvas mounted; make node inspection independent of Allotment

`Allotment` remains responsible for canvas plus Edge Inspector. Its right pane visibility is based on a selected edge or the existing non-node pane state, not node selection. Node Workspace and Roadmap Kit render as independent overlays above the same canvas. Single-click and double-click do not call `setCenter`; explicit navigation controls keep their current behavior.

**Alternative considered:** keep `RightNodePanel` in Allotment and cover it with a centered modal. Rejected because it still resizes the canvas and leaves duplicate node UI in the tree.

### 3. Compose existing node controls into section views

Use the existing property controls and mutation handlers for Overview/Appearance/Layer/Quick Actions. Adapt `ContentEdit` to expose Content, Resources and Activities as workspace views while keeping one TipTap instance mounted for the session. The current resource and activity editors remain the data-owning implementations. Any required route-to-inline hosting is additive: the normal page route and its current save/blocker behavior remain unchanged.

**Alternative considered:** clone ContentEdit or the quiz/activity editors for the modal. Rejected because it would duplicate persistence and risk breaking autosave, permission, AI and activity-save contracts.

### 4. Use a small modal shell, not a global overlay framework

The two large dialogs use a focused shared shell only if the existing project primitives do not provide the required focus, Escape, backdrop and reduced-motion behavior. The shell supplies a portal, dialog semantics, focus trap/return and responsive frame; workspace-specific state remains in the feature. Existing small dialogs/popovers stay owned by their current features and layer above the large modal.

### 5. Keep close and save evidence close to current owners

Node fields continue using `useUpdateNode`; rich text continues using TipTap's current update path; resources and activities continue to use their current Save/Add APIs. A workspace-level close coordinator may aggregate the minimum dirty/pending signals provided by those owners. It will not infer durable persistence from Hocuspocus connectivity alone. If the current writer exposes no durable acknowledgment, UI copy must say what is actually known, and the implementation must not show `Saved` or discard pending data.

**Verified persistence evidence:** the existing Hocuspocus server emits `checkpoint_saved` after the Draft checkpoint write completes and includes the saved Yjs state vector. The frontend compares that vector with the current document state before showing `Draft saved`; `synced` or a connected socket alone remains `Checkpoint unconfirmed`. If newer local edits exist, the checkpoint acknowledgment does not clear the pending state. This supports a truthful Draft-wide checkpoint indicator; it does not provide separate durable acknowledgments per node, resource, activity, upload, import or AI task.

**Alternative considered:** add a global background task service or force every editor into a single manual-save form. Rejected by the confirmed decisions and existing contracts.

### 6. Position the floating toolbar from the selected node's screen bounds

Use React Flow's existing node/viewport APIs and a small local positioning effect. Prefer above-node placement, flip below when needed, clamp to viewport and hide when offscreen or while dragging. Toolbar clicks stop propagation and do not change selection.

### 7. Motion and responsive layout follow current theme tokens

Use the installed animation capability if one already exists in the frontend; otherwise use CSS transform/opacity with the requested restrained scale/fade/spring-like easing and `prefers-reduced-motion`. Desktop uses the large centered frame; small screens use near/full-screen layout. Use semantic light/dark theme tokens and existing breakpoints.

### 8. Make the Content section content-first

Keep the existing Node Workspace frame, header and section navigation unchanged. In the Content section only, remove the nested card and duplicate heading, move structure templates into a compact Insert Structure control in the existing formatting toolbar, place Import file at the toolbar's right edge, and keep less-used formatting/media actions under More Tools. Use flex sizing (`flex-1`, `min-h-0`) so TipTap fills the remaining Main Workspace height and only the document area scrolls. Scope wide-table, media and code-block overflow rules to this editor surface. Do not recreate the editor or change autosave/collaboration behavior.

### 9. Let the desktop section sidebar collapse locally

Keep the existing labeled horizontal navigation below the desktop breakpoint. On desktop, a local toggle changes the sidebar from its normal width to a narrow icon rail; the current section and workspace session remain unchanged. Use the section icons as buttons with accessible names and titles. This is a layout-only state owned by the modal and does not persist beyond that modal session.

### 10. Remove only the Draft Quiz attachment

`NodeActivityEditor` will expose a remove action for a Quiz attached to the current node. It calls an additive `DELETE /api/roadmap/{roadmapId}/draft/attachments/{logicalActivityId}` endpoint with the expected asset ID, node ID, checkpoint ID and checkpoint sequence. The controller reuses the existing teacher-role and `RequireEditAccess` guards. `RoadmapDraftService` verifies that the logical activity still identifies the same Quiz in the same node and that the actor owns the Quiz, then atomically removes only that attachment while matching the expected checkpoint. A stale request returns the existing Draft conflict error. The updated Draft response refreshes the activity list.

The Quiz document, Library listing, Published roadmap and learner result history are not modified. This keeps detachment a Draft attachment operation, separate from deleting or unlisting a reusable learning asset.

## Risks / Trade-offs

- [Risk] Route-based Quiz/Assignment/Flashcard workflows may unmount Edit Draft and its provider → [Mitigation] preserve normal route behavior and add only the minimum reusable/embedded view needed for a modal subview; verify existing AI and library routes.
- [Risk] The current Yjs flow may not expose durable persistence acknowledgment to the frontend → [Mitigation] distinguish local edit, collaboration sync and checkpoint persistence; never claim more than the source proves, and block unsafe close when pending data cannot be confirmed.
- [Risk] The frontend submodule has existing uncommitted changes in assessment, resource and learning UI → [Mitigation] inspect the exact diff before touching a dirty file, make narrow additive edits, and compare the submodule diff before/after.
- [Risk] Page-level Escape shortcuts and modal-local dialogs can process the same key → [Mitigation] ensure topmost-layer handling stops propagation and cover nested dialog dismissal with tests.
- [Risk] Node property controls use shared mutation hooks → [Mitigation] keep public signatures and persistence semantics unchanged; test caller flows and collaboration regressions.

## Migration Plan

No data migration is required. Implement the interaction in `memap-frontend`, add the Draft-only endpoint in `roadmap-service` and document its additive contract in `docs/roadmap-service/API.md`; keep existing route and API behavior backward-compatible. Rollback is reverting the UI change, endpoint and contract documentation in their submodules. Do not commit, push or archive this change.

## Open Questions

None for the D1–D11 product decisions. Where the current frontend cannot observe durable save/task status, use the truthful state available and report the limitation rather than inventing status.
