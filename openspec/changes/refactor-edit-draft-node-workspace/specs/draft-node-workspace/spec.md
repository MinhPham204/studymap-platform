# Spec Delta

## Purpose

Provides a single-node editing workspace in Edit Draft that keeps the roadmap canvas available, groups existing node editing capabilities in one responsive surface, and preserves the current Draft save and collaboration contracts.

## ADDED Requirements

### Requirement: Node selection and workspace entry
Edit Draft MUST separate selecting a node from opening its editing workspace. A workspace MUST edit exactly one selected node and MUST NOT open from drag or multi-selection.

#### Scenario: Single-click selects only
- **WHEN** a teacher single-clicks a node
- **THEN** the node is selected and no node workspace opens

#### Scenario: Double-click opens selected node
- **WHEN** a teacher double-clicks one selected node
- **THEN** the workspace opens for that node without changing its identity

#### Scenario: Drag and multi-selection do not open
- **WHEN** a teacher drags a node or selects multiple objects
- **THEN** no node workspace opens and no single-node inspector is shown

#### Scenario: Content context action opens Content
- **WHEN** a teacher chooses Edit Content from a node context menu
- **THEN** the workspace opens directly to Content for that node

### Requirement: Selected-node floating toolbar
Edit Draft MUST show a compact contextual toolbar for exactly one selected node, with Edit as its primary action and only existing suitable quick actions.

#### Scenario: Edit opens the workspace
- **WHEN** a teacher activates Edit on the floating toolbar
- **THEN** the workspace opens for the selected node

#### Scenario: Toolbar is suppressed
- **WHEN** no single node is selected, multiple objects are selected, or the node workspace is open
- **THEN** the floating toolbar is not visible

#### Scenario: Toolbar action does not affect canvas selection
- **WHEN** a teacher uses a floating toolbar action
- **THEN** the action does not start node dragging, clear selection, or open another workspace

### Requirement: Unified node workspace sections
The node workspace MUST provide Overview, Content, Resources, Activities and Appearance sections in one centered responsive dialog, with Overview as the default section unless an entry point targets another section.

#### Scenario: Navigate workspace sections
- **WHEN** a teacher selects a workspace section
- **THEN** the requested section is shown without changing the modal dimensions or opening another large workspace

#### Scenario: Manage resources entry points
- **WHEN** a teacher opens Manage Resources for a selected node
- **THEN** the same node workspace opens directly to Resources and edits that node's existing Draft resources

#### Scenario: Supported activity scope
- **WHEN** a teacher opens Activities for a node
- **THEN** only activity types and placements already supported for that node are offered

#### Scenario: Remove a Quiz from node Draft activities
- **WHEN** a teacher removes an attached Quiz from a node in Edit Draft
- **THEN** only that Quiz attachment is removed from the Draft; the Quiz asset, its Library listing, Published roadmap and existing learning evidence remain unchanged

#### Scenario: Remove a Quiz after the Draft changed
- **WHEN** the Draft checkpoint changes after the activity list was loaded and the teacher attempts to remove a Quiz using the stale checkpoint
- **THEN** the removal is rejected as a Draft conflict and the current Draft remains unchanged

#### Scenario: Node appearance and actions
- **WHEN** a teacher opens Overview or Appearance
- **THEN** existing node properties, quick actions, appearance and layer operations remain available in their appropriate section

#### Scenario: No Publish action
- **WHEN** a teacher uses the node workspace
- **THEN** it does not offer a Publish action

### Requirement: Content-first editor layout
The Content section MUST prioritize the TipTap document area inside the existing Node Workspace. It MUST keep the formatting toolbar fixed above a flexible, independently scrolling editor, without a fixed editor height or redundant node/content headings. It MUST preserve the existing TipTap instance, autosave, collaboration and content-import behavior.

#### Scenario: Content fills the workspace
- **WHEN** a teacher opens the Content section
- **THEN** the editor uses the available Main Workspace width and height, while the Node Workspace header and section sidebar keep their existing size

#### Scenario: Compact formatting toolbar
- **WHEN** the Content section is active
- **THEN** formatting controls stay on one compact row, structure templates are available from Insert Structure, less-used controls remain under More Tools, and Import file is aligned to the row's right side

#### Scenario: Editor content scrolls independently
- **WHEN** a document is taller or wider than the available editor area
- **THEN** only the document area scrolls and tables, images and code blocks remain accessible without changing the workspace layout

