import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL_KEY = 'prezentace_supabase_url';
const SUPABASE_ANON_KEY = 'prezentace_supabase_anon_key';

export function getCustomSupabaseConfig(): { url: string | null; anonKey: string | null } {
  if (typeof window === 'undefined') {
    return { url: null, anonKey: null };
  }
  const url = localStorage.getItem(SUPABASE_URL_KEY);
  const anonKey = localStorage.getItem(SUPABASE_ANON_KEY);
  return { url, anonKey };
}

export function saveCustomSupabaseConfig(url: string, anonKey: string): void {
  if (typeof window === 'undefined') return;
  if (!url || !anonKey) {
    localStorage.removeItem(SUPABASE_URL_KEY);
    localStorage.removeItem(SUPABASE_ANON_KEY);
  } else {
    localStorage.setItem(SUPABASE_URL_KEY, url.trim());
    localStorage.setItem(SUPABASE_ANON_KEY, anonKey.trim());
  }
}

export function clearCustomSupabaseConfig(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SUPABASE_URL_KEY);
  localStorage.removeItem(SUPABASE_ANON_KEY);
}

export function getSupabaseCredentials(): { url: string | null; anonKey: string | null; source: 'env' | 'custom' | null } {
  const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (envUrl && envKey && !envUrl.includes('your-project')) {
    return { url: envUrl, anonKey: envKey, source: 'env' };
  }

  const custom = getCustomSupabaseConfig();
  if (custom.url && custom.anonKey) {
    return { url: custom.url, anonKey: custom.anonKey, source: 'custom' };
  }

  return { url: null, anonKey: null, source: null };
}

export function getSupabaseClient(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseCredentials();
  if (!url || !anonKey) return null;

  try {
    return createClient(url, anonKey);
  } catch (error) {
    console.error('Chyba při vytváření Supabase klienta:', error);
    return null;
  }
}

export async function testSupabaseConnection(url?: string, anonKey?: string): Promise<{ success: boolean; message: string }> {
  try {
    const targetUrl = url || getSupabaseCredentials().url;
    const targetKey = anonKey || getSupabaseCredentials().anonKey;

    if (!targetUrl || !targetKey) {
      return { success: false, message: 'Chybí Supabase URL nebo Anon Key' };
    }

    const testClient = createClient(targetUrl, targetKey);
    const { error } = await testClient.from('presentations').select('id').limit(1);

    if (error) {
      if (error.code === '42P01') {
        return { 
          success: false, 
          message: 'Připojení k Supabase proběhlo, ale tabulka "presentations" neexistuje. Spusťte SQL schéma v Supabase SQL Editoru!' 
        };
      }
      return { success: false, message: `Chyba Supabase: ${error.message}` };
    }

    return { success: true, message: 'Úspěšně připojeno k databázi Supabase!' };
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    return { success: false, message: `Chyba připojení: ${errMsg}` };
  }
}
