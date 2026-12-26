import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

// Server-only Supabase client using the service role key.
// Never expose this client or key to the browser.
export const supabase = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
