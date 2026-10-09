# FckPowerPoint — Moderní HTML & CSS Prezentační Systém

Sere vás PowerPoint a podobný dogsh*t aplikace? Mě taky, proto jsem vytvořil FckPowerPoint, jednouduchý nástroj zneužívající Gemini API, napiš téma prezentace, počkej chvilku a koukni na ten masterpiece (občas teda posere obrázky ale dají se upravit, stačí prohodit linky)
> PowerPoint Killer 3000 je postavený na **Next.js**, **Tailwind CSS**, **Gemini API** a **Supabase**.

Navrženo pro studenty a profesionály, které už nebaví MicroSlop aplikace (placený btw).

---

## 🚀 Hlavní Fíčurky

- **Krásné HTML & CSS šablony s Morph animacemi**
- **PowerPoint (inspirované, mrk mrk) Ovládání**:
  - `Šipka vpravo` / `Mezerník` / `Enter` $\rightarrow$ Další slide s plynulou animací
  - `Šipka vlevo` / `Backspace` $\rightarrow$ Předchozí slide
  - `ESC` $\rightarrow$ Návrat na domovskou obrazovku
  - `F` $\rightarrow$ Přepnutí do Fullscreen (celá obrazovka)
  - `O` $\rightarrow$ Přehled všech miniatur (rychlý skok na libovolný slide)
  - `S` $\rightarrow$ Zobrazení řečnických poznámek (Speaker notes)
- **2 režimy tvorby**:
  - **FSD (Full Self-(D)Prezentace)**: Jseš línej? Super, tohle je mód kde stačí napsat téma a vybrat délku prezentace a množství textu. A než řekneš borůvkový koláč tak máš prezentaci!
  - **Autopilot**: Nejseš tolik línej? Nevěřim, ale pokud je to pravda tak tady si můžeš popsat co by jsi na snímku chtěl a dokonce i nahrát custom obrázky.
- **Odolnost a chytrý Fallback**: Automatický zásobník záložních modelů (`gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-3.8-flash`, `gemini-1.5-flash`) s automatickým opakováním při přetížení serverů.
- **Cloudová synchronizace (Supabase)**: Jseš dement a nedokážeš prezentaci stáhnout a poslat? Nebo jsi na to prostě zapomněl? I gotchu bro, automatická synchronizace. Another day, another victory for the OGs.

Kde to teda najdeš tento Gem??? Najdeš to na https://bobovoprezentace.vercel.app

Nemůži si pomoct ale musím tady zdůraznit že "I use Arch BTW"
