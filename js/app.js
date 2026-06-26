/* ============================================================
   PROYECTO NOVIA — app.js  ·  Para Laura Sofía 🌸
   ============================================================ */

/* ── 0. UTILIDADES ─────────────────────────────────────── */
function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
}

function showToast(text) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.cssText = `
    position:fixed; bottom:32px; left:50%;
    transform:translateX(-50%) translateY(80px);
    background:#2d1f1f; color:#fff;
    padding:14px 28px; border-radius:50px;
    font-family:'Poppins',sans-serif; font-size:.9rem;
    z-index:9000; box-shadow:0 8px 30px rgba(0,0,0,.3);
    transition:transform .4s ease, opacity .4s ease;
    white-space:nowrap; max-width:90vw; text-align:center;
  `;
  toast.textContent = text;
  document.body.appendChild(toast);
  requestAnimationFrame(() => { toast.style.transform = 'translateX(-50%) translateY(0)'; });
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(30px)';
    setTimeout(() => toast.remove(), 500);
  }, 3200);
}

/* ── 1. PÉTALOS ─────────────────────────────────────────── */
(function initPetals() {
  const container = document.getElementById('petals-container');
  if (!container) return;
  const emojis = ['🌸','🌺','💮','🌷','✿','❀'];
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'petal';
    p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    p.style.left             = Math.random() * 100 + '%';
    p.style.animationDuration  = (8 + Math.random() * 14) + 's';
    p.style.animationDelay     = (Math.random() * 10) + 's';
    p.style.fontSize           = (0.8 + Math.random() * 1.2) + 'rem';
    p.style.opacity            = (0.3 + Math.random() * 0.4);
    container.appendChild(p);
  }
})();

/* ── 2. SCROLL ANIMATIONS ───────────────────────────────── */
(function initScrollAnimations() {
  const targets = document.querySelectorAll(
    '.trivia-question-card, .download-card, .song-card, .counter-card, .final-letter, .carta-item'
  );
  targets.forEach(el => el.classList.add('animate-on-scroll'));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  targets.forEach(el => observer.observe(el));
})();

/* ── 3. CUESTIONARIO ────────────────────────────────────── */
const triviaQuestions = [
  {
    emoji: '💬',
    question: '¿Cuál fue el mensaje que lo cambió todo?',
    options: [
      'A. Quien para jugar @everyone',
      'B. alguien va a jugar? @everyone',
      'C. @marin vas a jugar?',
      'D. Voy a jugar quien juega?'
    ],
    correctIndex: 1,
    correctText: '"alguien va a jugar? @everyone" — ese mensajito empezó todo 💜',
    evidence: ['Cuestionario/Pregunta_1']
  },
  {
    emoji: '🗺️',
    question: '¿Cuáles son los 2 mapas más especiales para nosotros?',
    options: [
      'A. Icebox - Split',
      'B. Haven - Fracture',
      'C. Haven - Icebox',
      'D. Lotus - Ascent'
    ],
    correctIndex: 2,
    correctText: 'Haven e Icebox — donde nuestra historia de Valorant empezó ❄️🌿',
    evidence: ['Cuestionario/Pregunta2_mapa_icebox', 'Cuestionario/Pregunta2_mapa_haven']
  },
  {
    emoji: '📅',
    question: '¿Fechas más especiales y por qué?',
    options: [
      'A. 13/03 - 27/03 - 17/04',
      'B. 15/03 - 27/03 - 16/04',
      'C. 27/03 - 17/04',
      'D. 13/03 - 17/04'
    ],
    correctIndex: 0,
    correctText: '13/03 · 27/03 · 17/04 — fechas que ya son parte de mí 🌸',
    evidence: []
  },
  {
    emoji: '✉️',
    question: '¿Cuál fue la primera carta que recibiste?',
    options: [
      'A. Carta hecha a lápiz',
      'B. Carta de mi amor',
      'C. Carta de corazones',
      'D. Carta hecha en paint'
    ],
    correctIndex: 3,
    correctText: '¡La primera carta hecha en paint, con todo el amor del mundo! 🎨❤️',
    evidence: ['Cuestionario/Pregunta_4']
  },
  {
    emoji: '💞',
    question: '¿Cuánto te amo?',
    options: [
      'A. No te amo y todo es un montaje',
      'B. Te amo demasiado sofia, millones',
      'C. Un poquito',
      'D. Mi amor no tiene límites, hasta el infinito'
    ],
    correctIndex: 3,
    correctText: 'Hasta el infinito y más allá — sin límites, sin fecha de vencimiento ♾️💗',
    evidence: ['Cuestionario/Pregunta_5']
  }
];

let triviaCurrentQ = 0;
let triviaScore    = 0;
let triviaLocked   = false;

