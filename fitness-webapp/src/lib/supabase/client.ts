import { createBrowserClient } from "@supabase/ssr";

/** Supabase client for use in Client Components ("use client" files). Reads
 * the session from the browser cookie Supabase manages automatically. */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
