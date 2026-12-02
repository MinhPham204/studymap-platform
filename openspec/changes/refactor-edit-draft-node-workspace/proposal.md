# Proposal

## Why

Edit Draft currently couples node selection to a right properties pane, while node content, resources, activities and Roadmap Kit use separate panels or route transitions. The confirmed D1–D11 decisions establish a canvas-first interaction model and a unified node editing session; implementing it now needs a scoped frontend change that preserves the existing data, save, permission and collaboration flows.

## What Changes

- In Edit Draft, single-click selects a node; double-click or the selected node's Edit action opens one centered Node Workspace. A compact floating toolbar is shown for exactly one selected node; it is absent during multi-select or while the workspace is open.
- Replace the node properties sidebar and 65vw content drawer with one responsive modal workspace containing Overview, Content, Resources, Activities and Appearance. Reuse existing node property controls, TipTap, resource editor and activity workflows; do not add node fields or change activity eligibility.
- Preserve the Right Edge Inspector and its Allotment behavior. Multi-select continues without a new bulk toolbar. Remove selection-driven auto-centering while preserving explicit navigation actions.
- Move Roadmap Kit to a separate centered modal, preserve its existing actions, and prevent simultaneous Node Workspace/Roadmap Kit sessions and click-through to the canvas.
- Keep the canvas mounted and its viewport stable while either modal is open. Add focused modal keyboard, focus, responsive and reduced-motion behavior.
- Keep current per-data save mechanisms. Add workspace-level save/task status and one guarded close flow only where the current persistence/task APIs provide reliable evidence; never report an unverified state as Saved or discard completed writes.
- Let teachers remove a Quiz attachment from a node's Draft Activities list. Removal changes only the Draft attachment; the Quiz asset, its Library listing, Published roadmap and learning evidence remain unchanged. Use an additive `roadmap-service` endpoint guarded by edit permission and the expected Draft checkpoint.

## Capabilities

### New Capabilities

- `draft-node-workspace`: node selection, floating toolbar and a single responsive editing workspace for node properties, content, resources and supported activities.
- `roadmap-kit-modal`: independent modal presentation and safe interaction lifecycle for the existing Edit Draft Roadmap Kit.

### Modified Capabilities

None. The existing resource spec already permits the node content-editing workspace to own the teacher's resource-management flow; the new workspace capability specifies how its entry points and sections behave.

## Impact

- **Owner:** A (roadmap/editor). Task-group numbering could not be confirmed because `docs/TEAM_PLANS.md` and `docs/codex/TEAM_A.md` are absent in this checkout. Related activity UX remains subject to existing B-owned contracts; B review is needed for those consumer-facing paths. Main reviewer per repository rules: C.
- **Repositories:** OpenSpec root, `memap-frontend`, `roadmap-service` and `docs` submodules.
- **Likely frontend area:** `EditorRoadmapPage`, `RoadmapEditor`, `EditorToolbar`, `NodeContextMenu`, `RightPanel`, `RightNodePanel`, `ContentEdit`, `NodeActivityEditor`, `RoadmapKitPanel`, existing property/resource/activity components and targeted tests.
- **Reuse:** existing Redux selection, React Flow canvas and viewport, Hocuspocus/Yjs Draft updates, node property controls, TipTap editor, resource/activity editor workflows, modal/dialog patterns and theme tokens.
- **API scope:** one additive Draft-attachment removal endpoint in `roadmap-service`; no breaking API, schema, role, Publish, activity-placement eligibility, AI-credit, storage quota or collaboration contract changes. The endpoint preserves existing ownership/edit authorization and optimistic checkpoint checks. Existing user modifications in the frontend learning/resource flows must be preserved.
- **Reconciliation:** existing changes `integrate-ai-creation-modals`, `node-quiz-placement-and-library-opt-in`, `pdf-learning-tracking`, `flashcard-save-discard-editor`, `ai-quiz-editor-save-flow` and `a5-activity-tracking-video-quiz-gate` own their respective learning behavior. This change consumes their current flows and must not duplicate or redefine them. No existing capability currently specifies the Edit Draft node-workspace or Roadmap Kit modal lifecycle.