function renderTrivia() {
  const container = document.getElementById('trivia-game');
  const evidence  = document.getElementById('trivia-evidence');
  if (!container) return;
  if (triviaCurrentQ >= triviaQuestions.length) { showTriviaSuccess(); return; }

  if (evidence) { evidence.innerHTML = ''; evidence.classList.add('hidden'); }
  triviaLocked = false;

  const q    = triviaQuestions[triviaCurrentQ];
  const LABS = ['A', 'B', 'C', 'D'];

  container.innerHTML = `
    <div class="trivia-question-card animate-on-scroll visible">
      <div class="trivia-q-emoji">${q.emoji}</div>
      <p class="trivia-q-text">${q.question}</p>
      <div class="trivia-options">
        ${q.options.map((opt, i) => `
          <button class="trivia-option" onclick="checkAnswer(${i})">
            <span class="trivia-opt-label">${LABS[i]}</span>
            <span>${opt.slice(3)}</span>
          </button>
        `).join('')}
      </div>
    </div>`;

  const fill = document.getElementById('trivia-progress');
  if (fill) fill.style.width = `${((triviaCurrentQ + 1) / triviaQuestions.length) * 100}%`;
  const cur = document.getElementById('q-current');
  if (cur) cur.textContent = triviaCurrentQ + 1;
}

function checkAnswer(selectedIndex) {
  if (triviaLocked) return;
  triviaLocked = true;

  const q       = triviaQuestions[triviaCurrentQ];
  const options = document.querySelectorAll('.trivia-option');
  const correct = selectedIndex === q.correctIndex;

  options.forEach((btn, i) => btn.disabled = true);

  if (correct) {
    triviaScore++;
    options[selectedIndex].classList.add('correct');

    // Mostrar evidencia si hay imágenes
    if (q.evidence.length > 0) {
      showEvidence(q, true);
    } else {
      showCorrectBanner(q.correctText, true);
    }
  } else {
    options[selectedIndex].classList.add('wrong');
    options[q.correctIndex].classList.add('correct');
    showCorrectBanner(q.correctText, false);
  }
}

function showEvidence(q, correct) {
  const container = document.getElementById('trivia-game');
  const evDiv     = document.getElementById('trivia-evidence');
  if (!evDiv) return;

  const imgs = q.evidence.map(src => {
    // Try common extensions
    return `<img class="evidence-img" src="${src}.png" onerror="this.src='${src}.jpg'" alt="Evidencia">`;
  }).join('');

  evDiv.innerHTML = `
    <div class="evidence-wrap">
      <div class="evidence-badge correct-badge">✓ ¡Correcto!</div>
      <div class="evidence-imgs">${imgs}</div>
      <p class="evidence-caption">${q.correctText}</p>
      <button class="evidence-next-btn" onclick="nextQuestion()">
        ${triviaCurrentQ + 1 < triviaQuestions.length ? 'Siguiente pregunta →' : 'Ver resultados 🎉'}
      </button>
    </div>`;
  evDiv.classList.remove('hidden');
  if (container) container.classList.add('hidden');
}

function showCorrectBanner(text, correct) {
  const existing = document.querySelector('.trivia-feedback-banner');
  if (existing) existing.remove();

  const banner = document.createElement('div');
  banner.className = `trivia-feedback-banner ${correct ? 'banner-correct' : 'banner-wrong'}`;
  banner.innerHTML = correct
    ? `<span class="banner-icon">✓</span><span>${text}</span>`
    : `<span class="banner-icon">✗</span><span>La correcta era: <em>${text}</em></span>`;

  const container = document.getElementById('trivia-game');
  if (container) container.appendChild(banner);

  setTimeout(() => {
    banner.remove();
    nextQuestion();
  }, 2400);
}

function nextQuestion() {
  const container = document.getElementById('trivia-game');
  const evDiv     = document.getElementById('trivia-evidence');
  if (container) container.classList.remove('hidden');
  if (evDiv)     { evDiv.innerHTML = ''; evDiv.classList.add('hidden'); }
  triviaCurrentQ++;
  renderTrivia();
}

function showTriviaSuccess() {
  const game = document.getElementById('trivia-game');
  if (game) game.classList.add('hidden');
  const evDiv = document.getElementById('trivia-evidence');
  if (evDiv) evDiv.classList.add('hidden');
  const fill = document.getElementById('trivia-progress');
  if (fill) fill.style.width = '100%';
  const score = document.getElementById('trivia-final-score');
  if (score) {
    const stars = triviaScore === 5 ? '⭐⭐⭐⭐⭐' : '⭐'.repeat(triviaScore) + '☆'.repeat(5 - triviaScore);
    score.innerHTML = `<span class="score-num">${triviaScore}</span><span class="score-of">/5</span><div class="score-stars">${stars}</div>`;
  }
  const success = document.getElementById('trivia-success');
  if (success) success.classList.remove('hidden');
}

renderTrivia();

