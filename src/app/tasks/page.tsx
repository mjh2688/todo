"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthProvider";
import { supabase } from "@/lib/supabaseClient";
import { nextDueDate } from "@/lib/recurrence";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { NewTask, Priority, Task } from "@/lib/types";

type StatusFilter = "ALL" | "ACTIVE" | "COMPLETED";

const priorityColor: Record<Priority, string> = {
  HIGH: "bg-red-600",
  MEDIUM: "bg-amber-500",
  LOW: "bg-emerald-600",
};

export default function TasksPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [authLoading, user, router]);

  const loadTasks = useCallback(async () => {
    if (!user) return;
    setLoadingTasks(true);
    setErrorMessage(null);
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) {
      setErrorMessage(error.message);
    } else {
      setTasks(data as Task[]);
    }
    setLoadingTasks(false);
  }, [user]);

  useEffect(() => {
    // Intentional fetch-on-mount/on-user-change.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTasks();
  }, [loadTasks]);

  const categories = useMemo(
    () => Array.from(new Set(tasks.map((t) => t.category).filter((c): c is string => !!c))).sort(),
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        q === "" ||
        task.title.toLowerCase().includes(q) ||
        (task.description ?? "").toLowerCase().includes(q);
      const matchesCategory = selectedCategory === null || task.category === selectedCategory;
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && !task.is_completed) ||
        (statusFilter === "COMPLETED" && task.is_completed);
      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [tasks, searchQuery, selectedCategory, statusFilter]);

  const createNextOccurrence = async (task: Task) => {
    if (!task.due_date || task.repeat_rule === "NONE") return;
    const next = nextDueDate(new Date(task.due_date), task.repeat_rule);
    if (!next) return;
    const newTask: NewTask = {
      user_id: task.user_id,
      title: task.title,
      description: task.description,
      priority: task.priority,
      category: task.category,
      due_date: next.toISOString(),
      repeat_rule: task.repeat_rule,
      is_completed: false,
    };
    await supabase.from("tasks").insert(newTask);
  };

  const toggleCompleted = async (task: Task) => {
    const completingNow = !task.is_completed;
    const { error } = await supabase
      .from("tasks")
      .update({ is_completed: completingNow })
      .eq("id", task.id);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    if (completingNow && task.repeat_rule !== "NONE") {
      await createNextOccurrence(task);
    }
    loadTasks();
  };

  const deleteTask = async (task: Task) => {
    const { error } = await supabase.from("tasks").delete().eq("id", task.id);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    loadTasks();
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  if (authLoading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
        <h1 className="text-lg font-semibold">할 일 목록</h1>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={signOut}
            className="rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-sm shrink-0"
          >
            로그아웃
          </button>
        </div>
      </header>

      <div className="flex flex-col gap-2 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
        <input
          type="text"
          placeholder="검색"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
        />

        <div className="flex gap-2 overflow-x-auto">
          {(["ALL", "ACTIVE", "COMPLETED"] as StatusFilter[]).map((status) => (
            <FilterChip
              key={status}
              selected={statusFilter === status}
              onClick={() => setStatusFilter(status)}
              label={status === "ALL" ? "전체" : status === "ACTIVE" ? "진행중" : "완료"}
            />
          ))}
        </div>

        {categories.length > 0 && (
          <div className="flex gap-2 overflow-x-auto">
            <FilterChip
              selected={selectedCategory === null}
              onClick={() => setSelectedCategory(null)}
              label="전체 카테고리"
            />
            {categories.map((category) => (
              <FilterChip
                key={category}
                selected={selectedCategory === category}
                onClick={() =>
                  setSelectedCategory((current) => (current === category ? null : category))
                }
                label={category}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 relative">
        {errorMessage && (
          <p className="px-4 py-2 text-sm text-red-600 dark:text-red-400">{errorMessage}</p>
        )}

        {loadingTasks ? (
          <p className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            불러오는 중...
          </p>
        ) : tasks.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            등록된 할 일이 없습니다. 오른쪽 아래 + 버튼으로 추가해보세요.
          </p>
        ) : filteredTasks.length === 0 ? (
          <p className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            조건에 맞는 할 일이 없습니다.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {filteredTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggle={() => toggleCompleted(task)}
                onDelete={() => deleteTask(task)}
              />
            ))}
          </ul>
        )}

        <Link
          href="/tasks/new"
          className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-700 text-white text-2xl shadow-lg"
          aria-label="할 일 추가"
        >
          +
        </Link>
      </div>
    </div>
  );
}

function FilterChip({
  selected,
  onClick,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1 text-sm ${
        selected
          ? "bg-emerald-700 border-emerald-700 text-white"
          : "border-zinc-300 dark:border-zinc-700"
      }`}
    >
      {label}
    </button>
  );
}

function TaskRow({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const dueDateLabel = task.due_date
    ? new Date(task.due_date).toLocaleString("ko-KR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <input
        type="checkbox"
        checked={task.is_completed}
        onChange={onToggle}
        className="h-4 w-4 shrink-0"
      />
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${priorityColor[task.priority]}`} />
      <Link href={`/tasks/${task.id}`} className="flex-1 min-w-0">
        <p className={`truncate ${task.is_completed ? "line-through text-zinc-400" : ""}`}>
          {task.title}
        </p>
        <div className="flex flex-wrap gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          {task.category && <span className="text-emerald-700 dark:text-emerald-400">{task.category}</span>}
          {dueDateLabel && <span>{dueDateLabel}</span>}
          {task.repeat_rule !== "NONE" && <span>반복</span>}
        </div>
      </Link>
      <button
        type="button"
        onClick={onDelete}
        className="shrink-0 text-sm text-zinc-500 dark:text-zinc-400"
      >
        삭제
      </button>
    </li>
  );
}
