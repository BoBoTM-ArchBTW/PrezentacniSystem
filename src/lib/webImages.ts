/**
 * Knihovna pro automatické inteligentní vyhledávání fotografií z otevřeného webu:
 * 1. Openverse API (700+ miliónů obrázků z celého webu: Flickr, Wikimedia, WordPress atd.)
 * 2. Wikimedia Commons (vyhledávání fotografií se škálováním na 600px)
 * 3. Wikipedia PageImages (náhledy článků na 600px)
 * 
 * Podporuje automatické čištění dotazů, odstraňování českých obecných slov,
 * extrakci klíčových slov před dvojtečkou a multi-variantní fallback.
 * Limit velikosti nastaven na 600px (akceptuje rozlišení od 250px výše).
 */

function generateCandidateQueries(
  primaryQuery?: string,
  slideTitle?: string,
  topic?: string
): string[] {
  const queries: string[] = [];

  // 1. Zadaný dotaz od Gemini (pokud existuje)
  if (primaryQuery && primaryQuery.trim()) {
    queries.push(primaryQuery.trim());
    // Pokud obsahuje interpunkci nebo je příliš dlouhý, zkusit první část
    const firstPart = primaryQuery.split(/[:–\-;,]/)[0].trim();
    if (firstPart && firstPart !== primaryQuery.trim()) {
      queries.push(firstPart);
    }
  }

  // 2. Vyčištění českých obecných slov z názvů a témat
  const cleanCzechWords = (str: string) =>
    str
      .replace(
        /\b(historie|vznik|vývoj|vliv|přehled|představení|firma|firmy|společnost|společnosti|úvod|do|v|na|a|o|proti|šedi|nová|éra|jak|roce|letech)\b/gi,
        ' '
      )
      .replace(/\s+/g, ' ')
      .trim();

  let cleanTitle = '';
  if (slideTitle) {
    // Vezmeme část před dvojtečkou nebo pomlčkou (např. "Ear (1)" z "Ear (1): Průhledný manifest...")
    const beforeColon = slideTitle.split(/[:–\-]/)[0].trim();
    cleanTitle = beforeColon || slideTitle.trim();
  }

  const cleanTopic = topic ? cleanCzechWords(topic) : '';

  if (cleanTitle && cleanTopic) {
    queries.push(`${cleanTopic} ${cleanTitle}`.trim());
    queries.push(`${cleanTitle} ${cleanTopic}`.trim());
    // Verze bez závorek, např. "Nothing Ear 1"
    const noParens = `${cleanTopic} ${cleanTitle}`
      .replace(/[()]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (noParens) queries.push(noParens);
  }

  if (cleanTitle) {
    queries.push(cleanTitle);
    const titleNoParens = cleanTitle.replace(/[()]/g, '').trim();
    if (titleNoParens) queries.push(titleNoParens);
  }

  if (cleanTopic) {
    queries.push(cleanTopic);
  }

  // Unikátní dotazy o délce alespoň 2 znaky
  return Array.from(new Set(queries.map((q) => q.trim()).filter((q) => q.length > 1)));
}

// 1. Openverse Search (Flickr, Wikimedia, open web)
async function searchOpenverse(query: string): Promise<string | null> {
  try {
    const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=4`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'FckPowerPoint/1.0 (presentation-generator)' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.results && data.results.length > 0) {
        for (const item of data.results) {
          // Používáme přímou URL z originálního CDN (Flickr, Commons, etc.), ne proxovaný /thumb/
          const imgUrl = item.url;
          if (
            imgUrl &&
            !imgUrl.toLowerCase().endsWith('.svg') &&
            !imgUrl.toLowerCase().endsWith('.pdf')
          ) {
            return imgUrl;
          }
        }
      }
    }
  } catch (err) {
    // Tichý fallback
  }
  return null;
}

// 2. Wikimedia Commons (přímé vyhledávání v multimédiích s náhledem 600px)
async function searchWikimediaCommons(query: string): Promise<string | null> {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      query
    )}&gsrnamespace=6&prop=imageinfo&iiprop=url&iiurlwidth=600&format=json&origin=*`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'FckPowerPoint/1.0 (presentation-generator)' },
    });
    if (res.ok) {
      const data = await res.json();
      const pages = data?.query?.pages;
      if (pages) {
        for (const page of Object.values(pages) as any[]) {
          const info = page.imageinfo?.[0];
          const thumbUrl = info?.thumburl || info?.url;
          if (thumbUrl && (info?.thumbwidth >= 250 || info?.width >= 250)) {
            const lower = thumbUrl.toLowerCase();
            if (
              !lower.endsWith('.svg.png') &&
              !lower.endsWith('.webm') &&
              !lower.endsWith('.ogv') &&
              !lower.endsWith('.pdf')
            ) {
              return thumbUrl;
            }
          }
        }
      }
    }
  } catch (err) {
    // Tichý fallback
  }
  return null;
}

// 3. Wikipedia PageImages (články a lead images škálované na 600px)
async function searchWikipedia(query: string): Promise<string | null> {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      query
    )}&prop=pageimages&pithumbsize=600&format=json&origin=*`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'FckPowerPoint/1.0 (presentation-generator)' },
    });
    if (res.ok) {
      const data = await res.json();
      const pages = data?.query?.pages;
      if (pages) {
        const sortedPages = Object.values(pages).sort((a: any, b: any) => (a.index || 99) - (b.index || 99));
        for (const page of sortedPages as any[]) {
          const thumb = page.thumbnail;
          if (thumb?.source && thumb.width >= 250) {
            if (!thumb.source.toLowerCase().includes('.svg')) {
              return thumb.source;
            }
          }
        }
      }
    }
  } catch (err) {
    // Tichý fallback
  }
  return null;
}

export async function fetchHighResWebImage(
  primaryQuery?: string,
  slideTitle?: string,
  topic?: string
): Promise<string | null> {
  const candidates = generateCandidateQueries(primaryQuery, slideTitle, topic);
  if (candidates.length === 0) return null;

  for (const q of candidates) {
    // 1. Zkusíme Wikimedia Commons přímo (garantované náhledy 600px na globálním CDN)
    const commonsImg = await searchWikimediaCommons(q);
    if (commonsImg) return commonsImg;

    // 2. Zkusíme Openverse (přímé CDN fotky z Flickru, Wikimedia a otevřeného webu)
    const openverseImg = await searchOpenverse(q);
    if (openverseImg) return openverseImg;

    // 3. Zkusíme Wikipedii (články a lead images 600px)
    const wikiImg = await searchWikipedia(q);
    if (wikiImg) return wikiImg;
  }

  return null;
}
