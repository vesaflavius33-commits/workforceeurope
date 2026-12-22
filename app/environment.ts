export const PUBLIC_SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
export const PUBLIC_SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "";

export function supabaseDatabaseOrigin(): string {
  if (!PUBLIC_SUPABASE_URL) return "http://localhost";
  try {
    return new URL(PUBLIC_SUPABASE_URL).origin;
  } catch {
    return "http://localhost";
  }
}
