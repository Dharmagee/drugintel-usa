import { getBundledFdaSnapshot, snapshotMeta } from "@/lib/snapshot";

function trim(value: string | undefined): string | undefined {
  const next = value?.trim();
  return next ? next : undefined;
}

export function isTypesenseConfigured(): boolean {
  return Boolean(trim(process.env.TYPESENSE_HOST) && trim(process.env.TYPESENSE_API_KEY));
}

export function isGroqConfigured(): boolean {
  return Boolean(trim(process.env.GROQ_API_KEY));
}

export function getSupabaseUrl(): string | undefined {
  const publicUrl = trim(process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (publicUrl) return publicUrl;
  if (typeof window === "undefined") {
    return trim(process.env.SUPABASE_URL);
  }
  return undefined;
}

export function getSupabaseAnonKey(): string | undefined {
  return trim(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getSupabaseServiceRoleKey(): string | undefined {
  return trim(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}

export function isSupabaseServiceConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseServiceRoleKey());
}

export function getOpenFdaApiKey(): string | undefined {
  return trim(process.env.OPENFDA_API_KEY);
}

export function getTypesenseConfig() {
  const host = trim(process.env.TYPESENSE_HOST);
  const apiKey = trim(process.env.TYPESENSE_API_KEY);
  if (!host || !apiKey) return null;
  return {
    host,
    apiKey,
    port: Number(trim(process.env.TYPESENSE_PORT) || "443"),
    protocol: trim(process.env.TYPESENSE_PROTOCOL) || "https",
    collection: trim(process.env.TYPESENSE_COLLECTION) || "drugs",
  };
}

export function getGroqModel(): string {
  return trim(process.env.GROQ_MODEL) || "llama-3.3-70b-versatile";
}

/** Faster Groq model for search query interpretation (free tier). */
export function getGroqInterpretModel(): string {
  return trim(process.env.GROQ_INTERPRET_MODEL) || "llama-3.1-8b-instant";
}

export function getServiceStatus() {
  return {
    typesense: isTypesenseConfigured(),
    supabase: isSupabaseConfigured(),
    groq: isGroqConfigured(),
    openFdaKey: Boolean(getOpenFdaApiKey()),
    snapshot: snapshotMeta(getBundledFdaSnapshot()),
  };
}
