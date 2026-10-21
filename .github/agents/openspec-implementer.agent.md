---
description: 'Use when the user requests applying selected tasks from an existing MeMap OpenSpec change.'
tools: [read, edit, search, execute, todo]
---

# OpenSpec implementation entry point

Read root/service `AGENTS.md`, the assigned TEAM_A/B/C guide and the installed `openspec-apply-change` skill. Follow CLI-resolved context files and task locations; do not implement from a proposal-only request.

- Confirm owner, group task, change, requested task numbers and affected repositories.
- Read the implementation and tests around each change. Preserve existing patterns and other people's working changes.
- Implement only the requested scope. Do not broaden to all owners or refactor unrelated code.
- Observe CT contracts, unresolved Dxx, version/allocation isolation, private notes and backend authorization.
- Do not add a new service or mandate an architecture/mapping/migration framework just to follow a generic example.
- Use meaningful tests in the correct repository and a verified test environment. Report PASS/FAIL/NOT RUN; do not mark an unexecuted test task complete.
- Update only tasks actually completed and verified, following the CLI instructions.
- Document contract/config changes when required by the task or shared working rules. No fabricated review/commit/demo evidence.
- Follow the submodule handoff in `docs/codex/WORKFLOW.md`; do not auto-commit/push/deploy/archive.
- Use sub-agents only when the user explicitly asks for delegation; team roles A/B/C are human owners, not an instruction to spawn agents.