/* ── 4. 100 COSAS QUE AMO DE TI — DESCARGA PDF ──────────── */
function downloadPDF() {
  showToast('💌 Descargando tus 100 cosas favoritas…');
  const link = document.createElement('a');
  link.href = 'img/cosas_amor.pdf';
  link.download = '100-cosas-que-amo-de-ti.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/* ── 5. PLAYLIST — AUDIO LOCAL + EXPANDIR CARD ─────────── */
// Archivos en img/: taconesrojos.m4a · diatrasdia.m4a · something.m4a
const vinylStates  = [false, false, false];
let   expandedCard = null;

function toggleSpotify(index) {
  const disc      = document.getElementById('vinyl-' + index);
  const iconEl    = document.getElementById('play-icon-' + index);
  const card      = disc ? disc.closest('.song-card') : null;
  const audio     = document.getElementById('audio-' + index);
  const isPlaying = vinylStates[index];

  if (!disc || !iconEl || !card) return;

  if (isPlaying) {
    disc.classList.remove('spinning');
    card.classList.remove('playing');
    iconEl.textContent = '▶ Reproducir';
    vinylStates[index] = false;
    if (audio) audio.pause();
  } else {
    // Detener los demás
    [0, 1, 2].forEach(i => {
      if (i !== index && vinylStates[i]) {
        const d = document.getElementById('vinyl-' + i);
        const c = d ? d.closest('.song-card') : null;
        const a = document.getElementById('audio-' + i);
        if (d) d.classList.remove('spinning');
        if (c) c.classList.remove('playing');
        const pi = document.getElementById('play-icon-' + i);
        if (pi) pi.textContent = '▶ Reproducir';
        vinylStates[i] = false;
        if (a) { a.pause(); a.currentTime = 0; }
      }
    });
    disc.classList.add('spinning');
    card.classList.add('playing');
    iconEl.textContent = '⏸ Pausar';
    vinylStates[index] = true;
    if (audio) {
      audio.play().catch(() => showToast('🎵 Toca la pantalla primero para activar el audio'));
    }
  }
}

// Reset automático al terminar
[0, 1, 2].forEach(i => {
  const audio = document.getElementById('audio-' + i);
  if (!audio) return;
  audio.addEventListener('ended', () => {
    const d = document.getElementById('vinyl-' + i);
    const c = d ? d.closest('.song-card') : null;
    const pi = document.getElementById('play-icon-' + i);
    if (d) d.classList.remove('spinning');
    if (c) c.classList.remove('playing');
    if (pi) pi.textContent = '▶ Reproducir';
    vinylStates[i] = false;
  });
});

const toggleVinyl = toggleSpotify; // alias por compatibilidad

// ── EXPANDIR / MINIMIZAR CARD ──────────────────────────────
function expandCard(index) {
  const stage   = document.querySelector('.vinyl-stage');
  const card    = document.getElementById('song-card-' + index);
  const ded     = document.getElementById('ded-' + index);
  const iconSvg = document.getElementById('expand-icon-' + index);
  if (!stage || !card) return;

  const pathMinimize = '<path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>';
  const pathExpand   = '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>';

  if (expandedCard === index) {
    // Minimizar
    card.classList.remove('expanded');
    stage.classList.remove('has-expanded');
    expandedCard = null;
    if (ded) ded.classList.remove('visible');
    if (iconSvg) iconSvg.innerHTML = pathExpand;
    setTimeout(() => stage.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 300);
  } else {
    // Colapsar el anterior si existe
    if (expandedCard !== null) {
      const prev = document.getElementById('song-card-' + expandedCard);
      const prevDed = document.getElementById('ded-' + expandedCard);
      const prevIcon = document.getElementById('expand-icon-' + expandedCard);
      if (prev) prev.classList.remove('expanded');
      if (prevDed) prevDed.classList.remove('visible');
      if (prevIcon) prevIcon.innerHTML = pathExpand;
    }
    card.classList.add('expanded');
    stage.classList.add('has-expanded');
    expandedCard = index;
    if (iconSvg) iconSvg.innerHTML = pathMinimize;
    setTimeout(() => { if (ded) ded.classList.add('visible'); }, 350);
    setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
  }
}

/* ── 6a. CONTADOR EN VIVO ───────────────────────────────── */
const START_DATE = new Date('2026-03-27T00:00:00');

function updateCounter() {
  const now  = new Date();
  const diff = now - START_DATE;
  const total = Math.max(0, Math.floor(diff / 1000));
  const s = total % 60;
  const m = Math.floor(total / 60) % 60;
  const h = Math.floor(total / 3600) % 24;
  const d = Math.floor(total / 86400);
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val).padStart(2,'0'); };
  set('c-days',    d);
  set('c-hours',   h);
  set('c-minutes', m);
  set('c-seconds', s);
}
setInterval(updateCounter, 1000);
updateCounter();

