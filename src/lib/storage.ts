import { get, set, del, keys } from 'idb-keyval';
import { Presentation } from '@/types/presentation';
import { getSupabaseClient } from './supabase';

const GEMINI_API_KEY_STORAGE = 'prezentace_gemini_api_key';
const IDB_PREFIX = 'presentation:';

// Helper pro klientský API klíč Gemini
export function getClientApiKey(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(GEMINI_API_KEY_STORAGE);
}

export function saveClientApiKey(key: string): void {
  if (typeof window === 'undefined') return;
  if (!key.trim()) {
    localStorage.removeItem(GEMINI_API_KEY_STORAGE);
  } else {
    localStorage.setItem(GEMINI_API_KEY_STORAGE, key.trim());
  }
}

// Získání všech prezentací (ze Supabase nebo lokálně)
export async function getPresentations(): Promise<Presentation[]> {
  const supabase = getSupabaseClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('presentations')
        .select('*')
        .order('updated_at', { ascending: false });

      if (!error && data) {
        const cloudList: Presentation[] = data.map((item) => ({
          id: item.id,
          title: item.title,
          topic: item.topic,
          mode: item.mode,
          theme: item.theme,
          slides: item.slides,
          createdAt: new Date(item.created_at).getTime(),
          updatedAt: new Date(item.updated_at).getTime(),
        }));

        // Uložit do lokální cache
        for (const pres of cloudList) {
          await set(`${IDB_PREFIX}${pres.id}`, pres);
        }

        return cloudList;
      }
      console.warn('Supabase query failed, falling back to IndexedDB:', error);
    } catch (e) {
      console.warn('Supabase fetch error, fallback to IndexedDB:', e);
    }
  }

  // Lokální fallback přes IndexedDB
  try {
    const allKeys = await keys();
    const presKeys = allKeys.filter((k) => typeof k === 'string' && k.startsWith(IDB_PREFIX));
    const items: Presentation[] = [];
    for (const key of presKeys) {
      const item = await get<Presentation>(key);
      if (item && item.id) {
        items.push(item);
      }
    }
    return items.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (error) {
    console.error('IndexedDB load error:', error);
    return [];
  }
}

// Získání jedné prezentace podle ID
export async function getPresentation(id: string): Promise<Presentation | null> {
  const supabase = getSupabaseClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('presentations')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && data) {
        const pres: Presentation = {
          id: data.id,
          title: data.title,
          topic: data.topic,
          mode: data.mode,
          theme: data.theme,
          slides: data.slides,
          createdAt: new Date(data.created_at).getTime(),
          updatedAt: new Date(data.updated_at).getTime(),
        };
        await set(`${IDB_PREFIX}${pres.id}`, pres);
        return pres;
      }
    } catch (e) {
      console.warn('Supabase single fetch failed, fallback to local:', e);
    }
  }

  // Lokální fallback
  try {
    const local = await get<Presentation>(`${IDB_PREFIX}${id}`);
    return local || null;
  } catch {
    return null;
  }
}

// Uložení prezentace
export async function savePresentation(presentation: Presentation): Promise<void> {
  const updated: Presentation = {
    ...presentation,
    updatedAt: Date.now(),
  };

  // Vždy uložit lokálně do IndexedDB pro okamžitou odezvu a offline funkčnost
  try {
    await set(`${IDB_PREFIX}${updated.id}`, updated);
  } catch (e) {
    console.error('Failed to save to IndexedDB:', e);
  }

  // Uložit do Supabase, pokud je k dispozici
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { error } = await supabase.from('presentations').upsert({
        id: updated.id,
        title: updated.title,
        topic: updated.topic,
        mode: updated.mode,
        theme: updated.theme,
        slides: updated.slides,
        created_at: new Date(updated.createdAt).toISOString(),
        updated_at: new Date(updated.updatedAt).toISOString(),
      });

      if (error) {
        console.error('Supabase upsert error:', error);
      }
    } catch (e) {
      console.error('Supabase upsert failed:', e);
    }
  }
}

// Smazání prezentace
export async function deletePresentation(id: string): Promise<void> {
  try {
    await del(`${IDB_PREFIX}${id}`);
  } catch (e) {
    console.error('Failed to delete from IndexedDB:', e);
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      await supabase.from('presentations').delete().eq('id', id);
    } catch (e) {
      console.error('Supabase delete error:', e);
    }
  }
}

// Duplikace prezentace
export async function duplicatePresentation(id: string): Promise<Presentation | null> {
  const source = await getPresentation(id);
  if (!source) return null;

  const newId = `pres_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const duplicated: Presentation = {
    ...source,
    id: newId,
    title: `${source.title} (Kopie)`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    slides: source.slides.map((s, idx) => ({
      ...s,
      id: `slide_${Date.now()}_${idx}`,
    })),
  };

  await savePresentation(duplicated);
  return duplicated;
}

// Export a import JSON
export function exportToJson(presentation: Presentation): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(presentation, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `${presentation.title.toLowerCase().replace(/[^a-z0-9]/gi, '_')}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export async function importFromJson(file: File): Promise<Presentation> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content) as Presentation;
        if (!parsed.title || !Array.isArray(parsed.slides)) {
          throw new Error('Neplatný formát souboru prezentace');
        }
        const newPres: Presentation = {
          ...parsed,
          id: `pres_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        await savePresentation(newPres);
        resolve(newPres);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Chyba při čtení souboru'));
    reader.readAsText(file);
  });
}
