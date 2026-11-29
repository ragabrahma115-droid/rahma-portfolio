import { createClient } from "@supabase/supabase-js";

// Supabase project for this site. The publishable key is public by design: it ships to every
// browser, and Row Level Security on the database decides what it may read or write.
// Hardcoded on purpose so the site deploys by drag-and-drop with no environment variables.
export const SUPABASE_URL = "https://nglqwzgfwotxkceuuskm.supabase.co";
export const SUPABASE_KEY = "sb_publishable_Foaf-E7WVKmSqv8ljcT9SA_fxStKRQU";
export const OWNER_EMAIL = "ragabrahma115@gmail.com";

let _client = null;
export function supabase() {
  if (!_client) _client = createClient(SUPABASE_URL, SUPABASE_KEY);
  return _client;
}