/* ── 6a-bis. CARTA FINAL — EFECTO DE MÁQUINA DE ESCRIBIR ── */
// ✏️ EDITA ESTE TEXTO — es la última carta antes de la pregunta
const FINAL_LETTER_TEXT =
`Mi Amor,

Si llegaste hasta aquí, ya leíste cada carta, escuchaste cada canción y
viste una por una las cien razones que escribí pensando en ti. Pero antes
de cerrar esta página, quiero decirte algo que no le había dicho a nadie.

Desde el 27 de marzo, todo cambió. No fue solo que apareciste, fue que
te quedaste. En los días buenos, en los difíciles, en los que no tenía
nada que ofrecer más que mis palabras, ahí estuviste. Y yo, sin darme
cuenta, empecé a construir cada parte de mi día pensando en ti.

Te escribí cartas porque las palabras habladas se pierden, y quería que
esto se quedara para siempre. Te dediqué canciones porque a veces la
música dice lo que yo no sé cómo decir. Te escribí cien razones porque
ni siquiera esas alcanzan para explicar todo lo que siento.

Quiero seguir hasta el final de esta historia, contigo. Quiero más cartas,
más canciones, más días comunes que se vuelvan especiales solo porque
estás tú.

Y por eso, ahora sí, quiero preguntarte algo.`;

let letterTyped = false;

function typeLetter() {
  if (letterTyped) return;
  letterTyped = true;
  const el = document.getElementById('final-letter-text');
  if (!el) return;
  let i = 0;
  el.textContent = '';
  el.classList.remove('done');

  function step() {
    if (i < FINAL_LETTER_TEXT.length) {
      el.textContent += FINAL_LETTER_TEXT[i];
      i++;
      const char = FINAL_LETTER_TEXT[i - 1];
      const delay = (char === '.' ? 150 : char === '\n' ? 90 : (10 + Math.random() * 14));
      setTimeout(step, delay);
    } else {
      el.classList.add('done');
      const btnWrap = document.getElementById('pregunta-btn-wrap');
      if (btnWrap) setTimeout(() => btnWrap.classList.add('visible'), 400);
    }
  }
  step();
}

(function initLetterObserver() {
  const target = document.getElementById('final-letter');
  if (!target) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        typeLetter();
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  obs.observe(target);
})();

/* ── 6b. OVERLAY PROPUESTA ──────────────────────────────── */
let starsInitialized = false;

function openProposal() {
  const overlay = document.getElementById('proposal-overlay');
  if (!overlay) return;
  overlay.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  if (!starsInitialized) initStars();
}

function closeProposal() {
  const overlay = document.getElementById('proposal-overlay');
  if (!overlay) return;
  overlay.classList.add('hidden');
  document.body.style.overflow = '';
}

function initStars() {
  starsInitialized = true;
  const container = document.getElementById('proposal-stars');
  if (!container) return;

  // Estrellas titilando
  for (let i = 0; i < 50; i++) {
    const star = document.createElement('div');
    star.style.cssText = `
      position:absolute;
      width:${1 + Math.random() * 2.5}px; height:${1 + Math.random() * 2.5}px;
      background:white; border-radius:50%;
      top:${Math.random()*100}%; left:${Math.random()*100}%;
      opacity:${0.2 + Math.random()*0.7};
      animation:twinkle ${2+Math.random()*4}s ease infinite alternate;
      animation-delay:${Math.random()*4}s;
    `;
    container.appendChild(star);
  }

  // Corazones y pétalos derivando hacia arriba, lento
  const glyphs = ['💗','♡','✦'];
  for (let i = 0; i < 16; i++) {
    const g = document.createElement('span');
    g.textContent = glyphs[i % glyphs.length];
    const size = 0.55 + Math.random() * 0.8;
    const left = Math.random() * 100;
    const dur  = 9 + Math.random() * 10;
    const del  = -(Math.random() * dur);
    g.style.cssText = `
      position:absolute;
      left:${left}%; bottom:-40px;
      font-size:${size}rem;
      opacity:0;
      filter:drop-shadow(0 2px 6px rgba(232,121,143,0.35));
      animation:proposalDrift ${dur}s ease-in infinite;
      animation-delay:${del}s;
    `;
    container.appendChild(g);
  }
}

/* ── 7. BOTÓN NO — ESTÁTICO, NO HACE NADA ──────────────── */
/* (intencionalmente sin función: si se presiona, no pasa nada) */

/* ── 8. BOTÓN SÍ — CORAZÓN CRECIENTE + EXPLOSIÓN + MODAL ── */
function handleYes() {
  const heartEl = document.getElementById('heart-explosion');
  const svg     = document.getElementById('heart-svg');
  const flash   = document.getElementById('heart-flash');

  if (heartEl && svg && flash) {
    heartEl.classList.remove('hidden');
    // Reiniciar animaciones por si se vuelve a disparar
    svg.style.animation = 'none';
    flash.style.animation = 'none';
    void svg.offsetWidth;
    svg.style.animation = '';
    flash.style.animation = '';
  }

  // Explosión de iconos BT21 + Valorant justo en el pico del corazón (~78% de 1.7s)
  setTimeout(launchIconExplosion, 1280);

  // Tras la explosión: ocultar la propuesta, mostrar la card final
  setTimeout(() => {
    closeProposal();
    if (heartEl) heartEl.classList.add('hidden');
    const m = document.getElementById('celebration-modal');
    if (m) m.classList.remove('hidden');
  }, 1750);
}

