import { createClient } from "@supabase/supabase-js";
import { getServerConfigError } from "@/lib/server-config";

export function getSupabaseServer() {
  const configError = getServerConfigError();
  if (configError) throw new Error(configError);

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase server environment is not configured");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
