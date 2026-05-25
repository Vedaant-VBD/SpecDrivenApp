export type Priority = 'Low' | 'Medium' | 'High';

export type TaskStatus = 'Todo' | 'In Progress' | 'Done';

export type Task = {
  id: string;
  title: string;
  course: string;
  notes: string;
  dueDate: string;
  priority: Priority;
  status: TaskStatus;
  createdAt: number;
};