/* ── 8b. EXPLOSIÓN DE ICONOS BT21 + VALORANT ────────────── */
const EXPLOSION_ICONS = [
  'icon_bt21/icons8-bt21-100.png',
  'icon_bt21/icons8-bt21-100-2.png',
  'icon_bt21/icons8-bt21-100-3.png',
  'icon_bt21/icons8-bt21-100-4.png',
  'icon_bt21/icons8-bt21-100-5.png',
  'icon_bt21/icons8-bt21-100-6.png',
  'icon_bt21/icons8-bt21-100-7.png',
  'icon_bt21/icons8-bt21-100-8.png',
  'Valo_ico/iso_love.png',
  'Valo_ico/jett_dagas.png',
  'Valo_ico/sage_muro.png',
  'Valo_ico/viper_cora.png',
  'Valo_ico/clove_tritste.png',
  'Valo_ico/neon.png',
  'Valo_ico/jett_sentada.png',
  'Valo_ico/sage_caida.png'
];

function launchIconExplosion() {
  const burst = document.createElement('div');
  burst.className = 'icon-burst-container';
  document.body.appendChild(burst);

  const count = 26;
  for (let i = 0; i < count; i++) {
    const img = document.createElement('img');
    img.src = EXPLOSION_ICONS[Math.floor(Math.random() * EXPLOSION_ICONS.length)];
    img.className = 'icon-burst-item';

    const angle    = (Math.PI * 2 * i / count) + (Math.random() * 0.5 - 0.25);
    const distance = 220 + Math.random() * 360;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    const rot  = (Math.random() * 720 - 360);
    const size = 30 + Math.random() * 30;
    const delay = Math.random() * 140;

    img.style.setProperty('--dx', dx + 'px');
    img.style.setProperty('--dy', dy + 'px');
    img.style.setProperty('--rot', rot + 'deg');
    img.style.width = size + 'px';
    img.style.animationDelay = delay + 'ms';

    burst.appendChild(img);
  }

  // Algunos corazones extra mezclados con los iconos
  for (let i = 0; i < 8; i++) {
    const h = document.createElement('span');
    h.className = 'icon-burst-item icon-burst-heart';
    h.textContent = '💗';
    const angle    = Math.random() * Math.PI * 2;
    const distance = 180 + Math.random() * 300;
    h.style.setProperty('--dx', (Math.cos(angle) * distance) + 'px');
    h.style.setProperty('--dy', (Math.sin(angle) * distance) + 'px');
    h.style.setProperty('--rot', (Math.random() * 360) + 'deg');
    h.style.animationDelay = (Math.random() * 140) + 'ms';
    burst.appendChild(h);
  }

  setTimeout(() => burst.remove(), 2000);
}

function launchConfetti() {
  const colors = ['#f2a7b8','#e8798f','#c9a96e','#ffffff','#c0394b','#fce8ee'];
  confetti({ particleCount:180, spread:90, origin:{x:.5,y:.6}, colors, zIndex:9998 });
  setTimeout(() => confetti({ particleCount:100, angle:60, spread:55, origin:{x:0,y:.65}, colors, zIndex:9998 }), 250);
  setTimeout(() => confetti({ particleCount:100, angle:120, spread:55, origin:{x:1,y:.65}, colors, zIndex:9998 }), 250);
  const end = Date.now() + 3000;
  (function rain() {
    confetti({ particleCount:6, angle:90, spread:180, origin:{x:Math.random(),y:0}, colors, zIndex:9998, gravity:.7 });
    if (Date.now() < end) requestAnimationFrame(rain);
  })();
}

function closeModal() {
  const m = document.getElementById('celebration-modal');
  if (m) m.classList.add('hidden');
  document.body.style.overflow = '';
}

