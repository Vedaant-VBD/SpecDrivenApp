## ADDED Requirements

### Requirement: Add study task
The system SHALL allow a user to create a new study task with a title and priority.

#### Scenario: Create a valid task
- **WHEN** the user submits a non-empty task title and a priority choice
- **THEN** the system SHALL add the task to the task list
- **AND** the new task SHALL appear as incomplete by default
- **AND** the new task SHALL store the selected priority

#### Scenario: Reject an empty task
- **WHEN** the user submits an empty title
- **THEN** the system SHALL not create a task
- **AND** the system SHALL surface a validation state to the user

### Requirement: Set task priority
The system SHALL allow a user to assign and change a task priority.

#### Scenario: Choose a priority on creation
- **WHEN** the user creates a task with low, medium, or high priority
- **THEN** the system SHALL store the chosen priority on the task

#### Scenario: Update task priority
- **WHEN** the user edits an existing task and changes its priority
- **THEN** the system SHALL persist the updated priority

### Requirement: Complete and reopen tasks
The system SHALL allow a user to mark a task as complete and later reopen it.

#### Scenario: Mark task complete
- **WHEN** the user toggles an incomplete task to complete
- **THEN** the system SHALL mark the task as completed

#### Scenario: Reopen completed task
- **WHEN** the user toggles a completed task back to incomplete
- **THEN** the system SHALL mark the task as incomplete

### Requirement: Edit and delete tasks
The system SHALL allow a user to edit an existing task title, edit its priority, and delete a task.

#### Scenario: Update task title
- **WHEN** the user saves a changed title for an existing task
- **THEN** the system SHALL persist the updated title

#### Scenario: Update task priority while editing
- **WHEN** the user saves a changed priority for an existing task
- **THEN** the system SHALL persist the updated priority

#### Scenario: Delete task
- **WHEN** the user deletes a task
- **THEN** the system SHALL remove the task from the list

### Requirement: Filter tasks
The system SHALL allow a user to view all tasks, only active tasks, or only completed tasks.

#### Scenario: Show active tasks
- **WHEN** the user selects the active filter
- **THEN** the system SHALL display only incomplete tasks

#### Scenario: Show completed tasks
- **WHEN** the user selects the completed filter
- **THEN** the system SHALL display only completed tasks

### Requirement: Persist tasks between sessions
The system SHALL preserve the user's task list, priority values, and filter state between browser sessions.

#### Scenario: Reload after changes
- **WHEN** the user reloads the page after creating or updating tasks
- **THEN** the system SHALL restore the saved tasks and the selected filter
- **AND** the system SHALL restore each task's saved priority
