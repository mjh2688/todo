"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { Subtask } from "@/lib/types";

export function SubtaskList({ taskId }: { taskId: string }) {
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newTitle, setNewTitle] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase.from("subtasks").select("*").eq("task_id", taskId);
    setSubtasks((data as Subtask[]) ?? []);
  }, [taskId]);

  useEffect(() => {
    // Intentional fetch-on-mount/on-taskId-change; load() sets state after an await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const addSubtask = async () => {
    const title = newTitle.trim();
    if (!title) return;
    await supabase.from("subtasks").insert({ task_id: taskId, title, is_completed: false });
    setNewTitle("");
    load();
  };

  const toggleSubtask = async (subtask: Subtask) => {
    await supabase
      .from("subtasks")
      .update({ is_completed: !subtask.is_completed })
      .eq("id", subtask.id);
    load();
  };

  const deleteSubtask = async (subtask: Subtask) => {
    await supabase.from("subtasks").delete().eq("id", subtask.id);
    load();
  };

  const completedCount = subtasks.filter((s) => s.is_completed).length;

  return (
    <div className="flex flex-col gap-2 text-sm border-t border-zinc-200 dark:border-zinc-800 pt-4">
      <p className="text-zinc-500 dark:text-zinc-400">
        {subtasks.length === 0 ? "하위 작업" : `하위 작업 (${completedCount}/${subtasks.length})`}
      </p>
      {subtasks.map((subtask) => (
        <div key={subtask.id} className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={subtask.is_completed}
            onChange={() => toggleSubtask(subtask)}
            className="h-4 w-4 shrink-0"
          />
          <span className={`flex-1 ${subtask.is_completed ? "line-through text-zinc-400" : ""}`}>
            {subtask.title}
          </span>
          <button
            type="button"
            onClick={() => deleteSubtask(subtask)}
            className="shrink-0 text-zinc-500 dark:text-zinc-400"
          >
            삭제
          </button>
        </div>
      ))}
      <div className="flex gap-2">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="새 하위 작업"
          className="flex-1 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-1.5"
        />
        <button
          type="button"
          onClick={addSubtask}
          disabled={newTitle.trim() === ""}
          className="shrink-0 rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 disabled:opacity-50"
        >
          추가
        </button>
      </div>
    </div>
  );
}
