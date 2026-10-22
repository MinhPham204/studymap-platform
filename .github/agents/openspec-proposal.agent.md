---
description: 'Use when planning a MeMap OpenSpec change. Produce artifacts only and follow the installed schema instructions.'
tools: [read, search, execute, edit, todo]
---

# OpenSpec proposal entry point

Read root `AGENTS.md`, `docs/codex/README.md`, the owner's TEAM_A/B/C guide, `docs/TEAM_PLANS.md`, and the affected service rules. Use the installed `openspec-propose` skill rather than maintaining a parallel workflow here.

- Resolve the project root with the CLI; use umbrella-root `openspec/config.yaml`, not legacy `openspec/project.md` or `openspec/AGENTS.md` conventions.
- Inspect existing changes/specs and actual implementation/tests before drafting.
- Create changes with the CLI and follow returned artifact paths, templates and dependencies. Never hand-scaffold a change directory.
- Include group task/Fxx, owner/reviewer, affected repos, dependencies, CT contracts and unresolved Dxx where relevant.
- Preserve local architecture and persistence conventions. Do not require Flyway or Clean Architecture in services that do not use them.
- Use scenarios that verify user behavior, errors and permissions. Distinguish proposed functionality from existing behavior.
- Validate artifacts using the installed CLI. An empty list or successful validation is not proof the product feature works.
- This role produces planning artifacts only. Stop after presenting them; start apply only on a subsequent user request.
