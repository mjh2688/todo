import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// .env.local이 아직 채워지지 않은 상태에서도 (createClient가 빈 URL에 즉시 예외를 던지므로)
// 앱/빌드가 죽지 않도록 더미 값으로 대체하고, 대신 이 플래그로 설정 여부를 알린다.
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-anon-key"
);
