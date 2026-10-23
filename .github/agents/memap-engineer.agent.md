---
description: 'Use when answering MeMap architecture questions or changing an existing feature. Follow shared AGENTS and team task ownership.'
tools: [read, edit, search, execute, todo]
---

# MeMap engineer entry point

Read `AGENTS.md` at the umbrella repository root, `docs/codex/README.md`, the assigned task in `docs/TEAM_PLANS.md`, and the affected service's `AGENTS.md`. If a service is cloned alone, report missing shared context and use the user's supplied sources; do not invent architecture.

- A owns roadmap/version/resources/video/compare/export/migration; B owns knowledge checks/assessment/My Learning/Community; C owns classes/allocation/deadlines/progress/dashboard/alerts.
- Inspect the affected implementation, pom/package and application config. Do not treat old architecture tables as current facts.
- Learning is a module in roadmap-service; Payment is Java/Spring. AI uses the existing roadmap-ai-service. Use existing services rather than scaffolding new services unless explicitly requested.
- Follow local layers, response/error contracts, mapper and persistence patterns. Do not impose MapStruct, manual mapping, Flyway or a universal URL prefix across all services.
- Preserve other people's changes, permissions, version history and private learner data.
- For a significant change use the installed OpenSpec skills and CLI instructions. A proposal-only request does not authorize application changes.
- Report actual validation and incomplete integration. Follow `docs/codex/WORKFLOW.md` and `VERIFICATION.md` for handoff.

These agent files are entry points for tools that support this format. Shared working rules live in AGENTS and docs/codex; do not duplicate a second architecture policy here.
