# Tasks

## 1. AI preview backend

- [x] 1.1 [B/B2; F03; `roadmap-service`] Add a teacher-only Flashcard preview endpoint that accepts only `FLASHCARD`, reuses current source ownership/version checks, generator and response validation, and never inserts/updates `DraftStore`; preserve `/drafts` and `/quiz-preview`. Verify by compiling the service and tracing success/error paths to ensure preview has no store write.

## 2. Shared unsaved Flashcard editor

- [x] 2.1 [B/B2; F03; `memap-frontend`] Extend the existing new Flashcard editor route state to accept initial AI/imported cards and source title while retaining its current blocker, unload warning, request-id retry behavior, validation and Save APIs. Verify Library Save uses `ContentLibraryService.create(initialCards)`, Roadmap Save uses `createAndAttachDraftActivity`, and Discard has no create/delete API call.
- [x] 2.2 [B/B2; F03; `memap-frontend`] Add a transient Flashcard generation callback to `MaterialsWorkspace` and adapt generated items into the shared editor; use the new preview endpoint, keep AI draft library/legacy APIs intact, and route failures/source changes as errors without accepting cards. Verify the handoff contains only local route state and no persisted draft call.
- [x] 2.3 [B/B2; F03; `memap-frontend`] Make CSV/XLSX parsing for a new set populate the same local card state and validate it before Save; keep import API behavior for already-saved sets. Verify preview/cancel makes no API write and Save includes the complete card list.

## 3. Teacher Flashcard workspace

- [x] 3.1 [B/B2; F03; `memap-frontend`] Replace the `/flashcards/teacher` redirect shim with the supplied teacher workspace using existing roadmap, Flashcard, analytics and library services; route new manual/AI set creation into the shared editor while keeping existing-set management behavior and `/flashcards/student` unchanged. Verify current teacher navigation reaches the workspace and all creation entry points reach the shared editor.
- [x] 3.2 [B/B2; F03] Run frontend type-check/build and roadmap-service compile; review root and each affected submodule diff, record PASS/FAIL/NOT RUN and remaining risks in the final task report. Do not run a database, provider or production-data workflow.
