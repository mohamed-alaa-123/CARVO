import { createClient } from '@supabase/supabase-js';
import { supabase as demo } from './mock';
const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
if (!import.meta.env.VITE_DEMO && (!url || !key)) throw new Error('Missing Supabase env vars');
export const supabase: any = import.meta.env.VITE_DEMO ? demo : createClient(url, key); // anon key only; RLS enforces access
