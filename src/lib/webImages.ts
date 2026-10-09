/**
 * Pomocná knihovna pro automatické vyhledávání kvalitních fotografií z webu (Wikipedia / Wikimedia Commons)
 * Zajišťuje minimální rozlišení (1200px šířka), aby prezentace nevypadala rozmazaně.
 */

export async function fetchHighResWebImage(query: string): Promise<string | null> {
  if (!query || !query.trim()) return null;

  const cleanQuery = query.trim();

  try {
    // 1. Zkusíme Wikipedia PageImages s minimální šířkou 1200px
    const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      cleanQuery
    )}&prop=pageimages&pithumbsize=1200&format=json&origin=*`;

    const res = await fetch(wikiUrl, {
      headers: { 'User-Agent': 'FckPowerPoint/1.0 (presentation-generator)' },
      next: { revalidate: 86400 },
    });

    if (res.ok) {
      const data = await res.json();
      const pages = data?.query?.pages;
      if (pages) {
        // Seřadit stránky podle relevance (index)
        const sortedPages = Object.values(pages).sort((a: any, b: any) => (a.index || 99) - (b.index || 99));

        // 1. Nejprve hledáme skutečné fotografie (ne SVG loga/ikony)
        for (const page of sortedPages as any[]) {
          const thumb = page.thumbnail;
          if (thumb?.source && thumb.width >= 400) {
            const isSvg = thumb.source.toLowerCase().includes('.svg');
            if (!isSvg) {
              return thumb.source;
            }
          }
        }

        // 2. Pokud není žádná fotka, zkusíme jakýkoliv dostatečně velký náhled
        for (const page of sortedPages as any[]) {
          const thumb = page.thumbnail;
          if (thumb?.source && thumb.width >= 400) {
            return thumb.source;
          }
        }
      }
    }
  } catch (err) {
    console.warn(`[webImages] Wikipedia fetch failed for query "${cleanQuery}":`, err);
  }

  try {
    // 2. Fallback: Wikimedia Commons přímé vyhledávání v souborech
    const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      cleanQuery
    )}&gsrnamespace=6&prop=imageinfo&iiprop=url&iiurlwidth=1200&format=json&origin=*`;

    const res = await fetch(commonsUrl, {
      headers: { 'User-Agent': 'FckPowerPoint/1.0 (presentation-generator)' },
    });

    if (res.ok) {
      const data = await res.json();
      const pages = data?.query?.pages;
      if (pages) {
        for (const page of Object.values(pages) as any[]) {
          const info = page.imageinfo?.[0];
          const thumbUrl = info?.thumburl || info?.url;
          if (thumbUrl && (info?.thumbwidth >= 400 || info?.width >= 400)) {
            const lower = thumbUrl.toLowerCase();
            if (!lower.endsWith('.webm') && !lower.endsWith('.ogv') && !lower.endsWith('.pdf')) {
              return thumbUrl;
            }
          }
        }
      }
    }
  } catch (err) {
    console.warn(`[webImages] Commons fetch failed for query "${cleanQuery}":`, err);
  }

  return null;
}
