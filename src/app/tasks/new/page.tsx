"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/AuthProvider";
import { supabase } from "@/lib/supabaseClient";
import { TaskForm, type TaskFormValues } from "@/components/TaskForm";

export default function NewTaskPage() {
  const router = useRouter();
  const { user } = useAuth();

  const handleSubmit = async (values: TaskFormValues) => {
    if (!user) return;
    await supabase.from("tasks").insert({ ...values, user_id: user.id, is_completed: false });
    router.push("/tasks");
  };

  return (
    <div className="flex-1">
      <header className="border-b border-zinc-200 dark:border-zinc-800 px-4 py-3">
        <h1 className="text-lg font-semibold">할 일 추가</h1>
      </header>
      <TaskForm onSubmit={handleSubmit} onCancel={() => router.push("/tasks")} />
    </div>
  );
}
