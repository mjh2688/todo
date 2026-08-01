"use client";

import { useState } from "react";
import type { Priority, RepeatRule, Task } from "@/lib/types";
import { SubtaskList } from "@/components/SubtaskList";

export type TaskFormValues = {
  title: string;
  description: string | null;
  category: string | null;
  priority: Priority;
  due_date: string | null;
  repeat_rule: RepeatRule;
};

const priorities: Priority[] = ["HIGH", "MEDIUM", "LOW"];
const repeatRules: RepeatRule[] = ["NONE", "DAILY", "WEEKLY", "MONTHLY"];
const repeatLabel: Record<RepeatRule, string> = {
  NONE: "안 함",
  DAILY: "매일",
  WEEKLY: "매주",
  MONTHLY: "매달",
};

function toDatetimeLocalValue(isoString: string | null): string {
  if (!isoString) return "";
  const d = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function TaskForm({
  existingTask,
  onSubmit,
  onCancel,
}: {
  existingTask?: Task;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(existingTask?.title ?? "");
  const [description, setDescription] = useState(existingTask?.description ?? "");
  const [category, setCategory] = useState(existingTask?.category ?? "");
  const [priority, setPriority] = useState<Priority>(existingTask?.priority ?? "MEDIUM");
  const [dueDateLocal, setDueDateLocal] = useState(
    toDatetimeLocalValue(existingTask?.due_date ?? null)
  );
  const [repeatRule, setRepeatRule] = useState<RepeatRule>(existingTask?.repeat_rule ?? "NONE");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const dueDateIso = dueDateLocal ? new Date(dueDateLocal).toISOString() : null;
    await onSubmit({
      title: title.trim(),
      description: description.trim() || null,
      category: category.trim() || null,
      priority,
      due_date: dueDateIso,
      repeat_rule: dueDateIso ? repeatRule : "NONE",
    });
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-lg mx-auto p-4">
      <label className="flex flex-col gap-1 text-sm">
        제목
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        설명 (선택)
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        카테고리 (선택, 예: 업무/개인/건강)
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2"
        />
      </label>

      <div className="flex flex-col gap-1 text-sm">
        우선순위
        <div className="flex gap-2">
          {priorities.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriority(p)}
              className={`rounded-full border px-3 py-1 text-sm ${
                priority === p
                  ? "bg-emerald-700 border-emerald-700 text-white"
                  : "border-zinc-300 dark:border-zinc-700"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <label className="flex flex-col gap-1 text-sm">
        마감일 (선택)
        <input
          type="datetime-local"
          value={dueDateLocal}
          onChange={(e) => setDueDateLocal(e.target.value)}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2"
        />
      </label>

      <div className="flex flex-col gap-1 text-sm">
        반복
        {dueDateLocal === "" ? (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            마감일을 설정하면 반복 주기를 선택할 수 있습니다
          </p>
        ) : (
          <div className="flex gap-2">
            {repeatRules.map((rule) => (
              <button
                key={rule}
                type="button"
                onClick={() => setRepeatRule(rule)}
                className={`rounded-full border px-3 py-1 text-sm ${
                  repeatRule === rule
                    ? "bg-emerald-700 border-emerald-700 text-white"
                    : "border-zinc-300 dark:border-zinc-700"
                }`}
              >
                {repeatLabel[rule]}
              </button>
            ))}
          </div>
        )}
      </div>

      {existingTask && <SubtaskList taskId={existingTask.id} />}

      <button
        type="submit"
        disabled={submitting || title.trim() === ""}
        className="rounded-md bg-emerald-700 text-white py-2 font-medium disabled:opacity-50"
      >
        저장
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="rounded-md border border-zinc-300 dark:border-zinc-700 py-2"
      >
        취소
      </button>
    </form>
  );
}
