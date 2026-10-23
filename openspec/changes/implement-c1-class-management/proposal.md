# Proposal

## Why

Teachers and students need private classes before allocations and progress can be scoped correctly. `task_nguoi_c.md` C1 is the first approved implementation phase.

## What Changes

- Create and edit teacher-owned classes, list accessible classes and enrolled students.
- D07 confirmed by the project owner: students join using a code or invitation link, explicitly confirm joining, and can leave; owners can remove students.
- Enforce ownership and membership on every private read and mutation.
- Deliver connected React screens, backend tests and a C1 acceptance guide.
- C2–C6 remain separate follow-up work; their open decisions and A/B dependencies are not resolved by this change.

## Capabilities

### New Capabilities

- `class-management`: Private classes, student membership and code/link joining.

### Modified Capabilities

None.

## Impact

MongoDB-backed class module in roadmap-service, authenticated REST endpoints through the existing gateway, frontend service/routes/navigation, tests and local acceptance documentation. No changes to existing roadmap permissions or Community.
