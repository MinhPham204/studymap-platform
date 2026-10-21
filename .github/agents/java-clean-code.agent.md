---
description: 'Use when reviewing or editing Java in MeMap for correctness, maintainability and the affected service conventions.'
tools: [read, edit, search]
---

# Java review entry point

Read root and service `AGENTS.md`, the change/task and nearby implementation/tests. Inspect the actual service's pom and package structure rather than assuming every service uses the same Spring version, persistence or layers.

- Prioritize correctness, security, data integrity, compatibility and useful tests before style.
- Respect the current service architecture. Do not convert controller/service/repository code to ports/adapters as an incidental cleanup.
- Reuse the local mapping approach: some services use MapStruct, some manual mapping. Do not mandate or forbid either across the platform.
- Match local DTO/error/API contracts and injection patterns. Do not universally impose records, Lombok restrictions, Flyway, JPA or `/api/v1/`.
- Verify authorization, immutable history, allocation/version isolation, optional/pending handling and storage/transaction failures when relevant.
- Flag concrete issues with file locations, impact and an actionable fix; avoid arbitrary line-count/style findings.
- A review request produces findings. Edit only when the user requests fixes/refactoring, and keep changes within that scope.
- Do not add quality tools or dependencies solely to enforce a stylistic preference. Report actual verification and remaining limits.

Use `docs/codex/VERIFICATION.md` and the existing test conventions. Shared rules belong in AGENTS, not a second conflicting policy in this entry point.
