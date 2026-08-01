"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setInfoMessage(null);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setSubmitting(false);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    if (data.session) {
      router.replace("/tasks");
      return;
    }
    setInfoMessage("가입 확인 이메일을 보냈습니다. 이메일 인증 후 로그인해주세요.");
  };

  return (
    <div className="flex flex-1 items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm flex flex-col gap-4 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6"
      >
        <h1 className="text-xl font-semibold">회원가입</h1>

        <label className="flex flex-col gap-1 text-sm">
          이메일
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          비밀번호 (6자 이상)
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2"
          />
        </label>

        {errorMessage && <p className="text-sm text-red-600 dark:text-red-400">{errorMessage}</p>}
        {infoMessage && (
          <p className="text-sm text-emerald-700 dark:text-emerald-400">{infoMessage}</p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-emerald-700 text-white py-2 font-medium disabled:opacity-50"
        >
          {submitting ? "가입 중..." : "회원가입"}
        </button>

        <p className="text-sm text-center text-zinc-500 dark:text-zinc-400">
          이미 계정이 있으신가요?{" "}
          <Link href="/login" className="text-emerald-700 dark:text-emerald-400 font-medium">
            로그인
          </Link>
        </p>
      </form>
    </div>
  );
}