console.log('💕 Proyecto Novia cargado — Para Laura Sofía 🌸');
/* ═══════════════════════════════════════════════════════════
   TABLÓN DE CARTAS DE AMOR
═══════════════════════════════════════════════════════════ */
const CARTAS_DATA = [
  {
    num: '01',
    img: 'img/carta_1.jpg',
    story: `Esta fue la primera carta que te escribí. Recuerdo que me senté en un centro comercial, todo el mundo me miraba, con el papel en blanco y no sabía cómo empezar, porque tenía tanto que decirte y tan pocas palabras para hacerlo. La escribí pensando en ti, en cómo me haces sentir, en que pensaba en ti todo el rato. Cada palabra fue verdadera, cada linea fue con el corazon, y fue la primera vez que escribe una carta con amor`
  },
  {
    num: '02',
    img: 'img/carta_2.jpg',
    story: `La segunda carta me acuerdo muy bien el dia que la escribi. Ese dia los 2 teniamos una sensacion extraña en el corazon. La hice para subirte los animos, y poder liberar todos las cosas lindas que estaba sintiendo por ti. Esta carta fue intima, con mas significado, estaba empezando aclarar y a sentir mas por ti, a sentir mas tu amor, y lo que eres para mi`
  },
  {
    num: '03',
    img: 'img/carta_3.jpg',
    story: `Esta carga la escribi, en un dia lluvioso, tu estabas durmiendo, y simplemtente me deje llevar. Habia algo en el ambiente ese día que me hizo querer capturarlo todo en papel antes de que se escapara. Escribirte es mi forma favorita de decirte cuanto te quiero, porque las palabras habladas se las lleva el viento, pero las escritas se quedan. Y quiero que siempre puedas volver a leer lo que siento por ti, hoy, mañana, siempre.`
  },
  {
    num: '04',
    img: 'img/carta_4.jpg',
    story: `Te hice esta carta porque recorde la leyenda del hilo rojo, esa que dice que las personas destinadas a estar juntas están conectadas desde siempre. Te la escribo porque, cuando te conocí, entendí perfectamente la leyenda, no importa a dónde vayamos o lo que pase, mi hilo me lleva directo a ti.`
  },
  {
    num: '05',
    img: 'img/carta_5.jpg',
    story: `Te hice esta carta porque a veces las palabras se las lleva el viento, y quería que tuvieras guardado para siempre lo que provocas en mí. Te la hice para recordarte que cambiaste mi vida, que eres todo lo que mi alma buscaba y que un amor tan único como el nuestro merece quedarse escrito para toda la vida.`
  }
];

function openCarta(idx) {
  const d = CARTAS_DATA[idx];
  document.getElementById('modal-img').src = d.img;
  document.getElementById('modal-num').textContent = d.num;
  document.getElementById('modal-story').textContent = d.story;
  const modal = document.getElementById('carta-modal');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCarta(e) {
  if (e && e.target !== document.getElementById('carta-modal')) return;
  document.getElementById('carta-modal').classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeCarta({ target: document.getElementById('carta-modal') });
});

/* ═══════════════════════════════════════════════════════════
   CARTA SERIE — 5 páginas de una sola historia
═══════════════════════════════════════════════════════════ */
const SERIE_PAGES = [
  'img/Carta_1_portada.jpg',
  'img/Carta_2_portada.jpg',
  'img/Carta_3_portada.jpg',
  'img/Carta_4_portada.jpg',
  'img/Carta_5_portada.jpg'
];

let seriePageIdx = 0;

