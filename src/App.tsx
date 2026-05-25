import { useEffect, useMemo, useState } from 'react';
import type { Priority, Task, TaskStatus } from './types';

const STORAGE_KEY = 'studyflow.tasks';
const defaultTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Finish biology revision notes',
    course: 'Biology',
    notes: 'Summarize chapter 6 and highlight key terms.',
    dueDate: tomorrowIso(),
    priority: 'High',
    status: 'In Progress',
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
  },
  {
    id: 'task-2',
    title: 'Submit history reflection',
    course: 'History',
    notes: 'Upload the final draft before 8 PM.',
    dueDate: tomorrowIso(2),
    priority: 'Medium',
    status: 'Todo',
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
  },
  {
    id: 'task-3',
    title: 'Review math practice set',
    course: 'Math',
    notes: 'Redo the questions missed on the last quiz.',
    dueDate: tomorrowIso(-1),
    priority: 'Low',
    status: 'Done',
    createdAt: Date.now() - 1000 * 60 * 60 * 36,
  },
];

type FilterStatus = TaskStatus | 'All';
type FilterPriority = Priority | 'All';

const emptyForm = {
  title: '',
  course: '',
  notes: '',
  dueDate: '',
  priority: 'Medium' as Priority,
  status: 'Todo' as TaskStatus,
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<FilterPriority>('All');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        const matchesSearch = [task.title, task.course, task.notes]
          .join(' ')
          .toLowerCase()
          .includes(search.trim().toLowerCase());
        const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
        const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        // always push tasks with status 'Done' to the bottom
        if (a.status === 'Done' && b.status !== 'Done') return 1;
        if (a.status !== 'Done' && b.status === 'Done') return -1;

        // otherwise sort by due date (earlier first)
        return Number(new Date(a.dueDate)) - Number(new Date(b.dueDate));
      });
  }, [priorityFilter, search, statusFilter, tasks]);

  const stats = useMemo(() => {
    const done = tasks.filter((task) => task.status === 'Done').length;
    const active = tasks.length - done;
    const dueSoon = tasks.filter((task) => isDueSoon(task.dueDate)).length;
    return {
      total: tasks.length,
      done,
      active,
      dueSoon,
    };
  }, [tasks]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextTask: Task = {
      id: crypto.randomUUID(),
      title: form.title.trim(),
      course: form.course.trim(),
      notes: form.notes.trim(),
      dueDate: form.dueDate,
      priority: form.priority,
      status: form.status,
      createdAt: Date.now(),
    };

    setTasks((current) => [nextTask, ...current]);
    setForm(emptyForm);
  }

  function toggleTaskStatus(id: string) {
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== id) {
          return task;
        }

        const nextStatus: TaskStatus = task.status === 'Done' ? 'Todo' : task.status === 'Todo' ? 'In Progress' : 'Done';
        return { ...task, status: nextStatus };
      }),
    );
  }

  function deleteTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function resetDemoData() {
    setTasks(defaultTasks);
    setSearch('');
    setStatusFilter('All');
    setPriorityFilter('All');
  }

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="eyebrow">Student productivity dashboard</p>
          <h1>Stay on top of classes, deadlines, and study blocks.</h1>
          <p className="hero-text">
            StudyFlow helps you capture assignments fast, sort by priority, and see what needs attention today.
          </p>

          <div className="stats-grid">
            <StatCard label="Total tasks" value={stats.total} tone="blue" />
            <StatCard label="Active" value={stats.active} tone="gold" />
            <StatCard label="Done" value={stats.done} tone="green" />
            <StatCard label="Due soon" value={stats.dueSoon} tone="rose" />
          </div>
        </div>

        <aside className="focus-card">
          <div className="focus-card__header">
            <span>Today&apos;s focus</span>
            <button className="ghost-button" type="button" onClick={resetDemoData}>
              Reset sample data
            </button>
          </div>
          <ul className="focus-list">
            <li>Block 1: clear the highest-priority assignment.</li>
            <li>Block 2: finish one medium-priority task.</li>
            <li>Block 3: review tomorrow&apos;s deadlines.</li>
          </ul>
        </aside>
      </section>

      <section className="content-grid">
        <form className="panel form-panel" onSubmit={handleSubmit}>
          <div className="panel__heading">
            <h2>Add a task</h2>
            <p>Capture work in under a minute.</p>
          </div>

          <div className="form-grid">
            <label>
              Task title
              <input
                required
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                placeholder="Read chapter 8"
              />
            </label>
            <label>
              Course
              <input
                required
                value={form.course}
                onChange={(event) => setForm({ ...form, course: event.target.value })}
                placeholder="Chemistry"
              />
            </label>
            <label>
              Due date
              <input
                required
                type="date"
                value={form.dueDate}
                onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
              />
            </label>
            <label>
              Priority
              <select
                value={form.priority}
                onChange={(event) => setForm({ ...form, priority: event.target.value as Priority })}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </label>
            <label>
              Status
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as TaskStatus })}>
                <option>Todo</option>
                <option>In Progress</option>
                <option>Done</option>
              </select>
            </label>
            <label className="full-width">
              Notes
              <textarea
                rows={4}
                value={form.notes}
                onChange={(event) => setForm({ ...form, notes: event.target.value })}
                placeholder="Key reminders, links, or what to review next"
              />
            </label>
          </div>

          <button className="primary-button" type="submit">
            Add task
          </button>
        </form>

        <section className="panel board-panel">
          <div className="panel__heading board-heading">
            <div>
              <h2>Task board</h2>
              <p>Track, filter, and complete your student workload.</p>
            </div>
            <input
              className="search-input"
              placeholder="Search tasks, classes, notes..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="filters-row">
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as FilterStatus)}>
              <option value="All">All statuses</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In progress</option>
              <option value="Done">Done</option>
            </select>
            <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value as FilterPriority)}>
              <option value="All">All priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div className="task-list">
            {visibleTasks.length === 0 ? (
              <div className="empty-state">
                <h3>No tasks match your filters.</h3>
                <p>Try a broader search or add a new assignment.</p>
              </div>
            ) : (
              visibleTasks.map((task) => <TaskCard key={task.id} task={task} onToggle={toggleTaskStatus} onDelete={deleteTask} />)
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

function StatCard({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function TaskCard({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const dueDateText = new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(task.dueDate));

  const doneClass = task.status === 'Done' ? 'task-card--done-state' : '';

  return (
    <article className={`task-card ${doneClass} task-card--${task.priority.toLowerCase()}`}>
      <div className="task-card__top">
        <div>
          <p className="task-meta">
            {task.course} · Due {dueDateText}
          </p>
          <h3>{task.title}</h3>
        </div>
        <span className={`status-pill status-pill--${task.status.toLowerCase().replace(/\s+/g, '-')}`}>{task.status}</span>
      </div>

      <p className="task-notes">{task.notes}</p>

      <div className="task-card__footer">
        <span className={`priority-pill priority-pill--${task.priority.toLowerCase()}`}>{task.priority} priority</span>
        <div className="task-actions">
          <button type="button" onClick={() => onToggle(task.id)}>
            Toggle status
          </button>
          <button type="button" className="danger-button" onClick={() => onDelete(task.id)}>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return defaultTasks;
  }

  try {
    return JSON.parse(saved) as Task[];
  } catch {
    return defaultTasks;
  }
}

function tomorrowIso(offset = 1) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function isDueSoon(dueDate: string) {
  const due = new Date(dueDate);
  const now = new Date();
  const dayDelta = (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return dayDelta >= 0 && dayDelta <= 2;
}
