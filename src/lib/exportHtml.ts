import { Presentation, SlideContent, PresentationTheme } from '@/types/presentation';

export function getThemeStyles(theme: PresentationTheme): {
  bg: string;
  text: string;
  accent: string;
  cardBg: string;
  border: string;
  gradientText: string;
} {
  switch (theme) {
    case 'midnight-cyber':
      return {
        bg: '#030712',
        text: '#f3f4f6',
        accent: '#06b6d4',
        cardBg: 'rgba(15, 23, 42, 0.7)',
        border: 'rgba(6, 182, 212, 0.3)',
        gradientText: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 50%, #a855f7 100%)',
      };
    case 'minimal-light':
      return {
        bg: '#f8fafc',
        text: '#0f172a',
        accent: '#f97316',
        cardBg: '#ffffff',
        border: 'rgba(226, 232, 240, 0.9)',
        gradientText: 'linear-gradient(135deg, #ea580c 0%, #d97706 100%)',
      };
    case 'academic-serif':
      return {
        bg: '#0c121e',
        text: '#f8fafc',
        accent: '#fbbf24',
        cardBg: 'rgba(30, 41, 59, 0.6)',
        border: 'rgba(251, 191, 36, 0.25)',
        gradientText: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%)',
      };
    case 'emerald-tech':
      return {
        bg: '#022c22',
        text: '#f0fdf4',
        accent: '#10b981',
        cardBg: 'rgba(6, 78, 59, 0.5)',
        border: 'rgba(16, 185, 129, 0.3)',
        gradientText: 'linear-gradient(135deg, #34d399 0%, #10b981 50%, #059669 100%)',
      };
    case 'modern-dark':
    default:
      return {
        bg: '#09090b',
        text: '#fafafa',
        accent: '#8b5cf6',
        cardBg: 'rgba(24, 24, 27, 0.7)',
        border: 'rgba(139, 92, 246, 0.25)',
        gradientText: 'linear-gradient(135deg, #a78bfa 0%, #8b5cf6 50%, #6366f1 100%)',
      };
  }
}

function fmt(str?: string): string {
  if (!str) return '';
  return str
    .replace(/\*\*([^*]+)\*\*/g, '<strong style="color: #fff; font-weight: 700;">$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em style="font-style: italic;">$1</em>');
}

