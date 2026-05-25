import { useEffect, useState } from 'react';

type Filter = 'all' | 'active' | 'completed';
type Priority = 'low' | 'medium' | 'high';

type Task = {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  createdAt: number;
  updatedAt: number;
};

const TASKS_STORAGE_KEY = 'studyflow.tasks';
const FILTER_STORAGE_KEY = 'studyflow.filter';
const PRIORITY_OPTIONS: Array<{ value: Priority; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];
const FILTERS: Array<{ value: Filter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

function isFilter(value: string | null): value is Filter {
  return value === 'all' || value === 'active' || value === 'completed';
}

function isPriority(value: string | null): value is Priority {
  return value === 'low' || value === 'medium' || value === 'high';
}

function normalizePriority(value: unknown): Priority {
  return typeof value === 'string' && isPriority(value) ? value : 'medium';
}

function loadTasks(): Task[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as Partial<Task>[];
    return parsed
      .filter((task): task is Task => typeof task?.id === 'string' && typeof task?.title === 'string')
      .map((task) => ({
        id: task.id,
        title: task.title,
        completed: Boolean(task.completed),
        priority: normalizePriority((task as Partial<Task>).priority),
        createdAt: typeof task.createdAt === 'number' ? task.createdAt : Date.now(),
        updatedAt: typeof task.updatedAt === 'number' ? task.updatedAt : Date.now(),
      }));
  } catch {
    return [];
  }
}

function loadFilter(): Filter {
  if (typeof window === 'undefined') {
    return 'all';
  }

  const raw = window.localStorage.getItem(FILTER_STORAGE_KEY);
  return isFilter(raw) ? raw : 'all';
}

function formatCount(count: number, label: string) {
  return `${count} ${label}${count === 1 ? '' : 's'}`;
}