#### Scenario: No duplicate or removed actions
- **WHEN** a teacher edits content in Node Workspace
- **THEN** the repeated node badge, Content title and helper description are absent, and Generate Draft is not offered

### Requirement: Collapsible section sidebar
The desktop Node Workspace section sidebar MUST be collapsible to an icon rail so the active section receives more workspace width. Collapsing MUST preserve section navigation and accessible names; narrow-screen navigation MUST remain usable.

#### Scenario: Collapse and expand the desktop sidebar
- **WHEN** a teacher activates the sidebar collapse control
- **THEN** the sidebar narrows to an icon rail, the Main Workspace expands, and the active section remains selected

#### Scenario: Navigate while the sidebar is collapsed
- **WHEN** a teacher activates an icon in the collapsed sidebar
- **THEN** the corresponding section opens and its accessible name remains available

#### Scenario: Responsive navigation
- **WHEN** the workspace is below the desktop breakpoint
- **THEN** the existing labeled horizontal section navigation remains available without the desktop collapse control

### Requirement: Single-node editing session
The node workspace MUST keep one node editing session at a time and preserve that session's section, subview, form state, editor state and task state while navigating within the workspace.

#### Scenario: Close and reopen the same node
- **WHEN** a teacher closes a node workspace
- **THEN** the node remains selected and the floating toolbar returns; reopening starts at Overview unless an entry point specifies a section

#### Scenario: Switch internal views
- **WHEN** a teacher enters and returns from an internal activity or resource view
- **THEN** the parent section and its in-session state are restored

#### Scenario: Node is removed remotely
- **WHEN** collaboration removes the node being edited
- **THEN** the workspace stops writing to that node, explains that it is no longer available, and closes safely

#### Scenario: Permission is revoked
- **WHEN** the current user loses permission to edit during a session
- **THEN** the workspace stops writes and presents the existing authorization outcome without claiming success

### Requirement: Canvas and viewport stability
Opening, using or closing the node workspace MUST keep the canvas mounted and MUST preserve its viewport. While the modal is open, pointer and canvas keyboard interactions MUST NOT reach the canvas behind it.

#### Scenario: Open and close preserve viewport
- **WHEN** a teacher opens or closes the node workspace
- **THEN** canvas zoom and viewport transform remain unchanged

#### Scenario: Explicit canvas navigation remains available
- **WHEN** a teacher uses an explicit pan, zoom, fit-view, minimap or focus action outside the modal
- **THEN** that requested navigation continues to work

#### Scenario: No click-through
- **WHEN** a node workspace is open and the teacher interacts with its backdrop or dialog
- **THEN** nodes, edges and canvas shortcuts behind it are not activated

### Requirement: Save status and guarded close
The workspace MUST retain each data type's existing save mechanism and MUST present save and background-task states only when backed by current lifecycle evidence. Closing MUST use one guarded requestClose flow and MUST NOT discard pending data silently.

#### Scenario: Immediate safe close
- **WHEN** all pending writes are complete and no risky form or task remains
- **THEN** the workspace closes without a confirmation dialog

#### Scenario: Pending autosave
- **WHEN** autosave is pending at close time
- **THEN** the workspace reports that it is finishing the save and closes only after confirmed completion; a save error or timeout keeps it open

#### Scenario: Unsaved form or interrupted task risk
- **WHEN** a form, upload, import or AI task could lose user data if the workspace closes
- **THEN** one consolidated dialog explains the risk and offers only safe actions supported by the current workflow

#### Scenario: Save status is uncertain
- **WHEN** connection or persistence state does not prove that data is saved
- **THEN** the workspace does not label the data Saved and does not report a successful save toast for routine autosave

### Requirement: Accessible responsive workspace
The node workspace MUST adapt to desktop, laptop, tablet and mobile layouts while providing dialog naming, focus containment and return, keyboard operation, visible focus and reduced-motion behavior.

#### Scenario: Keyboard open and close
- **WHEN** a keyboard user opens and closes the workspace
- **THEN** focus enters the dialog, Escape closes only the topmost layer, and focus returns to the invoking node or control

#### Scenario: Narrow viewport
- **WHEN** the workspace is shown on a narrow viewport
- **THEN** it uses a near-full-screen or full-screen layout with internal scrolling and no unintended horizontal overflow

#### Scenario: Reduced motion
- **WHEN** the user prefers reduced motion
- **THEN** spring, bounce, scale and directional-slide effects are removed or reduced without disabling interaction
