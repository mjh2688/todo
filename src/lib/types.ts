export type Priority = "HIGH" | "MEDIUM" | "LOW";
export type RepeatRule = "NONE" | "DAILY" | "WEEKLY" | "MONTHLY";

export type Task = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  priority: Priority;
  category: string | null;
  due_date: string | null;
  repeat_rule: RepeatRule;
  is_completed: boolean;
  created_at: string;
};

export type NewTask = Omit<Task, "id" | "created_at">;

export type Subtask = {
  id: string;
  task_id: string;
  title: string;
  is_completed: boolean;
};

export type NewSubtask = Omit<Subtask, "id">;