function formatPriorityLabel(priority: Priority) {
  return PRIORITY_OPTIONS.find((option) => option.value === priority)?.label ?? 'Medium';
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [filter, setFilter] = useState<Filter>(loadFilter);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newTaskError, setNewTaskError] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingPriority, setEditingPriority] = useState<Priority>('medium');
  const [editingError, setEditingError] = useState('');

  useEffect(() => {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    window.localStorage.setItem(FILTER_STORAGE_KEY, filter);
  }, [filter]);

  const activeCount = tasks.filter((task) => !task.completed).length;
  const completedCount = tasks.length - activeCount;

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') {
      return !task.completed;
    }

    if (filter === 'completed') {
      return task.completed;
    }

    return true;
  });

  function addTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newTitle.trim();

    if (!title) {
      setNewTaskError('Enter a task title before adding it.');
      return;
    }

    const now = Date.now();
    const task: Task = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      priority: newPriority,
      createdAt: now,
      updatedAt: now,
    };

    setTasks((current) => [task, ...current]);
    setNewTitle('');
    setNewPriority('medium');
    setNewTaskError('');
  }

  function toggleTask(taskId: string) {
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? { ...task, completed: !task.completed, updatedAt: Date.now() }
          : task,
      ),
    );
  }

  function deleteTask(taskId: string) {
    setTasks((current) => current.filter((task) => task.id !== taskId));
    if (editingTaskId === taskId) {
      setEditingTaskId(null);
      setEditingTitle('');
      setEditingError('');
    }
  }

  function startEditing(task: Task) {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
    setEditingPriority(task.priority);
    setEditingError('');
  }

  function saveEditedTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = editingTitle.trim();

    if (!editingTaskId) {
      return;
    }

    if (!title) {
      setEditingError('Task title cannot be empty.');
      return;
    }

    setTasks((current) =>
      current.map((task) =>
        task.id === editingTaskId
          ? { ...task, title, priority: editingPriority, updatedAt: Date.now() }
          : task,
      ),
    );
    setEditingTaskId(null);
    setEditingTitle('');
    setEditingPriority('medium');
    setEditingError('');
  }

  function cancelEditing() {
    setEditingTaskId(null);
    setEditingTitle('');
    setEditingError('');
  }

  return (
    <main className="app-shell">
      <div className="aurora aurora-one" />
      <div className="aurora aurora-two" />

      <section className="hero card">
        <div className="hero-copy">
          <p className="eyebrow">StudyFlow</p>
          <h1>Turn a vibe-coded todo list into a disciplined study system.</h1>
          <p className="hero-text">
            Capture tasks, track progress, and keep your study plan in sync across refreshes.
          </p>
        </div>

        <div className="hero-stats" aria-label="Task summary">
          <article>
            <span>Open</span>
            <strong>{activeCount}</strong>
          </article>
          <article>
            <span>Done</span>
            <strong>{completedCount}</strong>
          </article>
          <article>
            <span>Total</span>
            <strong>{tasks.length}</strong>
          </article>
        </div>
      </section>

      <section className="card task-panel" aria-labelledby="task-panel-title">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Today</p>
            <h2 id="task-panel-title">Study tasks</h2>
          </div>
          <p className="panel-subtitle">{formatCount(activeCount, 'task')} left to finish.</p>
        </div>

        <form className="add-form" onSubmit={addTask}>
          <div className="field-group">
            <label className="sr-only" htmlFor="new-task">
              Add a study task
            </label>
            <input
              id="new-task"
              type="text"
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              placeholder="Read chapter 4, review flashcards, or solve practice problems"
              aria-invalid={Boolean(newTaskError)}
            />
          </div>
          <div className="field-group priority-group">
            <label className="field-label" htmlFor="new-priority">
              Priority
            </label>
            <select
              id="new-priority"
              value={newPriority}
              onChange={(event) => setNewPriority(event.target.value as Priority)}
            >
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <button type="submit">Add task</button>
        </form>
        {newTaskError ? <p className="error-text">{newTaskError}</p> : null}

        <div className="filter-row" role="tablist" aria-label="Task filters">
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={filter === option.value}
              className={filter === option.value ? 'filter-pill active' : 'filter-pill'}
              onClick={() => setFilter(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        {visibleTasks.length ? (
          <ul className="task-list">
            {visibleTasks.map((task) => {
              const isEditing = editingTaskId === task.id;

              return (
                <li key={task.id} className={task.completed ? 'task-item completed' : 'task-item'}>
                  {isEditing ? (
                    <form className="edit-form" onSubmit={saveEditedTask}>
                      <input
                        value={editingTitle}
                        onChange={(event) => setEditingTitle(event.target.value)}
                        aria-label="Edit task title"
                        autoFocus
                      />
                      <label className="field-label" htmlFor={`priority-${task.id}`}>
                        Priority
                      </label>
                      <select
                        id={`priority-${task.id}`}
                        value={editingPriority}
                        onChange={(event) => setEditingPriority(event.target.value as Priority)}
                      >
                        {PRIORITY_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <div className="task-actions">
                        <button type="submit" className="primary-action">
                          Save
                        </button>
                        <button type="button" onClick={cancelEditing}>
                          Cancel
                        </button>
                      </div>
                      {editingError ? <p className="error-text">{editingError}</p> : null}
                    </form>
                  ) : (
                    <>
                      <label className="task-main">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleTask(task.id)}
                          aria-label={`Mark ${task.title} as ${task.completed ? 'active' : 'complete'}`}
                        />
                        <span>
                          <strong>{task.title}</strong>
                          <small>
                            {task.completed ? 'Completed' : 'Active'} · {formatPriorityLabel(task.priority)} priority
                          </small>
                        </span>
                      </label>

                      <div className="task-actions">
                        <button type="button" onClick={() => startEditing(task)}>
                          Edit
                        </button>
                        <button type="button" onClick={() => deleteTask(task.id)}>
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="empty-state">
            <h3>No tasks in this view.</h3>
            <p>
              Add a new task or switch filters to see something else. StudyFlow keeps the list and
              selected filter after refresh.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