function openSerie() {
  seriePageIdx = 0;
  renderSeriePage();
  const modal = document.getElementById('serie-modal');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeSerie(e) {
  if (e && e.target !== document.getElementById('serie-modal')) return;
  document.getElementById('serie-modal').classList.remove('open');
  document.body.style.overflow = '';
}

function serieNav(dir) {
  seriePageIdx = (seriePageIdx + dir + SERIE_PAGES.length) % SERIE_PAGES.length;
  renderSeriePage();
}

function renderSeriePage() {
  const img = document.getElementById('serie-img');
  img.src = SERIE_PAGES[seriePageIdx];
  img.classList.remove('serie-page');
  void img.offsetWidth;
  img.classList.add('serie-page');

  const dotsWrap = document.getElementById('serie-dots');
  dotsWrap.innerHTML = SERIE_PAGES.map((_, i) =>
    `<span class="serie-dot${i === seriePageIdx ? ' active' : ''}" onclick="seriePageIdx=${i};renderSeriePage()"></span>`
  ).join('');
}

document.addEventListener('keydown', e => {
  const modal = document.getElementById('serie-modal');
  if (!modal || !modal.classList.contains('open')) return;
  if (e.key === 'Escape')     closeSerie({ target: modal });
  if (e.key === 'ArrowRight') serieNav(1);
  if (e.key === 'ArrowLeft')  serieNav(-1);
});

/* ═══════════════════════════════════════════════════════════
   TYPEWRITER — título hero
═══════════════════════════════════════════════════════════ */


/* ═══════════════════════════════════════════════════════════
   CÁPSULA DEL TIEMPO
═══════════════════════════════════════════════════════════ */
let _capAudio    = null;
let _capPlaying  = false;
let _capStarsRaf = null;

function openCapsula() {
  const overlay = document.getElementById('capsula-overlay');
  if (!overlay) return;
  overlay.classList.remove('hidden');
  requestAnimationFrame(() => overlay.classList.add('visible'));
  document.body.style.overflow = 'hidden';
  _initCapsulaStars();

  _capAudio = document.getElementById('capsula-audio');
  if (_capAudio) {
    _capAudio.addEventListener('timeupdate',     _capProgress);
    _capAudio.addEventListener('loadedmetadata', _capDuration);
    _capAudio.addEventListener('ended',          _capEnded);
  }
}

function closeCapsula() {
  const overlay = document.getElementById('capsula-overlay');
  if (!overlay) return;
  overlay.classList.remove('visible');
  if (_capAudio) { _capAudio.pause(); _capAudio.currentTime = 0; }
  _capPlaying = false;
  _capUpdateIcon();
  const viz = document.getElementById('capsula-viz');
  if (viz) viz.classList.remove('playing');
  const end = document.getElementById('capsula-end-msg');
  if (end) end.classList.remove('visible');
  const fill  = document.getElementById('capsula-fill');
  const thumb = document.getElementById('capsula-thumb');
  if (fill)  fill.style.width = '0%';
  if (thumb) thumb.style.left = '0%';
  if (_capStarsRaf) cancelAnimationFrame(_capStarsRaf);
  setTimeout(() => {
    overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }, 800);
}

function toggleCapsulaAudio() {
  if (!_capAudio) return;
  if (_capPlaying) {
    _capAudio.pause(); _capPlaying = false;
  } else {
    _capAudio.play().catch(() => {});
    _capPlaying = true;
  }
  _capUpdateIcon();
  const viz = document.getElementById('capsula-viz');
  if (viz) viz.classList.toggle('playing', _capPlaying);
}

function _capUpdateIcon() {
  const icon = document.getElementById('capsula-play-icon');
  if (!icon) return;
  icon.innerHTML = _capPlaying
    ? '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'
    : '<path d="M8 5v14l11-7z"/>';
}

function _capProgress() {
  if (!_capAudio || !_capAudio.duration) return;
  const pct = (_capAudio.currentTime / _capAudio.duration) * 100;
  const fill  = document.getElementById('capsula-fill');
  const thumb = document.getElementById('capsula-thumb');
  const cur   = document.getElementById('capsula-current');
  if (fill)  fill.style.width = pct + '%';
  if (thumb) thumb.style.left = pct + '%';
  if (cur)   cur.textContent = _fmtTime(_capAudio.currentTime);
}

function _capDuration() {
  const dur = document.getElementById('capsula-duration');
  if (dur && _capAudio) dur.textContent = _fmtTime(_capAudio.duration);
}

function _capEnded() {
  _capPlaying = false;
  _capUpdateIcon();
  const viz = document.getElementById('capsula-viz');
  if (viz) viz.classList.remove('playing');
  const end = document.getElementById('capsula-end-msg');
  if (end) setTimeout(() => end.classList.add('visible'), 500);
}

function _fmtTime(s) {
  if (!s || isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sc = Math.floor(s % 60).toString().padStart(2, '0');
  return `${m}:${sc}`;
}

// Click en la barra para seek
document.addEventListener('DOMContentLoaded', () => {
  const bar = document.getElementById('capsula-progress');
  if (bar) {
    bar.addEventListener('click', e => {
      if (!_capAudio || !_capAudio.duration) return;
      const rect = bar.getBoundingClientRect();
      _capAudio.currentTime = ((e.clientX - rect.left) / rect.width) * _capAudio.duration;
    });
  }
});

function _initCapsulaStars() {
  const cv = document.getElementById('capsula-canvas');
  if (!cv) return;
  const cx = cv.getContext('2d');
  cv.width  = window.innerWidth;
  cv.height = window.innerHeight;

  const COLS = ['#ffffff','#ffffff','#ffffff','#ff6b8a','#c084fc','#f5c060'];
  const pts = Array.from({ length: 220 }, () => ({
    x: Math.random() * cv.width,
    y: Math.random() * cv.height,
    r: 0.4 + Math.random() * 2,
    a: 0.15 + Math.random() * 0.85,
    spd: 0.004 + Math.random() * 0.009,
    ph: Math.random() * Math.PI * 2,
    col: COLS[Math.floor(Math.random() * COLS.length)]
  }));

  const resz = () => { cv.width = innerWidth; cv.height = innerHeight; };
  window.addEventListener('resize', resz);

  function draw() {
    cx.clearRect(0, 0, cv.width, cv.height);
    const now = Date.now() * 0.001;
    pts.forEach(p => {
      const tw = p.a * (0.5 + 0.5 * Math.sin(now * p.spd * 55 + p.ph));
      cx.beginPath();
      cx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      cx.fillStyle = p.col;
      cx.globalAlpha = tw;
      cx.fill();
      if (p.r > 1.4) {
        cx.strokeStyle = p.col;
        cx.lineWidth = 0.45;
        cx.globalAlpha = tw * 0.55;
        cx.beginPath();
        cx.moveTo(p.x - p.r * 3, p.y); cx.lineTo(p.x + p.r * 3, p.y);
        cx.moveTo(p.x, p.y - p.r * 3); cx.lineTo(p.x, p.y + p.r * 3);
        cx.stroke();
      }
    });
    cx.globalAlpha = 1;
    _capStarsRaf = requestAnimationFrame(draw);
  }
  draw();
}

/* ═══════════════════════════════════════════════════════════
   MENSAJES FLOTANTES ROMÁNTICOS
═══════════════════════════════════════════════════════════ */
const LOVE_MSGS = [
  'Te amo ❤️',
  'Estoy orgulloso de ti 🌸',
  'Eres mi persona favorita ✨',
  'Pienso en ti 💕',
  'Mi lugar favorito eres tú ❤️',
  'Gracias por existir 🌷',
  'Siempre tú 💫',
  'Qué suerte tenerte ❤️',
  'Mi hogar eres tú 🫶',
  'Cada día te elijo a ti ✨'
];

let _lastMsgIdx = -1;

function _spawnLoveMsg() {
  // No mostrar si hay modals abiertos
  const busy = document.querySelector(
    '.carta-modal.open, .serie-modal.open, #capsula-overlay.visible, ' +
    '#proposal-overlay:not(.hidden), #celebration-modal:not(.hidden)'
  );
  if (busy) return;

  let idx;
  do { idx = Math.floor(Math.random() * LOVE_MSGS.length); }
  while (idx === _lastMsgIdx);
  _lastMsgIdx = idx;

  const el = document.createElement('div');
  el.className = 'floating-love-msg';
  el.textContent = LOVE_MSGS[idx];
  el.style.left = (10 + Math.random() * 76) + 'vw';
  el.style.top  = (12 + Math.random() * 68) + 'vh';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 5600);
}

// Arrancar mensajes después de que el usuario lleve un rato en la página
setTimeout(() => {
  _spawnLoveMsg();
  function scheduleNext() {
    setTimeout(() => { _spawnLoveMsg(); scheduleNext(); }, 7000 + Math.random() * 5000);
  }
  scheduleNext();
}, 8000);

/* ═══════════════════════════════════════════════════════════
   FINALE · CIERRE CINEMATOGRÁFICO
═══════════════════════════════════════════════════════════ */
(function initFinale() {
  const section = document.getElementById('finale');
  if (!section) return;

  let started = false;

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !started) {
      started = true;
      section.classList.add('in-view');
      _startFinaleCanvas();
    }
  }, { threshold: 0.18 });

  obs.observe(section);
})();

