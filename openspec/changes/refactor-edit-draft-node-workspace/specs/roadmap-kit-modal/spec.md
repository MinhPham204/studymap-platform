# Spec Delta

## Purpose

Lets teachers use the existing Edit Draft Roadmap Kit in an independent centered dialog without resizing or reinitializing the roadmap canvas or changing its activity behavior.

## ADDED Requirements

### Requirement: Independent Roadmap Kit dialog
Edit Draft MUST present Roadmap Kit in its own centered, responsive dialog, separate from the Edge Inspector and node workspace, while retaining the existing Roadmap Kit content and actions.

#### Scenario: Open Roadmap Kit
- **WHEN** a teacher opens Roadmap Kit from the Edit Draft header
- **THEN** its current roadmap-level activities, library, create and attach actions remain available in a centered dialog

#### Scenario: Canvas remains stable
- **WHEN** a teacher opens or closes Roadmap Kit
- **THEN** the canvas remains mounted and its viewport and size do not change

#### Scenario: Existing create action navigates
- **WHEN** a teacher starts an existing Quiz, Assignment or Flashcard creation flow from Roadmap Kit
- **THEN** the current creation route and Draft context are preserved without creating a second asset or changing its save semantics

### Requirement: Overlay exclusivity and safe dismissal
Roadmap Kit and the Node Workspace MUST NOT be open at the same time. A dialog MUST prevent canvas click-through, and its backdrop, close button and Escape handling MUST dismiss only the topmost safe layer.

#### Scenario: Switch between workspace dialogs
- **WHEN** an entry point requests Roadmap Kit while Node Workspace is open or vice versa
- **THEN** the current dialog is safely closed before the other opens

#### Scenario: Dismiss Roadmap Kit
- **WHEN** a teacher closes Roadmap Kit with its close button, backdrop or Escape
- **THEN** only Roadmap Kit closes and the underlying editor selection and viewport remain intact

#### Scenario: Roadmap Kit dialog contains a small dialog
- **WHEN** a create or confirmation dialog is open above Roadmap Kit and Escape is pressed
- **THEN** only the topmost dialog closes

### Requirement: Accessible and responsive Roadmap Kit
The Roadmap Kit dialog MUST have an accessible name, contain keyboard focus, return focus on close and adapt its internal scrolling to narrow viewports while honoring reduced motion.

#### Scenario: Keyboard use
- **WHEN** a keyboard user opens Roadmap Kit and closes it
- **THEN** focus is contained while open and returns to the invoking control after close

#### Scenario: Narrow viewport and reduced motion
- **WHEN** Roadmap Kit is displayed on a narrow viewport or reduced motion is preferred
- **THEN** its controls remain reachable without horizontal overflow and its motion is reduced
