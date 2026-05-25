## Why

StudyFlow was started as a vibe-coded to-do app, which is fast for prototyping but hard to extend safely. Moving it to an SDD workflow gives us a clear contract for behavior, makes future changes easier to review, and keeps implementation aligned with user-visible requirements.

## What Changes

- Define the core StudyFlow to-do experience as explicit product requirements.
- Capture task creation, completion, editing, deletion, priority selection, filtering, and persistence behavior as specs before implementation.
- Establish a change workflow so future UI or logic updates are made against written requirements instead of ad hoc edits.

## Capabilities

### New Capabilities
- `task-management`: The core StudyFlow experience for adding, editing, completing, deleting, filtering, and persisting study tasks.

### Modified Capabilities
- `task-management`: Add a priority option to each task so users can set and edit task urgency.

## Impact

- Affects the StudyFlow product requirements and the code that implements task state, priority, local storage persistence, and task filtering.
- No external APIs or dependencies are introduced by the spec work itself.
- Implementation work will follow after the spec, design, and tasks artifacts are complete.
