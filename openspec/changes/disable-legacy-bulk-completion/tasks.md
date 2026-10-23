# Tasks

## 1. Legacy API guards

- [x] 1.1 Reject bulk completion at HTTP and service boundaries, reject individual caller-supplied DONE, validate input, and document errors; pass MVC/security/service tests proving no persistence calls for rejected requests and preserving non-completion/read/reset behavior.

## 2. Learner UI

- [x] 2.1 Remove the outline's manual completion mutation and disable DONE selection while displaying stored status and the explanation; pass status-control tests, affected lint, build and TypeScript regression checks, and document the user-visible behavior.

## 3. Integration evidence

- [x] 3.1 Run the affected backend tests and C1/C2 regressions, record actual results and remaining browser/evidence-integration limitations in ACCEPTANCE_C3_GUARD.md, update task_nguoi_c.md without closing the full C3 checklist, and pass strict OpenSpec validation.

## Workflow follow-up

- Review before archiving. C3 completion formulas, actual learning-node counts and scoped allocation evidence remain separate pending work.
