import { createClient as createSupabaseClient } from '@supabase/supabase-js'

export function createClient() {
  // Use service role key for direct database access
  // No authentication, just database operations
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
