const requiredServerVariables = [
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "OTP_PEPPER",
] as const;

export function getServerConfigError(): string | null {
  const missing = requiredServerVariables.filter((name) => !process.env[name]?.trim());
  if (missing.length > 0) {
    return `Missing server environment variables: ${missing.join(", ")}`;
  }

  const supabaseUrl = process.env.SUPABASE_URL!.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const pepper = process.env.OTP_PEPPER!.trim();

  try {
    const url = new URL(supabaseUrl);
    if (url.protocol !== "https:" && url.hostname !== "localhost") {
      return "SUPABASE_URL must use HTTPS outside local development";
    }
  } catch {
    return "SUPABASE_URL is not a valid URL";
  }

  if (/^(your|change[-_ ]?me)/i.test(serviceKey) || serviceKey.startsWith("sb_publishable_")) {
    return "SUPABASE_SERVICE_ROLE_KEY is a placeholder or publishable key";
  }

  if (pepper.length < 32 || /^(your|change[-_ ]?me)/i.test(pepper)) {
    return "OTP_PEPPER must be a random value of at least 32 characters";
  }

  return null;
}
