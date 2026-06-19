import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/**
 * Cliente Supabase unico. E' `null` quando as variaveis de ambiente nao estao
 * configuradas -- nesse caso o app cai no dataset de amostra (modo demo),
 * para que o scanner seja demonstravel sem infra externa.
 */
export const supabase: SupabaseClient | null =
  url && anon ? createClient(url, anon) : null;

export const isDemoMode = supabase === null;
