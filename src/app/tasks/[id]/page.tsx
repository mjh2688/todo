"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthProvider";
import { supabase } from "@/lib/supabaseClient";
import { TaskForm, type TaskFormValues } from "@/components/TaskForm";
import type { Task } from "@/lib/types";

export default function EditTaskPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("tasks")
      .select("*")
      .eq("id", params.id)
      .single()
      .then(({ data }) => {
        setTask((data as Task) ?? null);
        setLoading(false);
      });
  }, [user, params.id]);

  const handleSubmit = async (values: TaskFormValues) => {
    if (!task) return;
    await supabase.from("tasks").update(values).eq("id", task.id);
    router.push("/tasks");
  };

  if (loading) {
    return (
      <p className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">불러오는 중...</p>
    );
  }

  if (!task) {
    return (
      <p className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        할 일을 찾을 수 없습니다.
      </p>
    );
  }

  return (
    <div className="flex-1">
      <header className="border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
        <h1 className="text-lg font-semibold">할 일 수정</h1>
      </header>
      <TaskForm existingTask={task} onSubmit={handleSubmit} onCancel={() => router.push("/tasks")} />
    </div>
  );
}