function _startFinaleCanvas() {
  const cv = document.getElementById('finale-canvas');
  if (!cv) return;
  const cx = cv.getContext('2d');
  const START = Date.now();
  const FADE_DURATION = 90000; // 90 segundos

  function resize() {
    cv.width  = cv.offsetWidth  || window.innerWidth;
    cv.height = cv.offsetHeight || window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const COLS = ['#ffffff','#ffffff','#ffffff','#c084fc','#ff6b8a'];
  const stars = Array.from({ length: 240 }, () => ({
    x:       Math.random(),
    y:       Math.random(),
    r:       0.4 + Math.random() * 2.2,
    base:    0.12 + Math.random() * 0.88,
    spd:     0.003 + Math.random() * 0.007,
    ph:      Math.random() * Math.PI * 2,
    fadeAt:  0.25 + Math.random() * 0.75,  // momento (0-1) en que empieza a apagarse
    col:     COLS[Math.floor(Math.random() * COLS.length)]
  }));

  function draw() {
    const W = cv.width, H = cv.height;
    cx.clearRect(0, 0, W, H);

    const elapsed = Math.min((Date.now() - START) / FADE_DURATION, 1);
    const now = Date.now() * 0.001;

    stars.forEach(s => {
      const tw = 0.45 + 0.55 * Math.sin(now * s.spd * 40 + s.ph);

      // Fade individual por estrella
      let fade = 1;
      if (elapsed > s.fadeAt) {
        fade = Math.max(0, 1 - (elapsed - s.fadeAt) / (1 - s.fadeAt + 0.001));
      }

      const alpha = s.base * tw * fade;
      if (alpha < 0.01) return;

      cx.beginPath();
      cx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
      cx.fillStyle = s.col;
      cx.globalAlpha = alpha;
      cx.fill();

      if (s.r > 1.5 && alpha > 0.25) {
        cx.strokeStyle = s.col;
        cx.lineWidth = 0.4;
        cx.globalAlpha = alpha * 0.45;
        cx.beginPath();
        cx.moveTo(s.x*W - s.r*4, s.y*H); cx.lineTo(s.x*W + s.r*4, s.y*H);
        cx.moveTo(s.x*W, s.y*H - s.r*4); cx.lineTo(s.x*W, s.y*H + s.r*4);
        cx.stroke();
      }
    });
    cx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }
  draw();
}