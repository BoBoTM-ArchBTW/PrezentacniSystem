# FckPowerPoint — Moderní HTML & CSS Prezentační Systém

> PowerPoint Killer postavený na **Next.js**, **Tailwind CSS**, **Gemini API** a **Supabase**.

Navrženo pro studenty a profesionály, které už nebaví nudné, přeplácané a zastaralé prezentace z roku 2010.

---

## 🚀 Hlavní Funkce

- **Krásné HTML & CSS šablony s Morph animacemi**: Prezentace nevypadají jako statické slidery. Nabízí moderní typografii, vizuální karty, statistiky s velkými čísly, porovnávací tabulky a časové osy s plynulými fluidními přechody (PowerPoint Morph efekt).
- **PowerPoint Ovládání**:
  - `Šipka vpravo` / `Mezerník` / `Enter` $\rightarrow$ Další slide s plynulou animací
  - `Šipka vlevo` / `Backspace` $\rightarrow$ Předchozí slide
  - `ESC` $\rightarrow$ Návrat na domovskou obrazovku
  - `F` $\rightarrow$ Přepnutí do Fullscreen (celá obrazovka)
  - `O` $\rightarrow$ Přehled všech miniatur (rychlý skok na libovolný slide)
  - `S` $\rightarrow$ Zobrazení řečnických poznámek (Speaker notes)
- **2 režimy tvorby**:
  - **FSD (Full Self-Driving)**: Zadáte téma a volitelný kontext $\rightarrow$ Gemini vygeneruje hlubokou strukturu plnou reálných faktů, argumentů a souvislostí.
  - **Autopilot**: Zadáte téma, počet slidů, přesné poznámky pro každý slide a můžete nahrát vlastní obrázky ke každému slidu.
- **Odolnost a chytrý Fallback**: Automatický řetězec záložních modelů (`gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-3.8-flash`, `gemini-1.5-flash`) s automatickým opakováním při přetížení serverů.
- **Cloudová synchronizace (Supabase)**: Prezentace jsou uloženy v cloudu a synchronizovány napříč zařízeními (mobil, školní notebook, domácí PC). Pokud Supabase není nastaveno, aplikace automaticky funguje v lokálním režimu (IndexedDB).
- **Offline Standalone Export**: Možnost stáhnout libovolnou prezentaci jako jeden samostatný `.html` soubor s vloženými styly, který otevřete offline kdekoliv bez softwaru.

---

## 🛠️ Spuštění lokálně

### 1. Instalace závislostí
```bash
pnpm install
```

### 2. Spuštění vývojového serveru
```bash
pnpm dev
```
Aplikace běží na `http://localhost:3000`.

API klíč Gemini i připojení k Supabase můžete zadat přímo ve webovém rozhraní v okně Nastavení (ozubené kolo).

---

## 🌐 Nasazení na Vercel

1. Nahrajte repozitář na GitHub:
   ```bash
   git add .
   git commit -m "feat: FckPowerPoint release"
   git push origin main
   ```
2. Přihlaste se na [Vercel](https://vercel.com) a importujte repozitář.
3. V **Environment Variables** můžete volitelně nastavit `GEMINI_API_KEY` a Supabase klíče.
