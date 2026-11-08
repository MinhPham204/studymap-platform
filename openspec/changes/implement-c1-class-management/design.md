# Design

## Context

See proposal.md. roadmap-service already hosts learning modules, MongoDB, JWT authentication, method security and ApiResponse. React uses a shared authenticated Axios instance, lazy routes and Keycloak roles. No class module exists. Existing unrelated frontend lockfile changes must be preserved.

## Goals / Non-Goals

Goals: persistent class identity, private access and explicit idempotent membership changes, connected UI.
Non-goals: allocations, groups, version migration, progress, dashboards, Community and notifications (C2–C6).

## Decisions

- Keep a separate `com.techmap.classes` module in roadmap-service rather than introducing a service and new gateway deployment. Route under `/api/classes` in the existing roadmap service gateway prefix.
- Store a class and embedded student roster in one MongoDB document. Atomic conditional push/pull avoids lost membership updates and duplicate joins without multi-document transactions. Owner metadata updates use targeted atomic updates so they cannot overwrite concurrent enrollment.
- Use an opaque random UUID invitation code independent of classId. The owner receives it; preview and student DTOs omit it. Full-length codes avoid short-code brute-force risk. The UI constructs `/classes/join?code=...` using the current origin. Preview is authenticated and contains no roster or teacher ID.
- D07: code plus link, explicitly accepted by the user on 2026-10-22. Joining does not require owner approval in C1; both mechanisms use the same credential and confirmation flow. Direct add and email delivery are outside this decision.
- Derive teacher/student identity and display name from JWT. Backend role checks plus owner/member predicates enforce access. Use existing shared exception envelope via controller advice registration.
- Student roster includes only userId, displayName and joinedAt. Invitation codes are absent from member DTOs.

## Risks / Trade-offs

- Invitation forwarding permits joining → treat links/codes as credentials; never display them to students or write them to logs.
- Embedded roster has MongoDB document-size limits → suitable for the current class feature; large-scale roster pagination can use a separate collection later.
- Removal allows a student with the code to rejoin → intentional C1 leave/rejoin behavior; bans and invitation rotation require a later policy.
- Local services may be unavailable → record automated test evidence separately from full browser/database acceptance and do not mark manual acceptance passed without execution.

## Migration Plan

Additive collection and API only. Deploy backend before frontend. Roll back frontend navigation/routes and backend module; existing roadmap data is unaffected. Retain the class collection when rolling back.
