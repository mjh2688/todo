"use client";

import { isSupabaseConfigured } from "@/lib/supabaseClient";

export function ConfigWarningBanner() {
  if (isSupabaseConfigured) return null;
  return (
    <div className="bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 text-sm px-4 py-2 text-center">
      Supabase 설정이 필요합니다. <code>webapp/.env.local.example</code>을 참고해
      <code> .env.local</code>에 URL/키를 채운 뒤 서버를 다시 시작하세요.
    </div>
  );
}
