/**
 * Knihovna pro automatické inteligentní vyhledávání fotografií z otevřeného webu:
 * 1. Wikimedia Commons (garantované náhledy škálované na 600px na globálním CDN)
 * 2. Openverse API (700+ miliónů obrázků z celého webu: Flickr, Wikimedia atd.)
 * 3. Wikipedia PageImages (náhledy článků na 600px)
 * 
 * Zahrnuje:
 * - Striktní filtr úředních věstníků, PDF scanů, heraldiky a dokumentů
 * - Čištění českých obecných slov a extrakci anglických produktových názvů
 * - Zákaz hledání čistě českých slovních spojení v mezinárodních foto-databázích
 */

// Banned keywords to prevent government gazettes, scanned PDFs, treaties, court documents
function isBannedImage(title: string, url: string): boolean {
  const combined = `${title} ${url}`.toLowerCase();

  // Any PDF file or PDF page thumbnail (e.g. .pdf, .pdf.jpg)
  if (combined.includes('.pdf')) return true;

  // Vector graphics and animations (we want real photographs)
  if (combined.includes('.svg') || combined.includes('.webm') || combined.includes('.ogv') || combined.includes('.gif')) {
    return true;
  }

  // Official gazettes, government journals, EU official journals
  if (/\b(oj|eur-lex|vestnik|vestn|oznameni|oznamenia|gazette|parliament|parlament|uradny|uredni|úradný|úřední)\b/i.test(combined)) {
    return true;
  }
  if (/oj[_\s-][cl]\b/i.test(combined)) return true;

  // Legal acts, documents, treaties, decrees, archives
  if (/\b(treaty|decree|zakon|act|statute|constitution|ustava|dokument|document|scanner|scanned|archive|smlouva)\b/i.test(combined)) {
    return true;
  }

  // Heraldry, coat of arms, flags, emblems, stamps, coins, banknotes
  if (/\b(coat_of_arms|heraldic|emblem|znak|herb|stamp|postage|coin|currency|banknote)\b/i.test(combined)) {
    return true;
  }

  // Text diagrams, ambigrams, manuscripts, sheet music, tables
  if (/\b(ambigram|manuscript|sheet_music|chart|diagram|table)\b/i.test(combined)) {
    return true;
  }

  // Specific state/government entities often appearing in legal PDF scans
  if (combined.includes('slovenskej') || combined.includes('slovenska_republika') || combined.includes('ceska_republika') || combined.includes('ministerstvo')) {
    return true;
  }

  // Page thumbnails from multi-page documents
  if (/page\d+-/i.test(combined)) return true;

  // Ghost towns or geographic settlements when searching brand names like "Nothing"
  if (combined.includes('ghost town') || combined.includes(', arizona')) {
    return true;
  }

  return false;
}

const CZECH_STOPWORDS = /\b(historie|značka|značky|značek|známka|známky|vznik|vývoj|vliv|přehled|představení|firma|firmy|společnost|společnosti|úvod|do|v|na|a|o|proti|šedi|nová|nové|nový|éra|jak|roce|letech|filozofie|designu|design|průhledný|průhledného|transparentní|příběh|budoucnost|revoluce|cesta|cesty|svět|světa|význam|dopad|technologie|technologií|kroky|krok|úspěch|analýza|pohled|od|k|ke|se|si|co|proč|kde|kdy|za|ze|pod|nad|před|po|mezi|jako|tak|že|aby|který|která|které)\b/gi;

function cleanString(str?: string): string {
  if (!str) return '';
  return str
    .replace(CZECH_STOPWORDS, ' ')
    .replace(/[^\w\s\d-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function generateCandidateQueries(
  primaryQuery?: string,
  slideTitle?: string,
  topic?: string
): string[] {
  const queries: string[] = [];

  // 1. Zadaný dotaz od Gemini (musí být konkrétní anglické podstatné jméno/produkt)
  if (primaryQuery && primaryQuery.trim()) {
    const raw = primaryQuery.trim();
    // Pokud obsahuje interpunkci, zkusíme první část
    const firstPart = raw.split(/[:–\-;,]/)[0].trim();
    if (firstPart && firstPart.length >= 3) {
      queries.push(firstPart);
    }
    queries.push(raw);

    const cleanedPrimary = cleanString(raw);
    if (cleanedPrimary && cleanedPrimary.length >= 3) {
      queries.push(cleanedPrimary);
    }
  }

  // 2. Extrakce entit a značek z tématu a nadpisu slidu
  const cleanTop = cleanString(topic);
  const cleanTit = cleanString(slideTitle?.split(/[:–\-]/)[0]);

  if (cleanTop && cleanTit && cleanTop.toLowerCase() !== cleanTit.toLowerCase()) {
    queries.push(`${cleanTop} ${cleanTit}`);
  }
  if (cleanTit && cleanTit.length >= 3) {
    queries.push(cleanTit);
  }
  if (cleanTop && cleanTop.length >= 3) {
    queries.push(cleanTop);
  }

  // Filtrujeme dotazy:
  // - Musí mít alespoň 3 znaky
  // - NESMÍ obsahovat českou diakritiku (Commons a Openverse potřebují mezinárodní/anglické pojmy)
  return Array.from(
    new Set(
      queries
        .map((q) => q.trim())
        .filter((q) => q.length >= 3 && !/[áčďéěíňóřšťúůýž]/i.test(q))
    )
  );
}

// 1. Wikimedia Commons (přímé vyhledávání v multimédiích s náhledem 600px na globálním CDN)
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
          const pageTitle = page.title || '';
          const info = page.imageinfo?.[0];
          const thumbUrl = info?.thumburl || info?.url;

          if (thumbUrl && (info?.thumbwidth >= 250 || info?.width >= 250)) {
            if (!isBannedImage(pageTitle, thumbUrl)) {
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

// 2. Openverse Search (Flickr, Wikimedia, open web)
async function searchOpenverse(query: string): Promise<string | null> {
  try {
    const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=6`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'FckPowerPoint/1.0 (presentation-generator)' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.results && data.results.length > 0) {
        for (const item of data.results) {
          const imgUrl = item.url;
          const title = item.title || '';
          if (imgUrl && !isBannedImage(title, imgUrl)) {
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
            if (!isBannedImage(page.title || '', thumb.source)) {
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
