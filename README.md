# SlideCraft — Moderní HTML & CSS Prezentační Systém

> PowerPoint Killer postavený na **Next.js**, **Tailwind CSS**, **Gemini API (gemini-3.8-flash)** a **Supabase**.

Navrženo pro studenty a profesionály, kteří chtějí vytvářet špičkové prezentace za zlomek času a promítat je přímo ve webovém prohlížeči.

---

## 🚀 Hlavní Funkce

- **Krásné HTML & CSS šablony**: Prezentace nevypadají jako nudné slidery z roku 2010. Nabízí moderní typografii, vizuální karty, statistiky s velkými čísly, porovnávací tabulky a časové osy.
- **PowerPoint Ovládání**:
  - `Šipka vpravo` / `Mezerník` / `Enter` $\rightarrow$ Další slide
  - `Šipka vlevo` / `Backspace` $\rightarrow$ Předchozí slide
  - `ESC` $\rightarrow$ Návrat na domovskou obrazovku
  - `F` $\rightarrow$ Přepnutí do Fullscreen (celá obrazovka)
  - `O` $\rightarrow$ Přehled všech miniatur (rychlý skok na libovolný slide)
  - `S` $\rightarrow$ Zobrazení řečnických poznámek (Speaker notes)
- **2 režimy tvorby**:
  - **FSD (Full Self-Driving)**: Zadáte jen téma a volitelný kontext $\rightarrow$ Gemini vygeneruje kompletní strukturu, texty i rozvržení.
  - **Autopilot**: Zadáte téma, počet slidů, přesné poznámky pro každý slide a můžete nahrát vlastní obrázky.
- **Cloudová synchronizace (Supabase)**: Prezentace jsou uloženy v cloudu, takže jsou přístupné z jakéhokoliv zařízení (mobil, školní notebook, domácí PC). Pokud Supabase není nastaveno, aplikace automaticky a spolehlivě funguje v lokálním režimu (IndexedDB).
- **Offline Standalone Export**: Možnost stáhnout libovolnou prezentaci jako jeden samostatný `.html` soubor, který funguje offline kdekoliv bez nutnosti instalace softwaru.
- **Plovoucí HUD panel**: Plynulý ovládací panel, který se při nečinnosti myši automaticky skryje.

---

## 🛠️ Spuštění lokálně

### 1. Instalace závislostí
```bash
pnpm install
# nebo: npm install
```

### 2. Konfigurace prostředí (volitelné)
Zkopírujte `.env.example` do `.env.local`:
```bash
cp .env.example .env.local
```
Vložte svůj klíč:
- `GEMINI_API_KEY`: Získáte zdarma na [Google AI Studio](https://aistudio.google.com/app/apikey).
- (Volitelně) `NEXT_PUBLIC_SUPABASE_URL` a `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Získáte na [Supabase](https://supabase.com).

*Poznámka: Klíče lze zadat i přímo ve webovém rozhraní v modálním okně "Nastavení".*

### 3. Spuštění vývojového serveru
```bash
pnpm dev
# nebo: npm run dev
```
Aplikace běží na `http://localhost:3000`.

---

## 🗄️ Nastavení Supabase (Cloud Sync)

1. Vytvořte bezplatný projekt na [supabase.com](https://supabase.com).
2. Otevřete v Supabase **SQL Editor**.
3. Zkopírujte a spusťte obsah souboru `supabase/schema.sql`.
4. V nastavení projektu (Project Settings $\rightarrow$ API) zkopírujte URL a `anon` klíč a vložte je do `.env.local` nebo do okna Nastavení v aplikaci.

---

## 🌐 Nasazení na Vercel

1. Nahrajte repozitář na GitHub:
   ```bash
   git add .
   git commit -m "Initial SlideCraft release"
   git push origin main
   ```
2. Přihlaste se na [Vercel](https://vercel.com) a importujte repozitář `PrezentacniSystem`.
3. V nastavení **Environment Variables** přidejte:
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL` (volitelně)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (volitelně)
4. Klikněte na **Deploy**!
