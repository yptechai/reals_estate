export function getEnv() {
  return {
    appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    defaultLocale: (process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "en") as "en" | "gu" | "hi",
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
    smsProvider: process.env.SMS_PROVIDER ?? "mock",
    emailProvider: process.env.EMAIL_PROVIDER ?? "mock",
    emailFrom: process.env.EMAIL_FROM ?? "noreply@propertyq.local",
    enablePlotsEnvFallback: process.env.ENABLE_PLOTS === "true",
    cronSecret: process.env.CRON_SECRET ?? "",
  };
}

export function isSupabaseConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.supabaseUrl && env.supabaseAnonKey);
}
