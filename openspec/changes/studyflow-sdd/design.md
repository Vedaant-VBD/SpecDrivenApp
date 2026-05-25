## Context

StudyFlow is a React + Vite + TypeScript student to-do app. The current product shape is a single-page task manager with local persistence and no extra UI libraries. The SDD change is meant to turn the existing vibe-coded behavior into a stable, spec-first workflow so future changes can be validated against written requirements.

## Goals / Non-Goals

**Goals:**
- Preserve the current StudyFlow task-management experience while making the behavior explicit and testable.
- Keep task data persisted locally in the browser, including task priority.
- Keep the implementation simple enough to maintain without introducing server state or external dependencies.
- Support clear behavior for add, edit, complete, delete, filter, and restore flows.

**Non-Goals:**
- No backend API or database.
- No authentication, collaboration, or sharing features.
- No extra UI framework or state management library.
- No redesign of the product beyond what is needed to support the task-management requirements.

## Decisions

- **Single local task store**: Use browser localStorage as the source of truth for task and filter state.
  - Rationale: It matches the existing app shape and avoids adding infrastructure for a simple personal productivity tool.
  - Alternatives considered: Backend persistence, IndexedDB, and cloud sync. These add complexity without improving the initial StudyFlow scope.

- **Single capability boundary**: Treat task management as one capability for this change.
  - Rationale: The current app is small, and a single capability keeps proposal, spec, and tasks aligned.
  - Alternatives considered: Splitting into separate capabilities for CRUD, filtering, and persistence. That would add overhead without meaningfully improving the contract.

- **Derived filtering state**: Keep filter values as a small finite set and derive the visible task list from the stored tasks plus the selected filter.
  - Rationale: This keeps the UI predictable and reduces duplicated state.
  - Alternatives considered: Storing separate lists per filter or mutating the task array by view state. Those approaches are harder to reason about and test.

- **Explicit priority field**: Model priority as a required task attribute with a small enum of low, medium, and high.
  - Rationale: A limited set keeps the UI simple while still letting users express urgency.
  - Alternatives considered: Free-text priority labels and numeric ranks. Those are harder to validate and less consistent in the UI.

- **Minimal UI surface**: Keep the UX focused on one screen with inline validation and clear task state affordances.
  - Rationale: The app is a lightweight study tool, so clarity matters more than feature breadth.
  - Alternatives considered: Multi-screen routing or nested flows. Not needed for the current requirements.

## Risks / Trade-offs

- [localStorage limits and reset behavior] -> Some browser settings or privacy modes can clear stored data; document that persistence is best-effort and local only.
- [State drift between UI and persistence] -> Centralize load/save logic so task state and selected filter are always synchronized.
- [Priority defaults and backward compatibility] -> Default missing priority values to medium so older saved tasks continue to render cleanly.
- [Small-scope design may constrain future growth] -> Keep the data model simple but stable so a backend or richer features can be added later without rewriting the contract.
- [Spec completeness vs. implementation detail] -> Keep the spec focused on observable behavior; move implementation details into tasks and code.

## Migration Plan

1. Treat the written proposal, spec, and design as the source of truth for StudyFlow behavior.
2. Implement the task-management flows against the spec requirements.
3. Validate that the app preserves tasks and selected filter across reloads.
4. If future scope changes, update the spec first, then the design, then the implementation.

## Open Questions

- Should task items support due dates or study categories in the first implementation, or should those remain out of scope until a later change?
- Should task validation be limited to non-empty titles, or should there also be a maximum length and trimming rules?