function renderSlideHtml(slide: SlideContent, themeStyles: ReturnType<typeof getThemeStyles>): string {
  switch (slide.layout) {
    case 'hero':
      return `
        <div class="hero-container">
          <div class="badge">PREZENTACE</div>
          <h1 class="hero-title">${fmt(slide.title)}</h1>
          ${slide.subtitle ? `<p class="hero-subtitle">${fmt(slide.subtitle)}</p>` : ''}
          <div class="hero-footer">
            <span class="hint-key">Použijte šipky ◀ / ▶ pro navigaci</span>
          </div>
        </div>
      `;

    case 'split-image':
      return `
        <div class="split-container">
          <div class="split-left">
            <h2 class="slide-title">${fmt(slide.title)}</h2>
            ${slide.subtitle ? `<p class="slide-subtitle">${fmt(slide.subtitle)}</p>` : ''}
            <ul class="bullet-list">
              ${(slide.bullets || []).map((b) => `<li><span class="bullet-dot"></span><span>${fmt(b)}</span></li>`).join('')}
            </ul>
          </div>
          <div class="split-right">
            ${
              slide.imageUrl
                ? `<div class="image-wrapper"><img src="${slide.imageUrl}" alt="${slide.title}" />${
                    slide.imageCaption ? `<p class="caption">${slide.imageCaption}</p>` : ''
                  }</div>`
                : `<div class="placeholder-card"><div class="placeholder-icon">✦</div><p>${slide.imageCaption || 'Vizuální koncept'}</p></div>`
            }
          </div>
        </div>
      `;

    case 'cards-grid':
      return `
        <div class="grid-container">
          <div class="header-group">
            <h2 class="slide-title">${slide.title}</h2>
            ${slide.subtitle ? `<p class="slide-subtitle">${slide.subtitle}</p>` : ''}
          </div>
          <div class="cards-grid">
            ${(slide.cards || [])
              .map(
                (card, i) => `
              <div class="feature-card">
                <div class="card-num">0${i + 1}</div>
                <h3 class="card-title">${fmt(card.title)}</h3>
                <p class="card-text">${fmt(card.text)}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;

    case 'big-stat':
      return `
        <div class="stat-container">
          <h2 class="slide-title">${fmt(slide.title)}</h2>
          <div class="stat-box">
            <div class="stat-value">${fmt(slide.stat?.value || '100%')}</div>
            <div class="stat-label">${fmt(slide.stat?.label || '')}</div>
            ${slide.stat?.detail ? `<div class="stat-detail">${fmt(slide.stat.detail)}</div>` : ''}
          </div>
        </div>
      `;

    case 'comparison':
      return `
        <div class="comparison-container">
          <h2 class="slide-title">${fmt(slide.title)}</h2>
          <div class="comparison-grid">
            <div class="comparison-column left">
              <h3 class="comp-col-title">${fmt(slide.comparison?.leftTitle || 'Možnost A')}</h3>
              <ul class="comp-list">
                ${(slide.comparison?.leftItems || []).map((item) => `<li>${fmt(item)}</li>`).join('')}
              </ul>
            </div>
            <div class="comparison-column right">
              <h3 class="comp-col-title accent">${fmt(slide.comparison?.rightTitle || 'Možnost B')}</h3>
              <ul class="comp-list">
                ${(slide.comparison?.rightItems || []).map((item) => `<li>${fmt(item)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      `;

    case 'timeline':
      return `
        <div class="timeline-container">
          <h2 class="slide-title">${fmt(slide.title)}</h2>
          ${slide.subtitle ? `<p class="slide-subtitle">${fmt(slide.subtitle)}</p>` : ''}
          <div class="timeline-steps">
            ${(slide.timeline || [])
              .map(
                (step) => `
              <div class="timeline-item">
                <div class="step-badge">${fmt(step.step)}</div>
                <h3 class="step-title">${fmt(step.title)}</h3>
                <p class="step-desc">${fmt(step.description)}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;

    case 'quote':
      return `
        <div class="quote-container">
          <div class="quote-mark">“</div>
          <blockquote class="quote-text">${fmt(slide.quote?.text || slide.title)}</blockquote>
          ${slide.quote?.author ? `<div class="quote-author">— ${fmt(slide.quote.author)}</div>` : ''}
        </div>
      `;

    case 'conclusion':
      return `
        <div class="conclusion-container">
          <div class="badge">ZÁVĚR</div>
          <h2 class="hero-title">${fmt(slide.title)}</h2>
          ${slide.subtitle ? `<p class="hero-subtitle">${fmt(slide.subtitle)}</p>` : ''}
          <ul class="bullet-list center">
            ${(slide.bullets || []).map((b) => `<li><span class="bullet-dot"></span><span>${fmt(b)}</span></li>`).join('')}
          </ul>
          <div class="q-and-a">Děkuji za pozornost! Otázky & Odpovědi</div>
        </div>
      `;

    case 'bullet-list':
    default:
      return `
        <div class="bullet-container">
          <h2 class="slide-title">${fmt(slide.title)}</h2>
          ${slide.subtitle ? `<p class="slide-subtitle">${fmt(slide.subtitle)}</p>` : ''}
          <ul class="bullet-list-large">
            ${(slide.bullets || []).map((b) => `<li><div class="bullet-icon">✦</div><span>${fmt(b)}</span></li>`).join('')}
          </ul>
        </div>
      `;
  }
}

export function generateStandaloneHtml(presentation: Presentation): string {
  const t = getThemeStyles(presentation.theme);
  const slidesHtml = presentation.slides
    .map(
      (slide, index) => `
      <section class="slide ${index === 0 ? 'active' : ''}" data-index="${index}" id="slide-${index}">
        ${renderSlideHtml(slide, t)}
        <div class="slide-notes-hidden" id="notes-${index}">${escapeHtml(slide.speakerNotes || 'Žádné poznámky.')}</div>
      </section>
    `
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="cs">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(presentation.title)} • FckPowerPoint</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,800;1,400&display=swap" rel="stylesheet">
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      background-color: ${t.bg};
      color: ${t.text};
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      overflow: hidden;
      width: 100vw;
      height: 100vh;
      user-select: none;
    }

    /* Container */
    #presentation-viewport {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at 50% 20%, rgba(255,255,255,0.03) 0%, transparent 60%);
    }

    /* PowerPoint Morph-style Slides */
    .slide {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4rem 6rem;
      opacity: 0;
      pointer-events: none;
      transform: scale(0.95) translateY(24px);
      filter: blur(8px);
      transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), filter 0.5s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .slide.active {
      opacity: 1;
      pointer-events: auto;
      transform: scale(1) translateY(0);
      filter: blur(0);
    }

    /* Typography */
    .hero-title {
      font-size: 3.8rem;
      font-weight: 800;
      line-height: 1.15;
      text-align: center;
      background: ${t.gradientText};
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 1.5rem;
      max-width: 1100px;
    }
    .hero-subtitle {
      font-size: 1.6rem;
      color: rgba(255,255,255,0.7);
      text-align: center;
      max-width: 800px;
      line-height: 1.5;
      margin-bottom: 2rem;
    }
    .slide-title {
      font-size: 2.8rem;
      font-weight: 800;
      margin-bottom: 0.8rem;
      background: ${t.gradientText};
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .slide-subtitle {
      font-size: 1.25rem;
      color: rgba(255,255,255,0.65);
      margin-bottom: 2rem;
    }

    /* Layout Elements */
    .badge {
      display: inline-block;
      padding: 0.35rem 1rem;
      border-radius: 9999px;
      font-size: 0.85rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      background: ${t.border};
      color: ${t.accent};
      margin-bottom: 1.5rem;
    }
    .hero-container, .conclusion-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    .hint-key {
      font-size: 0.95rem;
      color: rgba(255,255,255,0.4);
      padding: 0.5rem 1rem;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.1);
    }

    /* Split Image */
    .split-container {
      display: grid;
      grid-template-columns: 1.1fr 0.9fr;
      gap: 4rem;
      width: 100%;
      max-width: 1300px;
      align-items: center;
    }
    .image-wrapper img {
      width: 100%;
      max-height: 520px;
      object-fit: cover;
      border-radius: 1.5rem;
      border: 1px solid ${t.border};
      box-shadow: 0 20px 50px rgba(0,0,0,0.5);
    }
    .caption {
      margin-top: 0.75rem;
      font-size: 0.9rem;
      color: rgba(255,255,255,0.5);
      text-align: center;
    }
    .placeholder-card {
      width: 100%;
      height: 400px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: ${t.cardBg};
      border: 2px dashed ${t.border};
      border-radius: 1.5rem;
      color: ${t.accent};
    }
    .placeholder-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    /* Cards Grid */
    .grid-container {
      width: 100%;
      max-width: 1300px;
    }
    .cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.75rem;
    }
    .feature-card {
      background: ${t.cardBg};
      border: 1px solid ${t.border};
      border-radius: 1.25rem;
      padding: 2rem;
      backdrop-filter: blur(12px);
      transition: transform 0.3s ease, border-color 0.3s ease;
    }
    .feature-card:hover {
      transform: translateY(-5px);
      border-color: ${t.accent};
    }
    .card-num {
      font-size: 0.9rem;
      font-weight: 800;
      color: ${t.accent};
      margin-bottom: 1rem;
    }
    .card-title {
      font-size: 1.35rem;
      font-weight: 700;
      margin-bottom: 0.75rem;
    }
    .card-text {
      font-size: 1.05rem;
      color: rgba(255,255,255,0.7);
      line-height: 1.6;
    }

    /* Big Stat */
    .stat-container {
      text-align: center;
    }
    .stat-box {
      margin-top: 2rem;
      background: ${t.cardBg};
      border: 1px solid ${t.border};
      border-radius: 2rem;
      padding: 4rem 6rem;
      backdrop-filter: blur(16px);
      display: inline-block;
    }
    .stat-value {
      font-size: 6rem;
      font-weight: 900;
      line-height: 1;
      background: ${t.gradientText};
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 1rem;
    }
    .stat-label {
      font-size: 1.75rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
    }
    .stat-detail {
      font-size: 1.1rem;
      color: rgba(255,255,255,0.5);
    }

    /* Comparison */
    .comparison-container {
      width: 100%;
      max-width: 1200px;
    }
    .comparison-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      margin-top: 2rem;
    }
    .comparison-column {
      background: ${t.cardBg};
      border: 1px solid ${t.border};
      border-radius: 1.25rem;
      padding: 2.5rem;
    }
    .comp-col-title {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .comp-col-title.accent {
      color: ${t.accent};
    }
    .comp-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .comp-list li {
      font-size: 1.15rem;
      color: rgba(255,255,255,0.85);
      position: relative;
      padding-left: 1.5rem;
    }
    .comp-list li::before {
      content: "•";
      position: absolute;
      left: 0;
      color: ${t.accent};
      font-size: 1.5rem;
      line-height: 1;
    }

    /* Timeline */
    .timeline-container {
      width: 100%;
      max-width: 1300px;
    }
    .timeline-steps {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 2rem;
      margin-top: 2.5rem;
    }
    .timeline-item {
      background: ${t.cardBg};
      border: 1px solid ${t.border};
      border-radius: 1.25rem;
      padding: 2rem;
      position: relative;
    }
    .step-badge {
      display: inline-block;
      padding: 0.35rem 0.85rem;
      background: ${t.accent};
      color: #000;
      font-weight: 800;
      border-radius: 8px;
      margin-bottom: 1.25rem;
    }
    .step-title {
      font-size: 1.25rem;
      font-weight: 700;
      margin-bottom: 0.75rem;
    }
    .step-desc {
      font-size: 1rem;
      color: rgba(255,255,255,0.7);
      line-height: 1.5;
    }

    /* Quote */
    .quote-container {
      max-width: 950px;
      text-align: center;
      position: relative;
    }
    .quote-mark {
      font-size: 8rem;
      line-height: 0.5;
      color: ${t.accent};
      opacity: 0.3;
      margin-bottom: 1rem;
      font-family: serif;
    }
    .quote-text {
      font-size: 2.4rem;
      font-weight: 600;
      line-height: 1.4;
      margin-bottom: 2rem;
    }
    .quote-author {
      font-size: 1.35rem;
      color: ${t.accent};
      font-weight: 700;
    }

    /* Bullets */
    .bullet-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .bullet-list.center {
      align-items: center;
      max-width: 800px;
      margin: 1.5rem auto;
    }
    .bullet-list li {
      font-size: 1.3rem;
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      color: rgba(255,255,255,0.9);
      line-height: 1.5;
    }
    .bullet-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: ${t.accent};
      margin-top: 0.6rem;
      flex-shrink: 0;
    }
    .bullet-container {
      width: 100%;
      max-width: 1100px;
    }
    .bullet-list-large {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      margin-top: 2rem;
    }
    .bullet-list-large li {
      display: flex;
      align-items: flex-start;
      gap: 1.25rem;
      background: ${t.cardBg};
      border: 1px solid ${t.border};
      padding: 1.5rem 2rem;
      border-radius: 1rem;
      font-size: 1.35rem;
      line-height: 1.5;
    }
    .bullet-icon {
      color: ${t.accent};
      font-size: 1.4rem;
      flex-shrink: 0;
    }
    .q-and-a {
      margin-top: 2.5rem;
      font-size: 1.5rem;
      font-weight: 700;
      color: ${t.accent};
    }

    /* HUD Controls */
    #hud {
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: rgba(15, 23, 42, 0.85);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 9999px;
      padding: 0.6rem 1.25rem;
      box-shadow: 0 10px 30px rgba(0,0,0,0.5);
      z-index: 100;
      transition: opacity 0.3s ease;
    }
    #hud.hidden {
      opacity: 0;
      pointer-events: none;
    }
    .hud-btn {
      background: transparent;
      border: none;
      color: #fff;
      font-size: 1.1rem;
      cursor: pointer;
      padding: 0.4rem 0.8rem;
      border-radius: 9999px;
      transition: background 0.2s ease;
    }
    .hud-btn:hover {
      background: rgba(255,255,255,0.15);
    }
    #slide-indicator {
      font-size: 0.95rem;
      font-weight: 700;
      color: rgba(255,255,255,0.8);
      min-width: 60px;
      text-align: center;
    }

    /* Progress bar */
    #progress-bar {
      position: fixed;
      top: 0;
      left: 0;
      height: 4px;
      background: ${t.accent};
      box-shadow: 0 0 12px ${t.accent};
      transition: width 0.3s ease;
      z-index: 200;
    }

    /* Notes Drawer */
    #notes-drawer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(9, 9, 11, 0.95);
      backdrop-filter: blur(20px);
      border-top: 1px solid ${t.border};
      padding: 2rem 4rem;
      transform: translateY(100%);
      transition: transform 0.3s ease;
      z-index: 150;
      max-height: 40vh;
      overflow-y: auto;
    }
    #notes-drawer.open {
      transform: translateY(0);
    }
    .notes-title {
      font-size: 0.9rem;
      font-weight: 700;
      color: ${t.accent};
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 0.5rem;
    }
    #notes-content {
      font-size: 1.15rem;
      line-height: 1.6;
      color: rgba(255,255,255,0.9);
    }
    .slide-notes-hidden { display: none; }
  </style>
</head>
<body>
  <div id="progress-bar" style="width: 0%;"></div>

  <div id="presentation-viewport">
    ${slidesHtml}
  </div>

  <div id="hud">
    <button class="hud-btn" id="prev-btn" title="Předchozí (◀)">◀</button>
    <span id="slide-indicator">1 / ${presentation.slides.length}</span>
    <button class="hud-btn" id="next-btn" title="Další (▶)">▶</button>
    <button class="hud-btn" id="fs-btn" title="Fullscreen (F)">⛶</button>
    <button class="hud-btn" id="notes-btn" title="Poznámky (S)">💬</button>
  </div>

  <div id="notes-drawer">
    <div class="notes-title">Řečnické poznámky (Klávesa S pro zavření)</div>
    <div id="notes-content"></div>
  </div>

  <script>
    let currentSlide = 0;
    const slides = Array.from(document.querySelectorAll('.slide'));
    const totalSlides = slides.length;
    const progressBar = document.getElementById('progress-bar');
    const slideIndicator = document.getElementById('slide-indicator');
    const notesDrawer = document.getElementById('notes-drawer');
    const notesContent = document.getElementById('notes-content');
    const hud = document.getElementById('hud');

    function updateSlide(index) {
      if (index < 0) index = 0;
      if (index >= totalSlides) index = totalSlides - 1;
      currentSlide = index;

      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentSlide);
      });

      slideIndicator.innerText = (currentSlide + 1) + ' / ' + totalSlides;
      const progressPercent = totalSlides > 1 ? (currentSlide / (totalSlides - 1)) * 100 : 100;
      progressBar.style.width = progressPercent + '%';

      // Update speaker notes
      const notesHidden = document.getElementById('notes-' + currentSlide);
      if (notesHidden) {
        notesContent.innerText = notesHidden.innerText;
      }
    }

    function nextSlide() {
      if (currentSlide < totalSlides - 1) updateSlide(currentSlide + 1);
    }

    function prevSlide() {
      if (currentSlide > 0) updateSlide(currentSlide - 1);
    }

    function toggleNotes() {
      notesDrawer.classList.toggle('open');
    }

    function toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
        case 'PageDown':
        case 'Enter':
          e.preventDefault();
          nextSlide();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
        case 'PageUp':
        case 'Backspace':
          e.preventDefault();
          prevSlide();
          break;
        case 'f':
        case 'F':
          toggleFullscreen();
          break;
        case 's':
        case 'S':
          toggleNotes();
          break;
        case 'Home':
          updateSlide(0);
          break;
        case 'End':
          updateSlide(totalSlides - 1);
          break;
      }
    });

    document.getElementById('prev-btn').addEventListener('click', prevSlide);
    document.getElementById('next-btn').addEventListener('click', nextSlide);
    document.getElementById('fs-btn').addEventListener('click', toggleFullscreen);
    document.getElementById('notes-btn').addEventListener('click', toggleNotes);

    // Initial setup
    updateSlide(0);

    // Hide HUD on idle
    let hudTimer;
    window.addEventListener('mousemove', () => {
      hud.classList.remove('hidden');
      clearTimeout(hudTimer);
      hudTimer = setTimeout(() => hud.classList.add('hidden'), 3500);
    });
  </script>
</body>
</html>`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
