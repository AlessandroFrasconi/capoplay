/* =========================================================================
   CapoPlay — Logica Roulette, Gestione Selezione e Minigiochi Interattivi
   ========================================================================= */

(function () {
  'use strict';

  const GAMES = window.GAMES_CATALOG || [];
  const STORAGE_KEY_SELECTED = 'capoplay_selected_games_v1';
  const STORAGE_KEY_SOUND = 'capoplay_sound_v1';

  // --- State ---
  let selectedIds = loadSelectedIds();
  let soundEnabled = loadSoundPref();
  let currentView = 'roulette';
  let previousView = 'roulette';
  let currentBrowseFilter = 'all';
  let currentGame = null;
  let lastWinner = null;
  let isSpinning = false;
  let activeTimerId = null;
  let activeIntervalId = null;
  let activeTimeoutId = null;
  let audioCtx = null;

  // --- DOM Helpers ---
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  // --- Persistence ---
  function loadSelectedIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SELECTED);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const valid = new Set(GAMES.map((g) => g.id));
          return new Set(parsed.filter((id) => valid.has(id)));
        }
      }
    } catch (_) {}
    return new Set(GAMES.map((g) => g.id));
  }

  function saveSelectedIds() {
    try {
      localStorage.setItem(STORAGE_KEY_SELECTED, JSON.stringify([...selectedIds]));
    } catch (_) {}
  }

  function loadSoundPref() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SOUND);
      if (raw === '0') return false;
    } catch (_) {}
    return true;
  }

  function saveSoundPref() {
    try {
      localStorage.setItem(STORAGE_KEY_SOUND, soundEnabled ? '1' : '0');
    } catch (_) {}
  }

  // --- Sound Engine (Web Audio API, Mobile/iOS unlocked, no external files) ---
  let audioUnlocked = false;

  // On iOS 17+, route Web Audio as 'playback' so SFX play even with the Mute switch ON
  function configureAudioSession() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
        navigator.audioSession.type = 'playback';
      }
    } catch (_) {}
  }
  configureAudioSession();

  function ensureAudio() {
    if (!soundEnabled) return null;
    try {
      configureAudioSession();
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && (audioCtx.state === 'suspended' || audioCtx.state === 'interrupted')) {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  // Must run synchronously inside a user gesture (touchstart/pointerdown/click) for iOS Safari
  function unlockAudio() {
    if (!soundEnabled) return;
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        ctx.resume().catch(() => {});
      }
      if (!audioUnlocked) {
        // Play a 1-sample silent buffer to unlock iOS Web Audio hardware output
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
        audioUnlocked = true;
      }
    } catch (_) {}
  }

  // Unlock on first touch / pointer / click / visibility restore anywhere in the app
  ['touchstart', 'pointerdown', 'mousedown', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, unlockAudio, { passive: true, capture: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && audioCtx && soundEnabled) {
      audioCtx.resume().catch(() => {});
    }
  });

  function haptic(ms = 8) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch (_) {}
  }

  function playTone(freq = 520, duration = 0.08, type = 'sine', volume = 0.11) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    } catch (_) {}
  }

  function playTick(pitch = 680) {
    playTone(pitch, 0.045, 'triangle', 0.075);
  }

  // Crisp mechanical wooden/plastic wheel peg "clack" when each segment passes the pointer
  function playWheelTick(speedNorm = 0.5) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Slight pitch & volume curve: brisk & crisp fast, punchy & suspenseful slow
    const baseFreq = 900 + speedNorm * 420;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.032);
    const vol = 0.14 + (1 - speedNorm) * 0.08;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.046);

    // Subtle percussive click transient
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'square';
    clickOsc.frequency.setValueAtTime(1650, now);
    clickOsc.frequency.exponentialRampToValueAtTime(520, now + 0.014);
    clickGain.gain.setValueAtTime(0.06, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);
    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.016);
  }

  function playWheelStart() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.22);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  function playClick() {
    playTone(580, 0.045, 'sine', 0.06);
  }

  function playToggle(isOn) {
    if (isOn) {
      playTone(520, 0.055, 'triangle', 0.08);
      setTimeout(() => playTone(760, 0.065, 'triangle', 0.08), 45);
    } else {
      playTone(560, 0.055, 'triangle', 0.07);
      setTimeout(() => playTone(360, 0.065, 'triangle', 0.07), 45);
    }
  }

  function playCardFlip() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufLen = Math.floor(ctx.sampleRate * 0.065);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      d[i] = (Math.random() * 2 - 1) * (1 - i / bufLen) * 0.35;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  }

  function playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, idx === notes.length - 1 ? 0.38 : 0.18, 'triangle', 0.11), idx * 72);
    });
    // Sparkle overtone
    setTimeout(() => playTone(1567.98, 0.25, 'sine', 0.06), 340);
  }

  function playBuzzer() {
    playTone(170, 0.35, 'sawtooth', 0.12);
    setTimeout(() => playTone(140, 0.4, 'sawtooth', 0.1), 160);
  }

  function playBoom() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const bufferSize = ctx.sampleRate * 0.55;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    noise.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    playTone(90, 0.45, 'sine', 0.2);
  }

  // --- Confetti ---
  const confettiCanvas = $('#confetti-canvas');
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  let confettiPieces = [];
  let confettiRaf = null;

  function resizeConfetti() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();

  function launchConfetti(count = 75) {
    if (!confettiCtx) return;
    const colors = ['#f5c542', '#ff5c8a', '#32e6b7', '#9b6dff', '#ff9f43', '#fff9ef'];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.36;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 5 + Math.random() * 11;
      confettiPieces.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 14,
        life: 65 + Math.random() * 45
      });
    }
    if (!confettiRaf) animateConfetti();
  }

  function animateConfetti() {
    if (!confettiCtx) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => p.life > 0);
    confettiPieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.vx *= 0.99;
      p.rot += p.vrot;
      p.life -= 1;
      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rot * Math.PI) / 180);
      confettiCtx.globalAlpha = Math.max(0, Math.min(1, p.life / 30));
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      confettiCtx.restore();
    });
    if (confettiPieces.length > 0) {
      confettiRaf = requestAnimationFrame(animateConfetti);
    } else {
      confettiRaf = null;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  // --- Utilities ---
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function createShuffledDeck(items) {
    let deck = shuffle(items);
    let idx = 0;
    return {
      reset(newItems) {
        deck = shuffle(newItems || items);
        idx = 0;
      },
      next() {
        if (!deck.length) return null;
        if (idx >= deck.length) {
          deck = shuffle(deck);
          idx = 0;
        }
        return deck[idx++];
      },
      progress() {
        if (!deck.length) return '0 / 0';
        const shown = Math.min(idx, deck.length);
        return `${shown} / ${deck.length}`;
      }
    };
  }

  function clearActiveTimers() {
    if (activeTimerId) {
      clearInterval(activeTimerId);
      activeTimerId = null;
    }
    if (activeIntervalId) {
      clearInterval(activeIntervalId);
      activeIntervalId = null;
    }
    if (activeTimeoutId) {
      clearTimeout(activeTimeoutId);
      activeTimeoutId = null;
    }
    if (typeof wheelRafId !== 'undefined' && wheelRafId) {
      cancelAnimationFrame(wheelRafId);
      wheelRafId = null;
      isSpinning = false;
      const hub = $('#wheel-hub');
      if (hub) hub.disabled = selectedIds.size === 0;
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function categoryBadgeHtml(game) {
    const map = {
      classico: { cls: 'badge-classico', icon: '🎉', text: 'Classico' },
      alcolico: { cls: 'badge-alcolico', icon: '🥂', text: 'Alcolico' },
      velocita: { cls: 'badge-velocita', icon: '⚡', text: 'Velocità' },
      mente: { cls: 'badge-mente', icon: '🕵️', text: 'Mente' }
    };
    const info = map[game.category] || { cls: 'badge-meta', icon: '🎲', text: game.categoryLabel };
    let html = `<span class="badge ${info.cls}">${info.icon} ${escapeHtml(info.text)}</span>`;
    if (game.drinking && game.category !== 'alcolico') {
      html += `<span class="badge badge-alcolico">🥂 Drink OK</span>`;
    }
    if (game.physicalCards) {
      html += `<span class="badge badge-carte">🃏 Carte fisiche</span>`;
    }
    return html;
  }

  // --- Navigation & Counters ---
  function updateCounters() {
    const count = selectedIds.size;
    $('#active-count').textContent = count;
    $('#tab-total-badge').textContent = GAMES.length;

    const warn = $('#empty-warning');
    const spinBtn = $('#btn-spin');
    if (count === 0) {
      warn.classList.remove('hidden');
      spinBtn.disabled = true;
      const hub = $('#wheel-hub');
      if (hub) hub.disabled = true;
    } else {
      warn.classList.add('hidden');
      spinBtn.disabled = false;
      const hub = $('#wheel-hub');
      if (hub) hub.disabled = false;
    }

    // Highlight matching quick filter chip
    const allIds = GAMES.map((g) => g.id);
    const soberIds = GAMES.filter((g) => !g.drinking).map((g) => g.id);
    const drinkIds = GAMES.filter((g) => g.drinking).map((g) => g.id);
    const speedIds = GAMES.filter((g) => g.category === 'velocita').map((g) => g.id);

    const sameSet = (arr) =>
      arr.length === selectedIds.size && arr.every((id) => selectedIds.has(id));

    $$('.filter-chip').forEach((chip) => {
      const q = chip.dataset.quick;
      const active =
        (q === 'all' && sameSet(allIds)) ||
        (q === 'sober' && sameSet(soberIds)) ||
        (q === 'drinking' && sameSet(drinkIds)) ||
        (q === 'speed' && sameSet(speedIds));
      chip.classList.toggle('active', active);
    });

    if (typeof drawWheel === 'function') {
      highlightedWheelIdx = -1;
      drawWheel();
    }
  }

  function switchView(viewName) {
    clearActiveTimers();
    if (currentView !== 'game') previousView = currentView;
    currentView = viewName;

    $$('.view').forEach((v) => v.classList.remove('active'));
    const target = $(`#view-${viewName}`);
    if (target) target.classList.add('active');

    const nav = $('#nav-tabs');
    if (viewName === 'game') {
      nav.classList.add('hidden');
    } else {
      nav.classList.remove('hidden');
      $$('.nav-tab').forEach((t) =>
        t.classList.toggle('active', t.dataset.view === viewName)
      );
    }

    if (viewName === 'list') {
      renderGamesList();
    } else if (viewName === 'roulette') {
      drawWheel();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // --- Games List Rendering ---
  function renderGamesList() {
    const grid = $('#games-grid');
    if (!grid) return;

    const filtered = GAMES.filter((g) => {
      if (currentBrowseFilter === 'all') return true;
      if (currentBrowseFilter === 'alcolico') return g.drinking;
      if (currentBrowseFilter === 'carte') return !!g.physicalCards;
      return g.category === currentBrowseFilter;
    });

    grid.innerHTML = filtered
      .map((g) => {
        const checked = selectedIds.has(g.id);
        return `
          <article class="game-card ${checked ? 'selected' : 'disabled'}" data-id="${escapeHtml(g.id)}">
            <div>
              <div class="game-card-top">
                <div class="game-card-icon">${g.emoji}</div>
                <label class="switch" title="${checked ? 'Escludi dalla roulette' : 'Includi nella roulette'}">
                  <input type="checkbox" data-toggle="${escapeHtml(g.id)}" ${checked ? 'checked' : ''} />
                  <span class="slider"></span>
                </label>
              </div>
              <div class="game-card-body">
                <h3>${escapeHtml(g.title)}</h3>
                <p>${escapeHtml(g.tagline)}</p>
                <div class="game-card-badges">
                  ${categoryBadgeHtml(g)}
                </div>
              </div>
            </div>
            <div class="game-card-footer">
              <span class="game-card-meta">👥 ${escapeHtml(g.players)}</span>
              <button class="btn btn-sm btn-secondary" type="button" data-open="${escapeHtml(g.id)}">
                Apri →
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('input[data-toggle]').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const id = e.target.dataset.toggle;
        if (e.target.checked) {
          selectedIds.add(id);
          playToggle(true);
        } else {
          selectedIds.delete(id);
          playToggle(false);
        }
        saveSelectedIds();
        updateCounters();
        const card = e.target.closest('.game-card');
        if (card) {
          card.classList.toggle('selected', e.target.checked);
          card.classList.toggle('disabled', !e.target.checked);
        }
      });
    });

    grid.querySelectorAll('button[data-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const game = GAMES.find((g) => g.id === btn.dataset.open);
        if (game) openGame(game);
      });
    });
  }

  // --- Spinning Wheel (HTML5 Canvas with per-segment ticks & pointer flick) ---
  const WHEEL_PALETTE = [
    '#ff5c8a', // pink
    '#2f3b8f', // deep indigo
    '#f5a623', // gold-amber
    '#14b89a', // mint teal
    '#8b5cf6', // purple
    '#e85d04', // festive orange
    '#2563eb', // electric blue
    '#d946ef'  // magenta
  ];

  let wheelRotation = 0; // radians
  let wheelRafId = null;
  let highlightedWheelIdx = -1;
  let pointerFlickTimeout = null;
  let lightPhase = 0;

  function getActivePool() {
    return GAMES.filter((g) => selectedIds.has(g.id));
  }

  function displayRouletteGame(game) {
    $('#roulette-emoji').textContent = game.emoji;
    $('#roulette-title').textContent = game.title;
    $('#roulette-desc').textContent = game.tagline;
    $('#roulette-meta').innerHTML = categoryBadgeHtml(game);
  }

  function shortWheelLabel(title) {
    const clean = title.replace(/\s*\([^)]*\)\s*/g, '').replace(/[…\.]+$/g, '').trim();
    return clean.length > 15 ? clean.slice(0, 14).trim() + '…' : clean;
  }

  function getSegmentIndexAtPointer(rotation, count) {
    if (count <= 0) return -1;
    const sliceAngle = (Math.PI * 2) / count;
    // Pointer is fixed at top (-PI/2)
    const normalized = ((-Math.PI / 2 - rotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(normalized / sliceAngle) % count;
  }

  function triggerPointerFlick() {
    haptic(7);
    const pointer = $('#wheel-pointer');
    const pill = $('#wheel-live-pill');
    if (pointer) {
      pointer.classList.remove('flick');
      void pointer.offsetWidth;
      pointer.classList.add('flick');
      if (pointerFlickTimeout) clearTimeout(pointerFlickTimeout);
      pointerFlickTimeout = setTimeout(() => pointer.classList.remove('flick'), 70);
    }
    if (pill) {
      pill.classList.remove('bump');
      void pill.offsetWidth;
      pill.classList.add('bump');
      setTimeout(() => pill.classList.remove('bump'), 80);
    }
  }

  function drawWheel() {
    const canvas = $('#wheel-canvas');
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 460;
    if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const outerR = size / 2 - 6;
    const wheelR = outerR - 18;
    const pool = getActivePool();

    // Outer golden rim
    const rimGrad = ctx.createRadialGradient(cx, cy, wheelR, cx, cy, outerR);
    rimGrad.addColorStop(0, '#4f3a12');
    rimGrad.addColorStop(0.5, '#f5c542');
    rimGrad.addColorStop(1, '#ffe58f');
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.fillStyle = rimGrad;
    ctx.fill();

    // Empty wheel state
    if (pool.length === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, wheelR, 0, Math.PI * 2);
      ctx.fillStyle = '#14193a';
      ctx.fill();
      ctx.fillStyle = '#b8c0e0';
      ctx.font = '700 18px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Nessun gioco attivo', cx, cy - 12);
      ctx.font = '600 13px Plus Jakarta Sans, sans-serif';
      ctx.fillText('Attivane almeno uno in Lista Giochi', cx, cy + 16);
      return;
    }

    const sliceAngle = (Math.PI * 2) / pool.length;

    // Draw wedges
    pool.forEach((game, i) => {
      const start = wheelRotation + i * sliceAngle;
      const end = start + sliceAngle;
      const isWinner = i === highlightedWheelIdx;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, wheelR, start, end);
      ctx.closePath();

      let baseColor = WHEEL_PALETTE[i % WHEEL_PALETTE.length];
      // Prevent adjacent identical color when count % palette === 1
      if (i === pool.length - 1 && pool.length > 1 && baseColor === WHEEL_PALETTE[0]) {
        baseColor = '#0ea5e9';
      }
      ctx.fillStyle = isWinner ? '#ffe066' : baseColor;
      ctx.fill();

      // Subtle inner sheen
      const g = ctx.createRadialGradient(cx, cy, wheelR * 0.2, cx, cy, wheelR);
      g.addColorStop(0, 'rgba(0,0,0,0.22)');
      g.addColorStop(0.6, 'rgba(255,255,255,0.06)');
      g.addColorStop(1, isWinner ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.16)');
      ctx.fillStyle = g;
      ctx.fill();

      // Divider line
      ctx.strokeStyle = isWinner ? '#ffffff' : 'rgba(255, 245, 214, 0.55)';
      ctx.lineWidth = isWinner ? 3 : 1.6;
      ctx.stroke();

      // Draw emoji + text rotated along slice
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      const showText = pool.length <= 22;
      const fontSize = pool.length > 16 ? 11.5 : pool.length > 10 ? 13 : 15;
      const emojiSize = pool.length > 16 ? 16 : pool.length > 10 ? 19 : 22;

      if (showText) {
        ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillStyle = isWinner ? '#181104' : '#fffaf0';
        if (!isWinner) {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
          ctx.shadowBlur = 4;
        }
        ctx.fillText(shortWheelLabel(game.title), wheelR - 38, 0);
      }
      ctx.shadowBlur = 0;
      ctx.font = `${emojiSize}px serif`;
      ctx.textAlign = 'center';
      ctx.fillText(game.emoji, wheelR - 20, 1);
      ctx.restore();
    });

    // Rim bulbs & pegs at segment dividers
    const bulbCount = pool.length;
    for (let i = 0; i < bulbCount; i++) {
      const angle = wheelRotation + i * sliceAngle;
      const bx = cx + Math.cos(angle) * (wheelR + 9);
      const by = cy + Math.sin(angle) * (wheelR + 9);
      const lit = (i + lightPhase) % 2 === 0;
      ctx.beginPath();
      ctx.arc(bx, by, isSpinning ? 4.4 : 3.8, 0, Math.PI * 2);
      ctx.fillStyle = lit ? '#fffef0' : '#ff9f43';
      ctx.fill();
      if (lit) {
        ctx.beginPath();
        ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 232, 130, 0.35)';
        ctx.fill();
      }
    }

    // Inner center ring shadow around hub button
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(9, 12, 34, 0.6)';
    ctx.fill();
  }

  function spinRoulette(excludeId = null) {
    if (isSpinning) return;
    const pool = getActivePool();
    if (pool.length === 0) {
      showToast('Attiva almeno un gioco dalla lista!');
      return;
    }

    // Choose winner fairly (avoid immediate repeat when possible)
    let winnerIdx = Math.floor(Math.random() * pool.length);
    if (excludeId && pool.length > 1 && pool[winnerIdx].id === excludeId) {
      winnerIdx = (winnerIdx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    }
    const winner = pool[winnerIdx];
    const sliceAngle = (Math.PI * 2) / pool.length;

    // Target angle places pointer (-PI/2) inside winnerIdx with a subtle natural offset
    const offsetWithinSlice = (0.2 + Math.random() * 0.6) * sliceAngle;
    const desiredMod = ((-Math.PI / 2 - (winnerIdx * sliceAngle + offsetWithinSlice)) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const currentMod = ((wheelRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let deltaToTarget = desiredMod - currentMod;
    if (deltaToTarget < 0) deltaToTarget += Math.PI * 2;

    const extraTurns = (5 + Math.floor(Math.random() * 3)) * Math.PI * 2;
    const startRotation = wheelRotation;
    const totalDelta = extraTurns + deltaToTarget;
    const duration = 4200 + Math.random() * 700;

    isSpinning = true;
    highlightedWheelIdx = -1;
    const frame = $('#roulette-frame');
    const spinBtn = $('#btn-spin');
    const hub = $('#wheel-hub');
    const winnerActions = $('#winner-actions');

    frame.classList.add('hidden');
    frame.classList.remove('winner');
    winnerActions.classList.add('hidden');
    spinBtn.classList.add('hidden');
    if (hub) hub.disabled = true;

    unlockAudio();
    playWheelStart();

    let lastIdx = getSegmentIndexAtPointer(wheelRotation, pool.length);
    let lastBulbSwitch = 0;
    const startTime = performance.now();

    function animate(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth realistic wheel deceleration
      const eased = 1 - Math.pow(1 - t, 4.1);
      wheelRotation = startRotation + totalDelta * eased;

      // Chase rim bulbs faster at start, slower near end
      if (now - lastBulbSwitch > 90 + t * 220) {
        lightPhase = (lightPhase + 1) % 2;
        lastBulbSwitch = now;
      }

      const currentIdx = getSegmentIndexAtPointer(wheelRotation, pool.length);
      if (currentIdx !== lastIdx && currentIdx >= 0) {
        lastIdx = currentIdx;
        const speedNorm = Math.max(0, 1 - t);
        playWheelTick(speedNorm);
        triggerPointerFlick();
        const passing = pool[currentIdx];
        if (passing) {
          $('#wheel-live-emoji').textContent = passing.emoji;
          $('#wheel-live-name').textContent = passing.title;
        }
      }

      drawWheel();

      if (t < 1) {
        wheelRafId = requestAnimationFrame(animate);
      } else {
        wheelRafId = null;
        isSpinning = false;
        highlightedWheelIdx = winnerIdx;
        lastWinner = winner;
        drawWheel();

        $('#wheel-live-emoji').textContent = winner.emoji;
        $('#wheel-live-name').textContent = winner.title;

        displayRouletteGame(winner);
        frame.classList.remove('hidden');
        frame.classList.add('winner');
        winnerActions.classList.remove('hidden');
        if (hub) hub.disabled = false;

        playWin();
        launchConfetti(95);
      }
    }

    wheelRafId = requestAnimationFrame(animate);
  }

  // --- Open Game & Mount Minigame ---
  function openGame(game) {
    clearActiveTimers();
    currentGame = game;
    $('#game-emoji').textContent = game.emoji;
    $('#game-title').textContent = game.title;
    $('#game-tagline').textContent = game.tagline;
    $('#game-badges').innerHTML = `
      ${categoryBadgeHtml(game)}
      <span class="badge badge-meta">👥 ${escapeHtml(game.players)}</span>
    `;
    $('#game-materials').textContent = `🎒 ${game.materials}`;
    $('#game-steps').innerHTML = game.instructions
      .map((s) => `<li>${escapeHtml(s)}</li>`)
      .join('');

    const twistBox = $('#game-twist-box');
    if (game.drinkTwist) {
      twistBox.classList.remove('hidden');
      $('#game-twist-text').textContent = game.drinkTwist;
    } else {
      twistBox.classList.add('hidden');
    }

    $('#instructions-card').classList.remove('collapsed');
    $('#btn-toggle-instructions').textContent = '📖 Nascondi regole';

    switchView('game');
    mountMinigame(game, $('#minigame-area'));
  }

  // Reusable visual timer widget
  function createTimerWidget(container, seconds, label = 'Timer') {
    let remaining = seconds;
    container.innerHTML = `
      <div class="timer-widget">
        <div class="timer-display" data-timer-display>${seconds}s</div>
        <div class="timer-bar-bg">
          <div class="timer-bar-fill" data-timer-fill style="width:100%"></div>
        </div>
        <div class="mg-actions">
          <button class="btn btn-cyan btn-sm" type="button" data-timer-start>⏱️ Avvia ${seconds}s</button>
          <button class="btn btn-secondary btn-sm" type="button" data-timer-reset>↺ Reset</button>
        </div>
      </div>
    `;

    const display = container.querySelector('[data-timer-display]');
    const fill = container.querySelector('[data-timer-fill]');
    const startBtn = container.querySelector('[data-timer-start]');
    const resetBtn = container.querySelector('[data-timer-reset]');

    function stop() {
      if (activeTimerId) {
        clearInterval(activeTimerId);
        activeTimerId = null;
      }
      startBtn.textContent = remaining === seconds ? `⏱️ Avvia ${seconds}s` : '▶️ Riprendi';
    }

    function reset() {
      stop();
      remaining = seconds;
      display.textContent = `${seconds}s`;
      display.classList.remove('urgent');
      fill.classList.remove('urgent');
      fill.style.width = '100%';
      startBtn.textContent = `⏱️ Avvia ${seconds}s`;
    }

    startBtn.addEventListener('click', () => {
      if (activeTimerId) {
        stop();
        return;
      }
      if (remaining <= 0) reset();
      startBtn.textContent = '⏸️ Pausa';
      activeTimerId = setInterval(() => {
        remaining -= 1;
        if (remaining < 0) remaining = 0;
        display.textContent = `${remaining}s`;
        const pct = (remaining / seconds) * 100;
        fill.style.width = `${pct}%`;

        const urgent = remaining <= Math.min(5, Math.ceil(seconds * 0.3));
        display.classList.toggle('urgent', urgent);
        fill.classList.toggle('urgent', urgent);

        if (remaining === 0) {
          stop();
          display.textContent = 'STOP! 🔔';
          playBuzzer();
          startBtn.textContent = `⏱️ Riavvia ${seconds}s`;
        } else if (urgent) {
          playTick(880);
        } else if (seconds <= 15) {
          playTick(620);
        }
      }, 1000);
    });

    resetBtn.addEventListener('click', reset);

    return { reset, stop };
  }

  // --- Mount Specific Minigame Engines ---
  function mountMinigame(game, root) {
    clearActiveTimers();
    root.innerHTML = '';

    switch (game.engine) {
      case 'deck_secret':
        mountDeckEngine(game, root, true);
        break;
      case 'deck_open':
        mountDeckEngine(game, root, false);
        break;
      case 'tabu':
        mountTabuEngine(game, root);
        break;
      case 'likely':
        mountLikelyEngine(game, root);
        break;
      case 'bomb':
        mountBombEngine(game, root);
        break;
      case 'truth_dare':
        mountTruthDareEngine(game, root);
        break;
      case 'kings_cup':
        mountKingsCupEngine(root);
        break;
      case 'impostor':
        mountImpostorEngine(game, root);
        break;
      case 'vs':
        mountVsEngine(game, root);
        break;
      case 'dice':
        mountDiceEngine(game, root);
        break;
      case 'forbidden_word':
        mountForbiddenWordEngine(game, root);
        break;
      case 'truth_lie':
        mountTruthLieEngine(game, root);
        break;
      case 'chain':
        mountChainEngine(game, root);
        break;
      case 'three_words':
        mountThreeWordsEngine(game, root);
        break;
      case 'dual_combo':
        mountDualComboEngine(game, root);
        break;
      case 'lupus':
        mountLupusEngine(root);
        break;
      case 'card_companion':
        mountDeckEngine(game, root, false);
        break;
      case 'bus_companion':
        mountBusCompanionEngine(root);
        break;
      default:
        root.innerHTML = `<p class="muted">Minigame pronto!</p>`;
    }
  }

  // 1. Deck Engine (Secret for Mimo/Indovina Chi Sono, Open for Non Ho Mai / 5s / Canta / Propositi)
  function mountDeckEngine(game, root, isSecret) {
    const hasCats = Array.isArray(game.categories) && game.categories.length > 0;
    let activeCat = hasCats ? game.categories[0] : 'Tutto';
    let revealed = !isSecret;

    function getFilteredItems() {
      if (!hasCats || activeCat === 'Tutto') return game.items;
      return game.items.filter((i) => i.cat === activeCat);
    }

    const deck = createShuffledDeck(getFilteredItems());
    let currentCard = deck.next();

    root.innerHTML = `
      ${
        hasCats
          ? `<div class="mg-toolbar" data-cats>
              ${game.categories
                .map(
                  (c) =>
                    `<button class="mg-pill ${c === activeCat ? 'active' : ''}" type="button" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
                )
                .join('')}
            </div>`
          : ''
      }
      <div class="mg-card pop" data-card-box></div>
      ${game.timerSeconds ? `<div data-timer-mount></div>` : ''}
      <div class="mg-actions">
        ${
          isSecret
            ? `<button class="btn btn-secondary btn-md" type="button" data-toggle-peek>🙈 Nascondi</button>`
            : ''
        }
        <button class="btn btn-gold btn-lg" type="button" data-next>
          ✨ Prossima carta
        </button>
      </div>
      <div class="mg-counter" data-counter>${deck.progress()}</div>
    `;

    const cardBox = root.querySelector('[data-card-box]');
    const counter = root.querySelector('[data-counter]');
    const peekBtn = root.querySelector('[data-toggle-peek]');
    const timerMount = root.querySelector('[data-timer-mount]');
    const timerCtrl =
      timerMount && game.timerSeconds
        ? createTimerWidget(timerMount, game.timerSeconds)
        : null;

    function renderCard() {
      if (!currentCard) return;
      cardBox.classList.remove('pop');
      void cardBox.offsetWidth;
      cardBox.classList.add('pop');

      if (isSecret && !revealed) {
        cardBox.innerHTML = `
          <div class="mg-hidden-cover" data-reveal-tap>
            <strong>👀 Tocca per scoprire</strong>
            <span class="muted">Assicurati che gli altri non stiano guardando!</span>
          </div>
        `;
        cardBox.querySelector('[data-reveal-tap]').addEventListener('click', () => {
          revealed = true;
          playTick(760);
          renderCard();
        });
        if (peekBtn) peekBtn.textContent = '👀 Mostra carta';
      } else {
        const isLong = currentCard.text.length > 34;
        cardBox.innerHTML = `
          <div class="mg-card-label">${escapeHtml(currentCard.cat || game.deckLabel || 'Carta')}</div>
          <div class="${isLong ? 'mg-main-sentence' : 'mg-main-word'}">${escapeHtml(currentCard.text)}</div>
        `;
        if (peekBtn) peekBtn.textContent = '🙈 Nascondi';
      }
      counter.textContent = `Carta ${deck.progress()}`;
    }

    if (peekBtn) {
      peekBtn.addEventListener('click', () => {
        revealed = !revealed;
        playTick(revealed ? 760 : 480);
        renderCard();
      });
    }

    root.querySelector('[data-next]').addEventListener('click', () => {
      currentCard = deck.next();
      revealed = !isSecret;
      if (timerCtrl) timerCtrl.reset();
      playTick(680);
      renderCard();
    });

    if (hasCats) {
      root.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.cat;
          root.querySelectorAll('[data-cat]').forEach((b) =>
            b.classList.toggle('active', b === btn)
          );
          deck.reset(getFilteredItems());
          currentCard = deck.next();
          revealed = !isSecret;
          if (timerCtrl) timerCtrl.reset();
          playTick(600);
          renderCard();
        });
      });
    }

    renderCard();
  }

  // 2. Tabù Engine
  function mountTabuEngine(game, root) {
    const deck = createShuffledDeck(game.items);
    let current = deck.next();
    let revealed = false;

    root.innerHTML = `
      <div class="mg-card pop" data-card-box></div>
      <div data-timer-mount></div>
      <div class="mg-actions">
        <button class="btn btn-secondary btn-md" type="button" data-peek>👀 Mostra</button>
        <button class="btn btn-gold btn-lg" type="button" data-next>✨ Prossima parola</button>
      </div>
      <div class="mg-counter" data-counter></div>
    `;

    const cardBox = root.querySelector('[data-card-box]');
    const peekBtn = root.querySelector('[data-peek]');
    const counter = root.querySelector('[data-counter]');
    const timerCtrl = createTimerWidget(root.querySelector('[data-timer-mount]'), game.timerSeconds || 45);

    function render() {
      cardBox.classList.remove('pop');
      void cardBox.offsetWidth;
      cardBox.classList.add('pop');

      if (!revealed) {
        cardBox.innerHTML = `
          <div class="mg-hidden-cover" data-tap-reveal>
            <strong>🚫 Tocca per vedere la carta Tabù</strong>
            <span class="muted">Solo chi descrive deve guardare!</span>
          </div>
        `;
        cardBox.querySelector('[data-tap-reveal]').addEventListener('click', () => {
          revealed = true;
          playTick(760);
          render();
        });
        peekBtn.textContent = '👀 Mostra carta';
      } else {
        cardBox.innerHTML = `
          <div class="mg-card-label">Fai indovinare</div>
          <div class="mg-main-word">${escapeHtml(current.word)}</div>
          <div class="mg-sub">Vietato dire:</div>
          <ul class="tabu-list">
            ${current.forbidden.map((f) => `<li>🚫 ${escapeHtml(f)}</li>`).join('')}
          </ul>
        `;
        peekBtn.textContent = '🙈 Nascondi';
      }
      counter.textContent = `Carta ${deck.progress()}`;
    }

    peekBtn.addEventListener('click', () => {
      revealed = !revealed;
      playTick(revealed ? 760 : 480);
      render();
    });

    root.querySelector('[data-next]').addEventListener('click', () => {
      current = deck.next();
      revealed = true;
      timerCtrl.reset();
      playTick(680);
      render();
    });

    render();
  }
  // 3. Chi è più probabile che...
  function mountLikelyEngine(game, root) {
    const deck = createShuffledDeck(game.items);
    let current = deck.next();

    root.innerHTML = `
      <div class="mg-card pop" data-card-box>
        <div class="mg-card-label">Chi è più probabile che…</div>
        <div class="mg-main-sentence" data-text></div>
      </div>
      <div class="countdown-flash" data-flash></div>
      <div class="mg-actions">
        <button class="btn btn-primary btn-lg" type="button" data-count>👉 3… 2… 1… PUNTA!</button>
        <button class="btn btn-gold btn-lg" type="button" data-next>✨ Prossima</button>
      </div>
      <div class="mg-counter" data-counter></div>
    `;

    const textEl = root.querySelector('[data-text]');
    const flashEl = root.querySelector('[data-flash]');
    const counter = root.querySelector('[data-counter]');
    const cardBox = root.querySelector('[data-card-box]');

    function render() {
      cardBox.classList.remove('pop');
      void cardBox.offsetWidth;
      cardBox.classList.add('pop');
      textEl.textContent = current;
      flashEl.textContent = '';
      counter.textContent = `Domanda ${deck.progress()}`;
    }

    root.querySelector('[data-count]').addEventListener('click', () => {
      if (activeIntervalId) clearInterval(activeIntervalId);
      let n = 3;
      flashEl.textContent = `${n}…`;
      playTick(600);
      activeIntervalId = setInterval(() => {
        n -= 1;
        if (n > 0) {
          flashEl.textContent = `${n}…`;
          playTick(600 + (3 - n) * 120);
        } else {
          clearInterval(activeIntervalId);
          activeIntervalId = null;
          flashEl.textContent = 'PUNTA! 👉';
          playWin();
        }
      }, 700);
    });

    root.querySelector('[data-next]').addEventListener('click', () => {
      if (activeIntervalId) {
        clearInterval(activeIntervalId);
        activeIntervalId = null;
      }
      current = deck.next();
      playTick(680);
      render();
    });

    render();
  }
  // 4. La Bomba
  function mountBombEngine(game, root) {
    const deck = createShuffledDeck(game.items);
    let armed = false;
    let currentCat = deck.next();

    root.innerHTML = `
      <div class="mg-card pop">
        <div class="bomb-orb" data-orb>💣</div>
        <div class="mg-card-label">Categoria</div>
        <div class="mg-main-sentence" data-cat>${escapeHtml(currentCat)}</div>
        <p class="mg-sub" data-status>Premi "Accendi la miccia" e passa il telefono!</p>
      </div>
      <div class="mg-actions">
        <button class="btn btn-danger btn-lg" type="button" data-arm>🔥 Accendi la miccia!</button>
        <button class="btn btn-secondary btn-md" type="button" data-next-cat>🔄 Cambia categoria</button>
      </div>
    `;

    const orb = root.querySelector('[data-orb]');
    const catEl = root.querySelector('[data-cat]');
    const statusEl = root.querySelector('[data-status]');
    const armBtn = root.querySelector('[data-arm]');
    const nextBtn = root.querySelector('[data-next-cat]');

    function armBomb() {
      clearActiveTimers();
      armed = true;
      orb.classList.remove('exploded');
      orb.classList.add('active');
      orb.textContent = '💣';
      statusEl.textContent = '🔥 Tic-tac… parla e PASSA IL TELEFONO!';
      armBtn.textContent = '⏹️ Disinnesca';
      nextBtn.disabled = true;

      const fuseMs = 14000 + Math.random() * 24000;
      const start = Date.now();

      function tick() {
        if (!armed) return;
        const elapsed = Date.now() - start;
        const ratio = elapsed / fuseMs;
        if (ratio >= 1) {
          armed = false;
          orb.classList.remove('active');
          orb.classList.add('exploded');
          orb.textContent = '💥';
          statusEl.textContent = '💥 BOOM! Chi ce l’ha in mano beve un sorso!';
          armBtn.textContent = '🔥 Nuovo round';
          nextBtn.disabled = false;
          playBoom();
          launchConfetti(60);
          return;
        }
        const interval = Math.max(170, 750 - ratio * 580);
        playTick(ratio > 0.7 ? 920 : 620);
        activeTimeoutId = setTimeout(tick, interval);
      }

      tick();
    }

    armBtn.addEventListener('click', () => {
      if (armed) {
        armed = false;
        clearActiveTimers();
        orb.classList.remove('active');
        orb.textContent = '💣';
        statusEl.textContent = 'Miccia disinnescata. Pronto per un nuovo round!';
        armBtn.textContent = '🔥 Accendi la miccia!';
        nextBtn.disabled = false;
      } else {
        currentCat = deck.next();
        catEl.textContent = currentCat;
        armBomb();
      }
    });

    nextBtn.addEventListener('click', () => {
      currentCat = deck.next();
      catEl.textContent = currentCat;
      orb.classList.remove('exploded');
      orb.textContent = '💣';
      statusEl.textContent = 'Nuova categoria pronta!';
      playTick(680);
    });
  }

  // 5. Obbligo o Verità
  function mountTruthDareEngine(game, root) {
    let intensity = 'Tutto';
    const filter = (arr) =>
      intensity === 'Tutto' ? arr : arr.filter((i) => i.cat === intensity);

    const truthDeck = createShuffledDeck(filter(game.truths));
    const dareDeck = createShuffledDeck(filter(game.dares));

    root.innerHTML = `
      <div class="mg-toolbar">
        <button class="mg-pill active" data-int="Tutto" type="button">Tutto</button>
        <button class="mg-pill" data-int="Soft" type="button">😊 Soft</button>
        <button class="mg-pill" data-int="Festa" type="button">🔥 Festa</button>
      </div>
      <div class="mg-card pop" data-card>
        <div class="mg-card-label">Tocca la tua scelta</div>
        <div class="mg-main-word">Verità o Obbligo?</div>
      </div>
      <div class="mg-actions">
        <button class="btn btn-cyan btn-lg" type="button" data-truth>🤔 VERITÀ</button>
        <button class="btn btn-primary btn-lg" type="button" data-dare>🔥 OBBLIGO</button>
      </div>
    `;

    const card = root.querySelector('[data-card]');

    function show(type, item) {
      card.classList.remove('pop');
      void card.offsetWidth;
      card.classList.add('pop');
      const label = type === 'truth' ? `🤔 Verità • ${item.cat}` : `🔥 Obbligo • ${item.cat}`;
      card.innerHTML = `
        <div class="mg-card-label">${escapeHtml(label)}</div>
        <div class="mg-main-sentence">${escapeHtml(item.text)}</div>
      `;
      playTick(type === 'truth' ? 640 : 780);
    }

    root.querySelectorAll('[data-int]').forEach((btn) => {
      btn.addEventListener('click', () => {
        intensity = btn.dataset.int;
        root.querySelectorAll('[data-int]').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        truthDeck.reset(filter(game.truths));
        dareDeck.reset(filter(game.dares));
        playTick(560);
      });
    });

    root.querySelector('[data-truth]').addEventListener('click', () => show('truth', truthDeck.next()));
    root.querySelector('[data-dare]').addEventListener('click', () => show('dare', dareDeck.next()));
  }

  // 6. King's Cup (52-card deck)
  function mountKingsCupEngine(root) {
    const suits = [
      { sym: '♠', red: false },
      { sym: '♥', red: true },
      { sym: '♦', red: true },
      { sym: '♣', red: false }
    ];
    const ranks = [
      { r: 'A', title: 'CASCATA', desc: 'Tutti iniziano a bere insieme. Nessuno si ferma finché non si ferma chi ha pescato l’Asso (e così a giro)!' },
      { r: '2', title: 'DAI 2', desc: 'Scegli una persona che deve bere 2 sorsi (o due persone da 1 sorso).' },
      { r: '3', title: 'BEVI TU', desc: 'Brindisi personale: prendi un sorso!' },
      { r: '4', title: 'SIGNORE', desc: 'Bevono tutte le ragazze al tavolo!' },
      { r: '5', title: 'SIGNORI', desc: 'Bevono tutti i ragazzi al tavolo!' },
      { r: '6', title: 'REGOLA', desc: 'Inventa una regola valida finché non esce un altro 6 (es. bere con la sinistra, chiamarsi "Maestà"...).' },
      { r: '7', title: 'CIELO!', desc: 'Tutti devono alzare le mani in alto: l’ultimo a farlo beve!' },
      { r: '8', title: 'COMPAGNO', desc: 'Scegli un compagno di brindisi: ogni volta che bevi tu, beve anche lui (o lei)!' },
      { r: '9', title: 'RIMA', desc: 'Dì una parola: a giro ognuno dice una rima. Chi sbaglia o si ripete beve!' },
      { r: '10', title: 'CATEGORIE', desc: 'Scegli una categoria (es. marche di auto). A giro dite un elemento: chi si blocca beve!' },
      { r: 'J', title: 'NON HO MAI', desc: 'Dì una frase "Non ho mai...": chi l’ha fatta beve!' },
      { r: 'Q', title: 'DOMANDE', desc: 'Fai una domanda a qualcuno: deve rispondere con un’altra domanda. Chi ride o risponde normalmente beve!' },
      { r: 'K', title: 'CALICE DEL RE', desc: 'Fai un brindisi solenne e versa un goccio simbolico o fai bere tutti insieme per Capodanno!' }
    ];

    function buildDeck() {
      const cards = [];
      suits.forEach((s) => ranks.forEach((rk) => cards.push({ ...s, ...rk })));
      return shuffle(cards);
    }

    let deck = buildDeck();

    root.innerHTML = `
      <div data-card-slot>
        <div class="playing-card playing-card-back">👑</div>
      </div>
      <div class="mg-card" data-rule-box>
        <div class="mg-card-label">Mazzo di Capodanno</div>
        <div class="mg-main-sentence">Tocca "Pesca Carta" per iniziare!</div>
      </div>
      <div class="mg-actions">
        <button class="btn btn-gold btn-lg" type="button" data-draw>🃏 Pesca Carta</button>
        <button class="btn btn-secondary btn-md" type="button" data-reset>↺ Mescola mazzo</button>
      </div>
      <div class="mg-counter" data-counter>52 carte rimaste</div>
    `;

    const slot = root.querySelector('[data-card-slot]');
    const ruleBox = root.querySelector('[data-rule-box]');
    const counter = root.querySelector('[data-counter]');

    function draw() {
      if (deck.length === 0) {
        deck = buildDeck();
        showToast('Mazzo finito e rimescolato! 🔄');
      }
      const c = deck.pop();
      slot.innerHTML = `
        <div class="playing-card ${c.red ? 'red' : ''} pop">
          <div class="playing-card-corner"><span>${c.r}</span><span>${c.sym}</span></div>
          <div class="playing-card-center">${c.sym}</div>
          <div class="playing-card-corner bottom"><span>${c.r}</span><span>${c.sym}</span></div>
        </div>
      `;
      ruleBox.classList.remove('pop');
      void ruleBox.offsetWidth;
      ruleBox.classList.add('pop');
      ruleBox.innerHTML = `
        <div class="mg-card-label">${c.r}${c.sym} • Regola</div>
        <div class="mg-main-word" style="font-size:1.75rem">${escapeHtml(c.title)}</div>
        <p class="mg-sub">${escapeHtml(c.desc)}</p>
      `;
      counter.textContent = `${deck.length} carte rimaste`;
      playTick(c.r === 'K' ? 880 : 660);
      if (c.r === 'K') launchConfetti(45);
    }

    root.querySelector('[data-draw]').addEventListener('click', draw);
    root.querySelector('[data-reset]').addEventListener('click', () => {
      deck = buildDeck();
      slot.innerHTML = `<div class="playing-card playing-card-back">👑</div>`;
      ruleBox.innerHTML = `
        <div class="mg-card-label">Mazzo mescolato</div>
        <div class="mg-main-sentence">Pronto per pescare!</div>
      `;
      counter.textContent = '52 carte rimaste';
      playTick(540);
    });
  }

  // 7. L'Impostore (Pass-the-phone social deduction)
  function mountImpostorEngine(game, root) {
    let playerCount = 5;
    let phase = 'setup'; // setup | reveal | hidden | discuss
    let currentIdx = 0;
    let impostorIdx = 0;
    const deck = createShuffledDeck(game.items);
    let secret = null;

    function render() {
      if (phase === 'setup') {
        root.innerHTML = `
          <div class="mg-card">
            <div class="mg-card-label">Quanti giocatori?</div>
            <div style="margin: 14px 0;">
              <div class="player-counter">
                <button class="btn btn-secondary btn-sm" type="button" data-dec>−</button>
                <strong>${playerCount}</strong>
                <button class="btn btn-secondary btn-sm" type="button" data-inc>+</button>
              </div>
            </div>
            <p class="mg-sub">Ci sarà 1 impostore nascosto tra di voi.</p>
          </div>
          <div class="mg-actions">
            <button class="btn btn-gold btn-lg" type="button" data-start>🕵️ Inizia Partita</button>
          </div>
        `;
        root.querySelector('[data-dec]').addEventListener('click', () => {
          if (playerCount > 3) {
            playerCount -= 1;
            render();
          }
        });
        root.querySelector('[data-inc]').addEventListener('click', () => {
          if (playerCount < 12) {
            playerCount += 1;
            render();
          }
        });
        root.querySelector('[data-start]').addEventListener('click', () => {
          secret = deck.next();
          impostorIdx = Math.floor(Math.random() * playerCount);
          currentIdx = 0;
          phase = 'hidden';
          playTick(700);
          render();
        });
      } else if (phase === 'hidden') {
        root.innerHTML = `
          <div class="mg-card pop">
            <div class="mg-card-label">Giocatore ${currentIdx + 1} di ${playerCount}</div>
            <div class="mg-hidden-cover" data-show-role>
              <strong>📲 Passa il telefono al Giocatore ${currentIdx + 1}</strong>
              <span class="muted">Tocca qui quando sei pronto a vedere il tuo ruolo</span>
            </div>
          </div>
        `;
        root.querySelector('[data-show-role]').addEventListener('click', () => {
          phase = 'reveal';
          playTick(780);
          render();
        });
      } else if (phase === 'reveal') {
        const isImp = currentIdx === impostorIdx;
        root.innerHTML = `
          <div class="mg-card pop">
            <div class="mg-card-label">Giocatore ${currentIdx + 1}</div>
            ${
              isImp
                ? `<div class="mg-main-word" style="color: var(--danger);">🕵️ SEI L'IMPOSTORE!</div>
                   <p class="mg-sub">Categoria: <strong>${escapeHtml(secret.cat)}</strong><br/>Fingi di conoscere la parola e non farti scoprire!</p>`
                : `<div class="mg-main-word" style="color: var(--cyan);">${escapeHtml(secret.word)}</div>
                   <p class="mg-sub">Categoria: ${escapeHtml(secret.cat)}<br/>Dì un indizio senza essere troppo ovvio!</p>`
            }
          </div>
          <div class="mg-actions">
            <button class="btn btn-gold btn-lg" type="button" data-next-player>
              ${currentIdx + 1 < playerCount ? '🙈 Nascondi e passa' : '🗣️ Tutti pronti: Discutete!'}
            </button>
          </div>
        `;
        root.querySelector('[data-next-player]').addEventListener('click', () => {
          if (currentIdx + 1 < playerCount) {
            currentIdx += 1;
            phase = 'hidden';
          } else {
            phase = 'discuss';
            playWin();
          }
          render();
        });
      } else if (phase === 'discuss') {
        root.innerHTML = `
          <div class="mg-card pop">
            <div class="mg-card-label">Fase discussione</div>
            <div class="mg-main-sentence">Dite a turno UNA parola legata alla parola segreta, poi votate chi è l'impostore!</div>
            <div data-solution style="margin-top: 14px;"></div>
          </div>
          <div class="mg-actions">
            <button class="btn btn-secondary btn-md" type="button" data-reveal-sol>👁️ Rivela la soluzione</button>
            <button class="btn btn-gold btn-lg" type="button" data-new-round>🔄 Nuovo round</button>
          </div>
        `;
        root.querySelector('[data-reveal-sol]').addEventListener('click', (e) => {
          root.querySelector('[data-solution]').innerHTML = `
            <p class="mg-sub">Parola segreta: <strong style="color:var(--gold-bright)">${escapeHtml(secret.word)}</strong><br/>
            L'impostore era il <strong style="color:var(--danger)">Giocatore ${impostorIdx + 1}</strong>!</p>
          `;
          e.target.disabled = true;
          playWin();
        });
        root.querySelector('[data-new-round]').addEventListener('click', () => {
          phase = 'setup';
          render();
        });
      }
    }

    render();
  }
  // 8. Questo o Quello (VS)
  function mountVsEngine(game, root) {
    const deck = createShuffledDeck(game.items);
    let current = deck.next();

    root.innerHTML = `
      <div class="vs-grid pop" data-vs-grid>
        <div class="vs-option" data-a></div>
        <div class="vs-badge">O</div>
        <div class="vs-option b" data-b></div>
      </div>
      <div class="countdown-flash" data-flash></div>
      <div class="mg-actions">
        <button class="btn btn-primary btn-lg" type="button" data-count>🎯 3… 2… 1… VOTA!</button>
        <button class="btn btn-gold btn-lg" type="button" data-next>✨ Prossimo dilemma</button>
      </div>
      <div class="mg-counter" data-counter></div>
    `;

    const grid = root.querySelector('[data-vs-grid]');
    const aEl = root.querySelector('[data-a]');
    const bEl = root.querySelector('[data-b]');
    const flash = root.querySelector('[data-flash]');
    const counter = root.querySelector('[data-counter]');

    function render() {
      grid.classList.remove('pop');
      void grid.offsetWidth;
      grid.classList.add('pop');
      aEl.textContent = current.a;
      bEl.textContent = current.b;
      flash.textContent = '';
      counter.textContent = `Dilemma ${deck.progress()}`;
    }

    root.querySelector('[data-count]').addEventListener('click', () => {
      if (activeIntervalId) clearInterval(activeIntervalId);
      let n = 3;
      flash.textContent = `${n}…`;
      playTick(600);
      activeIntervalId = setInterval(() => {
        n -= 1;
        if (n > 0) {
          flash.textContent = `${n}…`;
          playTick(700);
        } else {
          clearInterval(activeIntervalId);
          activeIntervalId = null;
          flash.textContent = 'VOTA! ✋';
          playWin();
        }
      }, 650);
    });

    root.querySelector('[data-next]').addEventListener('click', () => {
      if (activeIntervalId) {
        clearInterval(activeIntervalId);
        activeIntervalId = null;
      }
      current = deck.next();
      playTick(680);
      render();
    });

    render();
  }
  // 9. Dado dei Brindisi
  function mountDiceEngine(game, root) {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    root.innerHTML = `
      <div class="dice-row">
        <div class="die-box" data-die-a>
          <div class="mg-card-label">Dado Azione</div>
          <div class="mg-main-sentence" data-val-a>Pronto?</div>
        </div>
        <div class="die-box pink" data-die-b>
          <div class="mg-card-label">Dado Twist</div>
          <div class="mg-main-sentence" data-val-b>Lancia!</div>
        </div>
      </div>
      <div class="mg-actions">
        <button class="btn btn-gold btn-xl" type="button" data-roll>🎲 LANCIA I DADI</button>
      </div>
    `;

    const boxA = root.querySelector('[data-die-a]');
    const boxB = root.querySelector('[data-die-b]');
    const valA = root.querySelector('[data-val-a]');
    const valB = root.querySelector('[data-val-b]');

    root.querySelector('[data-roll]').addEventListener('click', () => {
      if (activeIntervalId) return;
      boxA.classList.add('rolling');
      boxB.classList.add('rolling');
      let ticks = 0;
      activeIntervalId = setInterval(() => {
        valA.textContent = pick(game.dieA);
        valB.textContent = pick(game.dieB);
        playTick(540 + (ticks % 3) * 110);
        ticks += 1;
        if (ticks >= 10) {
          clearInterval(activeIntervalId);
          activeIntervalId = null;
          boxA.classList.remove('rolling');
          boxB.classList.remove('rolling');
          playWin();
        }
      }, 90);
    });
  }

  // 10. Non Devi Dire...
  function mountForbiddenWordEngine(game, root) {
    const deck = createShuffledDeck(game.words);
    let twoWords = false;
    let activeWords = [deck.next()];

    root.innerHTML = `
      <div class="mg-toolbar">
        <button class="mg-pill active" data-mode="1" type="button">1 parola vietata</button>
        <button class="mg-pill" data-mode="2" type="button">😈 2 parole (Caos!)</button>
      </div>
      <div class="mg-card pop" data-box></div>
      <div class="mg-actions">
        <button class="btn btn-gold btn-lg" type="button" data-next>🔄 Nuove parole vietate</button>
      </div>
    `;

    const box = root.querySelector('[data-box]');

    function drawWords() {
      activeWords = twoWords ? [deck.next(), deck.next()] : [deck.next()];
      if (twoWords && activeWords[0] === activeWords[1]) activeWords[1] = deck.next();
    }

    function render() {
      box.classList.remove('pop');
      void box.offsetWidth;
      box.classList.add('pop');
      box.innerHTML = `
        <div class="mg-card-label">🤐 Vietato pronunciare</div>
        <div class="mg-main-word" style="color:var(--danger)">${activeWords.map(escapeHtml).join('  •  ')}</div>
        <p class="mg-sub">Chi ci casca durante la conversazione beve un sorso!</p>
      `;
    }

    root.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        twoWords = btn.dataset.mode === '2';
        root.querySelectorAll('[data-mode]').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        drawWords();
        playTick(680);
        render();
      });
    });

    root.querySelector('[data-next]').addEventListener('click', () => {
      drawWords();
      playTick(700);
      render();
    });

    render();
  }
  // 11. Vero o Falso: Aneddoti
  function mountTruthLieEngine(game, root) {
    const deck = createShuffledDeck(game.items);
    let current = deck.next();
    let verdict = Math.random() < 0.5 ? 'truth' : 'lie';
    let revealed = false;

    root.innerHTML = `
      <div class="mg-card pop" data-topic-box></div>
      <div class="mg-card" data-verdict-box style="max-width:420px; padding:18px;"></div>
      <div class="mg-actions">
        <button class="btn btn-gold btn-lg" type="button" data-next>✨ Nuovo aneddoto</button>
      </div>
    `;

    const topicBox = root.querySelector('[data-topic-box]');
    const verdictBox = root.querySelector('[data-verdict-box]');

    function render() {
      topicBox.classList.remove('pop');
      void topicBox.offsetWidth;
      topicBox.classList.add('pop');
      topicBox.innerHTML = `
        <div class="mg-card-label">Tema della storia (pubblico)</div>
        <div class="mg-main-sentence">${escapeHtml(current)}</div>
      `;

      if (!revealed) {
        verdictBox.innerHTML = `
          <div class="mg-hidden-cover" style="padding:18px;" data-peek>
            <strong>👁️ Tocca in segreto</strong>
            <span class="muted">Scopri se devi dire la verità o inventare!</span>
          </div>
        `;
        verdictBox.querySelector('[data-peek]').addEventListener('click', () => {
          revealed = true;
          playTick(760);
          render();
        });
      } else {
        verdictBox.innerHTML =
          verdict === 'truth'
            ? `<div class="mg-main-word" style="font-size:1.7rem; color:var(--cyan);">✅ DÌ LA VERITÀ!</div>
               <button class="btn btn-sm btn-secondary" style="margin-top:8px" data-hide>🙈 Nascondi</button>`
            : `<div class="mg-main-word" style="font-size:1.7rem; color:var(--pink);">🤥 INVENTA TUTTO!</div>
               <button class="btn btn-sm btn-secondary" style="margin-top:8px" data-hide>🙈 Nascondi</button>`;
        verdictBox.querySelector('[data-hide]').addEventListener('click', () => {
          revealed = false;
          render();
        });
      }
    }

    root.querySelector('[data-next]').addEventListener('click', () => {
      current = deck.next();
      verdict = Math.random() < 0.5 ? 'truth' : 'lie';
      revealed = false;
      playTick(660);
      render();
    });

    render();
  }
  // 12. Reazione a Catena (3-second rhythm)
  function mountChainEngine(game, root) {
    const deck = createShuffledDeck(game.items);
    let current = deck.next();
    let pulsing = false;
    let beat = 3;

    root.innerHTML = `
      <div class="mg-card pop">
        <div class="mg-card-label">Parola di partenza</div>
        <div class="mg-main-word" data-word>${escapeHtml(current)}</div>
      </div>
      <div class="countdown-flash" data-beat>Pronto?</div>
      <div class="mg-actions">
        <button class="btn btn-cyan btn-lg" type="button" data-toggle-beat>🔊 Avvia ritmo 3s</button>
        <button class="btn btn-gold btn-lg" type="button" data-next>🔄 Nuova parola</button>
      </div>
    `;

    const wordEl = root.querySelector('[data-word]');
    const beatEl = root.querySelector('[data-beat]');
    const toggleBtn = root.querySelector('[data-toggle-beat]');

    toggleBtn.addEventListener('click', () => {
      if (pulsing) {
        pulsing = false;
        clearInterval(activeIntervalId);
        activeIntervalId = null;
        beatEl.textContent = 'Pausa';
        toggleBtn.textContent = '🔊 Avvia ritmo 3s';
      } else {
        pulsing = true;
        beat = 3;
        beatEl.textContent = `${beat}`;
        playTick(680);
        toggleBtn.textContent = '⏹️ Ferma ritmo';
        activeIntervalId = setInterval(() => {
          beat -= 1;
          if (beat <= 0) {
            beat = 3;
            beatEl.textContent = 'VAI! 3';
            playTick(920);
          } else {
            beatEl.textContent = `${beat}`;
            playTick(600);
          }
        }, 1000);
      }
    });

    root.querySelector('[data-next]').addEventListener('click', () => {
      current = deck.next();
      wordEl.textContent = current;
      playTick(700);
    });
  }

  // 13. Brindisi da 3 Parole
  function mountThreeWordsEngine(game, root) {
    const pick = () => game.words[Math.floor(Math.random() * game.words.length)];
    let slots = [
      { word: pick(), locked: false },
      { word: pick(), locked: false },
      { word: pick(), locked: false }
    ];

    // Ensure unique initially
    while (slots[1].word === slots[0].word) slots[1].word = pick();
    while (slots[2].word === slots[0].word || slots[2].word === slots[1].word)
      slots[2].word = pick();

    root.innerHTML = `
      <div class="slots-grid" data-slots></div>
      <div data-timer-mount></div>
      <div class="mg-actions">
        <button class="btn btn-gold btn-lg" type="button" data-roll>🎰 Estrai nuove parole</button>
      </div>
    `;

    const slotsEl = root.querySelector('[data-slots]');
    const timerCtrl = createTimerWidget(root.querySelector('[data-timer-mount]'), game.timerSeconds || 30);

    function render() {
      slotsEl.innerHTML = slots
        .map(
          (s, i) => `
          <div class="slot-card ${s.locked ? 'locked' : ''}">
            <div class="mg-card-label">Parola ${i + 1}</div>
            <div class="slot-word">${escapeHtml(s.word)}</div>
            <button class="btn btn-sm ${s.locked ? 'btn-gold' : 'btn-secondary'}" type="button" data-lock="${i}">
              ${s.locked ? '🔒 Bloccata' : '🔓 Blocca'}
            </button>
          </div>
        `
        )
        .join('');

      slotsEl.querySelectorAll('[data-lock]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.lock);
          slots[i].locked = !slots[i].locked;
          playTick(slots[i].locked ? 780 : 520);
          render();
        });
      });
    }

    root.querySelector('[data-roll]').addEventListener('click', () => {
      slots = slots.map((s) => (s.locked ? s : { word: pick(), locked: false }));
      timerCtrl.reset();
      playTick(720);
      render();
    });

    render();
  }
  // 14. Doppia Emozione (Dual Combo)
  function mountDualComboEngine(game, root) {
    const deckA = createShuffledDeck(game.listA);
    const deckB = createShuffledDeck(game.listB);
    let a = deckA.next();
    let b = deckB.next();

    root.innerHTML = `
      <div class="dice-row">
        <div class="die-box">
          <div class="mg-card-label">${escapeHtml(game.labelA)}</div>
          <div class="mg-main-sentence" data-a>${escapeHtml(a)}</div>
        </div>
        <div class="die-box pink">
          <div class="mg-card-label">${escapeHtml(game.labelB)}</div>
          <div class="mg-main-sentence" data-b>${escapeHtml(b)}</div>
        </div>
      </div>
      <div class="mg-actions">
        <button class="btn btn-secondary btn-md" type="button" data-new-a>🔄 Cambia frase</button>
        <button class="btn btn-secondary btn-md" type="button" data-new-b>🔄 Cambia emozione</button>
        <button class="btn btn-gold btn-lg" type="button" data-both>✨ Cambia entrambe</button>
      </div>
    `;

    root.querySelector('[data-new-a]').addEventListener('click', () => {
      a = deckA.next();
      root.querySelector('[data-a]').textContent = a;
      playTick(640);
    });
    root.querySelector('[data-new-b]').addEventListener('click', () => {
      b = deckB.next();
      root.querySelector('[data-b]').textContent = b;
      playTick(740);
    });
    root.querySelector('[data-both]').addEventListener('click', () => {
      a = deckA.next();
      b = deckB.next();
      root.querySelector('[data-a]').textContent = a;
      root.querySelector('[data-b]').textContent = b;
      playWin();
    });
  }

  // 15. Lupus in Tabula (20 ruoli personalizzabili, preset rapidi & distribuzione segreta)
  function mountLupusEngine(root) {
    const ROLE_DEFS = [
      // Fazione Lupi & Alleati
      { id: 'lupo', name: 'Lupo Mannaro', emoji: '🐺', team: 'Lupi', teamCls: 'badge-alcolico', max: 5, defaultCount: 2, desc: 'Di notte sbrana una vittima con gli altri lupi.' },
      { id: 'lupo_alpha', name: 'Lupo Alpha', emoji: '🌑', team: 'Lupi', teamCls: 'badge-alcolico', max: 1, defaultCount: 0, desc: '1 volta a partita trasforma la vittima in un nuovo Lupo.' },
      { id: 'lupo_solitario', name: 'Lupo Solitario', emoji: '🦊', team: 'Lupi', teamCls: 'badge-alcolico', max: 1, defaultCount: 0, desc: 'Gioca coi Lupi, ma vince solo se resta l’ultimo Lupo vivo.' },
      { id: 'indemoniato', name: 'Indemoniato', emoji: '🧛', team: 'Lupi', teamCls: 'badge-alcolico', max: 1, defaultCount: 0, desc: 'È visto buono dal Veggente ma vince se vincono i Lupi!' },
      { id: 'fattucchiera', name: 'Fattucchiera', emoji: '🕸️', team: 'Lupi', teamCls: 'badge-alcolico', max: 1, defaultCount: 0, desc: 'Ogni notte scopre se un giocatore è il Veggente.' },
      // Villaggio — Investigativi & Protettivi
      { id: 'veggente', name: 'Veggente', emoji: '🔮', team: 'Villaggio', teamCls: 'badge-classico', max: 1, defaultCount: 1, desc: 'Ogni notte scopre se un giocatore è Lupo o no.' },
      { id: 'medium', name: 'Medium', emoji: '👁️', team: 'Villaggio', teamCls: 'badge-classico', max: 1, defaultCount: 0, desc: 'Ogni notte scopre se il linciato del giorno prima era Lupo.' },
      { id: 'guardia', name: 'Guardia del Corpo', emoji: '🛡️', team: 'Villaggio', teamCls: 'badge-classico', max: 1, defaultCount: 1, desc: 'Ogni notte protegge un giocatore dall’attacco dei Lupi.' },
      { id: 'strega', name: 'Strega', emoji: '🧪', team: 'Villaggio', teamCls: 'badge-mente', max: 1, defaultCount: 0, desc: 'Ha 1 pozione per salvare la vittima e 1 per avvelenare.' },
      { id: 'cacciatore', name: 'Cacciatore', emoji: '🏹', team: 'Villaggio', teamCls: 'badge-velocita', max: 1, defaultCount: 0, desc: 'Se viene eliminato, può sparare e portare qualcuno con sé.' },
      { id: 'guaritore', name: 'Guaritore', emoji: '🕊️', team: 'Villaggio', teamCls: 'badge-classico', max: 1, defaultCount: 0, desc: '1 sola volta a partita può resuscitare l’ultimo eliminato.' },
      { id: 'fabbro', name: 'Fabbro', emoji: '⚒️', team: 'Villaggio', teamCls: 'badge-classico', max: 1, defaultCount: 0, desc: '1 sola notte sparge argento e blocca l’attacco dei Lupi.' },
      { id: 'gufo', name: 'Gufo', emoji: '🦉', team: 'Villaggio', teamCls: 'badge-mente', max: 1, defaultCount: 0, desc: 'Segna un giocatore: il giorno dopo parte con 2 voti al rogo.' },
      { id: 'massoni', name: 'Massoni (coppia)', emoji: '🤝', team: 'Villaggio', teamCls: 'badge-classico', max: 2, isPair: true, defaultCount: 0, desc: 'Sono 2 giocatori: si riconoscono la 1ª notte e si fidano!' },
      // Villaggio — Speciali & Caos
      { id: 'cupido', name: 'Cupido', emoji: '💘', team: 'Villaggio', teamCls: 'badge-alcolico', max: 1, defaultCount: 0, desc: 'La 1ª notte lega 2 innamorati: se muore uno, muore anche l’altro.' },
      { id: 'bambina', name: 'Bambina', emoji: '👧', team: 'Villaggio', teamCls: 'badge-velocita', max: 1, defaultCount: 0, desc: 'Può sbirciare mentre agiscono i Lupi, ma se la scoprono muore!' },
      { id: 'sindaco', name: 'Sindaco', emoji: '👑', team: 'Villaggio', teamCls: 'badge-carte', max: 1, defaultCount: 0, desc: 'Il suo voto al rogo durante il giorno vale doppio!' },
      // Solitari & Ambigui
      { id: 'giullare', name: 'Giullare', emoji: '🤡', team: 'Solitario', teamCls: 'badge-carte', max: 1, defaultCount: 0, desc: 'Vince da solo se riesce a farsi eliminare al rogo!' },
      { id: 'doppiofaccia', name: 'Doppiofaccia', emoji: '🎭', team: 'Ambiguo', teamCls: 'badge-mente', max: 1, defaultCount: 0, desc: 'Copia segretamente il ruolo del primo giocatore eliminato!' },
      { id: 'pifferaio', name: 'Pifferaio', emoji: '🎵', team: 'Solitario', teamCls: 'badge-carte', max: 1, defaultCount: 0, desc: 'Ogni notte incanta 2 giocatori: vince se tutti sono incantati!' }
    ];
    const VILLICO = {
      id: 'villico',
      name: 'Villico',
      emoji: '🧑‍🌾',
      team: 'Villaggio',
      teamCls: 'badge-classico',
      desc: 'Scova i lupi durante il giorno e vota al rogo!'
    };

    let playerCount = 8;
    let roleCounts = {};
    ROLE_DEFS.forEach((r) => { roleCounts[r.id] = r.defaultCount; });

    let phase = 'setup'; // setup | hidden | reveal | narrator
    let assigned = [];
    let currentIdx = 0;
    let narratorUnlocked = false;

    function totalSpecials() {
      return ROLE_DEFS.reduce((acc, r) => acc + (roleCounts[r.id] || 0), 0);
    }

    function autoAdjustLupi() {
      const ideal = playerCount <= 6 ? 1 : playerCount <= 11 ? 2 : playerCount <= 16 ? 3 : 4;
      roleCounts.lupo = Math.min(ideal, playerCount - 2);
    }

    function buildRolesArray() {
      const arr = [];
      ROLE_DEFS.forEach((r) => {
        const c = roleCounts[r.id] || 0;
        for (let i = 0; i < c; i++) arr.push(r);
      });
      while (arr.length < playerCount) arr.push(VILLICO);
      return shuffle(arr);
    }

    function render() {
      if (phase === 'setup') {
        const specials = totalSpecials();
        const villici = playerCount - specials;
        const valid = villici >= 0 && (roleCounts.lupo || 0) >= 1 && playerCount >= 4;

        root.innerHTML = `
          <div class="mg-card-label">Configura la partita</div>
          <div class="player-counter">
            <button class="btn btn-secondary btn-sm" type="button" data-p-dec>−</button>
            <strong>${playerCount}</strong>
            <button class="btn btn-secondary btn-sm" type="button" data-p-inc>+</button>
          </div>
          <span class="muted" style="font-size:0.84rem; margin-top:-10px;">Giocatori (escluso il Narratore) • 20 ruoli disponibili</span>

          <div class="mg-toolbar">
            <button class="mg-pill" type="button" data-preset="base">Solo Base</button>
            <button class="mg-pill active" type="button" data-preset="classico">Classico</button>
            <button class="mg-pill" type="button" data-preset="caos">Caos Festa</button>
          </div>

          <div class="lupus-roles-grid">
            ${ROLE_DEFS.map((r) => {
              const cnt = roleCounts[r.id] || 0;
              const isMulti = r.max > 1 && !r.isPair;
              const isLupo = r.team === 'Lupi';
              return `
                <div class="lupus-role-item ${cnt > 0 ? 'active' : ''} ${isLupo ? 'lupo' : ''}">
                  <div class="lupus-role-info">
                    <span class="lupus-role-emoji">${r.emoji}</span>
                    <div class="lupus-role-text">
                      <strong>${escapeHtml(r.name)}</strong>
                      <small>${escapeHtml(r.desc)}</small>
                    </div>
                  </div>
                  ${
                    isMulti
                      ? `<div class="player-counter" style="padding:4px 8px; gap:8px;">
                           <button class="btn btn-secondary btn-sm" style="padding:2px 9px" type="button" data-r-dec="${r.id}">−</button>
                           <strong style="font-size:1rem; min-width:16px">${cnt}</strong>
                           <button class="btn btn-secondary btn-sm" style="padding:2px 9px" type="button" data-r-inc="${r.id}">+</button>
                         </div>`
                      : `<label class="switch">
                           <input type="checkbox" data-r-tog="${r.id}" ${cnt > 0 ? 'checked' : ''} />
                           <span class="slider"></span>
                         </label>`
                  }
                </div>
              `;
            }).join('')}
          </div>

          <div class="lupus-summary-pill ${valid ? '' : 'error'}">
            ${
              villici < 0
                ? `Troppi ruoli speciali! Togliene ${Math.abs(villici)}.`
                : (roleCounts.lupo || 0) < 1
                  ? 'Serve almeno 1 Lupo Mannaro!'
                  : `${specials} ruoli speciali + ${villici} Villici = ${playerCount} giocatori`
            }
          </div>

          <div class="mg-actions">
            <button class="btn btn-gold btn-lg" type="button" data-start ${valid ? '' : 'disabled'}>
              Distribuisci Ruoli
            </button>
          </div>
        `;

        root.querySelector('[data-p-dec]').addEventListener('click', () => {
          if (playerCount > 4) {
            playerCount -= 1;
            autoAdjustLupi();
            playClick();
            render();
          }
        });
        root.querySelector('[data-p-inc]').addEventListener('click', () => {
          if (playerCount < 20) {
            playerCount += 1;
            autoAdjustLupi();
            playClick();
            render();
          }
        });
        root.querySelectorAll('[data-r-dec]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.rDec;
            if ((roleCounts[id] || 0) > 1) {
              roleCounts[id] -= 1;
              playToggle(false);
              render();
            }
          });
        });
        root.querySelectorAll('[data-r-inc]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.rInc;
            const def = ROLE_DEFS.find((x) => x.id === id);
            if (def && (roleCounts[id] || 0) < def.max) {
              roleCounts[id] = (roleCounts[id] || 0) + 1;
              playToggle(true);
              render();
            }
          });
        });
        root.querySelectorAll('[data-preset]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = btn.dataset.preset;
            ROLE_DEFS.forEach((r) => { roleCounts[r.id] = 0; });
            autoAdjustLupi();
            if (p === 'base') {
              roleCounts.veggente = 1;
            } else if (p === 'classico') {
              roleCounts.veggente = 1;
              roleCounts.guardia = 1;
              if (playerCount >= 8) roleCounts.strega = 1;
              if (playerCount >= 9) roleCounts.cacciatore = 1;
              if (playerCount >= 10) roleCounts.medium = 1;
            } else if (p === 'caos') {
              roleCounts.veggente = 1;
              roleCounts.guardia = 1;
              roleCounts.strega = 1;
              roleCounts.giullare = 1;
              if (playerCount >= 8) roleCounts.cupido = 1;
              if (playerCount >= 9) roleCounts.indemoniato = 1;
              if (playerCount >= 10) roleCounts.lupo_alpha = 1;
              if (playerCount >= 11) roleCounts.bambina = 1;
              if (playerCount >= 12) roleCounts.pifferaio = 1;
              if (playerCount >= 13) roleCounts.massoni = 2;
            }
            playClick();
            render();
          });
        });

        root.querySelectorAll('[data-r-tog]').forEach((chk) => {
          chk.addEventListener('change', (e) => {
            const id = e.target.dataset.rTog;
            const def = ROLE_DEFS.find((x) => x.id === id);
            roleCounts[id] = e.target.checked ? (def && def.isPair ? 2 : 1) : 0;
            playToggle(e.target.checked);
            render();
          });
        });
        root.querySelector('[data-start]').addEventListener('click', () => {
          if (!valid) return;
          assigned = buildRolesArray();
          currentIdx = 0;
          narratorUnlocked = false;
          phase = 'hidden';
          playWin();
          render();
        });
      } else if (phase === 'hidden') {
        root.innerHTML = `
          <div class="mg-card pop">
            <div class="mg-card-label">Giocatore ${currentIdx + 1} di ${playerCount}</div>
            <div class="mg-hidden-cover" data-show-role>
              <strong>Passa il telefono al Giocatore ${currentIdx + 1}</strong>
              <span class="muted">Tocca qui quando nessuno sta guardando lo schermo</span>
            </div>
          </div>
        `;
        root.querySelector('[data-show-role]').addEventListener('click', () => {
          phase = 'reveal';
          playCardFlip();
          render();
        });
      } else if (phase === 'reveal') {
        const role = assigned[currentIdx];
        root.innerHTML = `
          <div class="mg-card pop">
            <div class="mg-card-label">Giocatore ${currentIdx + 1} • Il tuo ruolo</div>
            <div style="font-size:3.2rem; line-height:1.1; margin:6px 0;">${role.emoji}</div>
            <div class="mg-main-word" style="font-size:2rem;">${escapeHtml(role.name)}</div>
            <div style="margin:8px 0;">
              <span class="badge ${role.teamCls}">Fazione: ${escapeHtml(role.team)}</span>
            </div>
            <p class="mg-sub">${escapeHtml(role.desc)}</p>
          </div>
          <div class="mg-actions">
            <button class="btn btn-gold btn-lg" type="button" data-next-player>
              ${currentIdx + 1 < playerCount ? 'Nascondi e passa' : 'Fine distribuzione'}
            </button>
          </div>
        `;
        root.querySelector('[data-next-player]').addEventListener('click', () => {
          if (currentIdx + 1 < playerCount) {
            currentIdx += 1;
            phase = 'hidden';
          } else {
            phase = 'narrator';
            playWin();
          }
          render();
        });
      } else if (phase === 'narrator') {
        const nightOrder = ['Tutti chiudono gli occhi (scende la notte).'];
        if (roleCounts.cupido > 0) nightOrder.push('Solo 1ª notte: Cupido lega 2 innamorati.');
        if (roleCounts.massoni > 0) nightOrder.push('Solo 1ª notte: i 2 Massoni si riconoscono.');
        nightOrder.push('I Lupi (inclusi Alpha/Solitario se presenti) scelgono una vittima.');
        if (roleCounts.bambina > 0) nightOrder.push('La Bambina può sbirciare a suo rischio mentre agiscono i Lupi.');
        if (roleCounts.fattucchiera > 0) nightOrder.push('La Fattucchiera controlla se un giocatore è il Veggente.');
        if (roleCounts.veggente > 0) nightOrder.push('Il Veggente chiede al Narratore se un giocatore è Lupo.');
        if (roleCounts.medium > 0) nightOrder.push('Dal 2° turno: il Medium scopre se il linciato era Lupo.');
        if (roleCounts.guardia > 0) nightOrder.push('La Guardia sceglie chi proteggere stanotte.');
        if (roleCounts.fabbro > 0) nightOrder.push('Il Fabbro decide se usare l’argento per bloccare i Lupi.');
        if (roleCounts.strega > 0) nightOrder.push('La Strega decide se usare la pozione curativa o il veleno.');
        if (roleCounts.guaritore > 0) nightOrder.push('Il Guaritore decide se resuscitare l’ultimo eliminato.');
        if (roleCounts.gufo > 0) nightOrder.push('Il Gufo assegna i 2 voti iniziali per il rogo di domani.');
        if (roleCounts.pifferaio > 0) nightOrder.push('Il Pifferaio incanta 2 nuovi giocatori.');
        nightOrder.push('Sorge il sole: tutti aprono gli occhi e si scopre cos’è successo!');

        root.innerHTML = `
          <div class="mg-card pop" style="max-width:600px;">
            <div class="mg-card-label">Tutti i ruoli assegnati!</div>
            <div class="mg-main-sentence">Consegna il telefono al Narratore</div>
            ${
              narratorUnlocked
                ? `<ul class="lupus-narrator-list">
                     ${assigned
                       .map(
                         (r, idx) => `<li><strong>G${idx + 1}</strong><span>${r.emoji} ${escapeHtml(r.name)}</span></li>`
                       )
                       .join('')}
                   </ul>
                   <div class="lupus-night-order">
                     <strong>Ordine della Notte (per il Narratore):</strong>
                     <ol>${nightOrder.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
                   </div>`
                : `<p class="mg-sub">Tieni nascosto il riepilogo finché il telefono non è in mano al Narratore.</p>`
            }
          </div>
          <div class="mg-actions">
            <button class="btn btn-secondary btn-md" type="button" data-toggle-nar>
              ${narratorUnlocked ? 'Nascondi riepilogo' : 'Mostra riepilogo Narratore'}
            </button>
            <button class="btn btn-gold btn-lg" type="button" data-new-game>
              Nuova Partita
            </button>
          </div>
        `;
        root.querySelector('[data-toggle-nar]').addEventListener('click', () => {
          narratorUnlocked = !narratorUnlocked;
          playCardFlip();
          render();
        });
        root.querySelector('[data-new-game]').addEventListener('click', () => {
          phase = 'setup';
          playClick();
          render();
        });
      }
    }

    render();
  }

  // 16. L'Autobus (Ride the Bus) interactive step tracker
  function mountBusCompanionEngine(root) {
    const steps = [
      { num: 1, title: 'Rosso o Nero?', tip: 'Gira la 1ª carta dal mazzo fisico.' },
      { num: 2, title: 'Più alta o bassa?', tip: 'Rispetto alla prima carta uscita.' },
      { num: 3, title: 'Dentro o Fuori?', tip: 'Tra il valore delle prime due carte.' },
      { num: 4, title: 'Che seme?', tip: 'Cuori, Quadri, Fiori o Picche!' }
    ];
    let stepIdx = 0;

    function render() {
      const doneAll = stepIdx >= steps.length;
      root.innerHTML = `
        <div class="bus-steps">
          ${steps
            .map(
              (s, i) => `
              <div class="bus-step ${i < stepIdx ? 'done' : i === stepIdx ? 'active' : ''}">
                <div class="mg-card-label" style="margin-bottom:0">Carta ${s.num}</div>
                <strong>${s.title}</strong>
              </div>`
            )
            .join('')}
        </div>
        <div class="mg-card pop" style="max-width:480px;">
          ${
            doneAll
              ? `<div class="mg-main-word" style="color:var(--cyan);">Sei sceso dall'Autobus!</div>
                 <p class="mg-sub">Incredibile, 4 su 4! Passa il turno al prossimo sfortunato.</p>`
              : `<div class="mg-card-label">Turno attuale • Carta ${steps[stepIdx].num} di 4</div>
                 <div class="mg-main-word" style="font-size:1.85rem;">${steps[stepIdx].title}</div>
                 <p class="mg-sub">${steps[stepIdx].tip}</p>`
          }
        </div>
        <div class="mg-actions">
          ${
            doneAll
              ? `<button class="btn btn-gold btn-lg" type="button" data-reset>Nuovo passeggero</button>`
              : `<button class="btn btn-cyan btn-lg" type="button" data-ok>Indovinata!</button>
                 <button class="btn btn-danger btn-lg" type="button" data-fail>Sbagliata (Bevi e riparti)</button>`
          }
        </div>
      `;

      const okBtn = root.querySelector('[data-ok]');
      const failBtn = root.querySelector('[data-fail]');
      const resetBtn = root.querySelector('[data-reset]');

      if (okBtn) {
        okBtn.addEventListener('click', () => {
          stepIdx += 1;
          if (stepIdx >= steps.length) {
            playWin();
            launchConfetti(55);
          } else {
            playCardFlip();
          }
          render();
        });
      }
      if (failBtn) {
        failBtn.addEventListener('click', () => {
          stepIdx = 0;
          playBuzzer();
          render();
        });
      }
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          stepIdx = 0;
          playClick();
          render();
        });
      }
    }

    render();
  }

  // --- Wire Up Global Events ---
  function init() {
    // Sound toggle
    $('#sound-icon').textContent = soundEnabled ? '🔊' : '🔇';
    $('#btn-sound').addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      saveSoundPref();
      $('#sound-icon').textContent = soundEnabled ? '🔊' : '🔇';
      if (soundEnabled) playTick(740);
      showToast(soundEnabled ? 'Suoni attivi 🔊' : 'Suoni disattivati 🔇');
    });

    // Brand home
    $('#btn-home-brand').addEventListener('click', () => switchView('roulette'));

    // Primary tabs
    $$('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchView(tab.dataset.view));
    });

    // Go to list links
    $('#btn-go-list-hint').addEventListener('click', () => switchView('list'));
    $('#btn-go-list-empty').addEventListener('click', () => switchView('list'));

    // Quick filter chips on roulette view
    $$('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const q = chip.dataset.quick;
        if (q === 'all') {
          selectedIds = new Set(GAMES.map((g) => g.id));
          showToast(`Tutti i ${selectedIds.size} giochi attivi! 🎊`);
        } else if (q === 'sober') {
          selectedIds = new Set(GAMES.filter((g) => !g.drinking).map((g) => g.id));
          showToast(`Selezionati ${selectedIds.size} giochi sobri 🎉`);
        } else if (q === 'drinking') {
          selectedIds = new Set(GAMES.filter((g) => g.drinking).map((g) => g.id));
          showToast(`Selezionati ${selectedIds.size} giochi alcolici 🥂`);
        } else if (q === 'speed') {
          selectedIds = new Set(GAMES.filter((g) => g.category === 'velocita').map((g) => g.id));
          showToast(`Selezionati ${selectedIds.size} giochi velocità ⚡`);
        }
        saveSelectedIds();
        updateCounters();
        playTick(680);
      });
    });

    // List bulk actions
    $('#btn-select-all').addEventListener('click', () => {
      selectedIds = new Set(GAMES.map((g) => g.id));
      saveSelectedIds();
      updateCounters();
      renderGamesList();
      showToast('Tutti i giochi selezionati!');
    });
    $('#btn-select-sober').addEventListener('click', () => {
      selectedIds = new Set(GAMES.filter((g) => !g.drinking).map((g) => g.id));
      saveSelectedIds();
      updateCounters();
      renderGamesList();
      showToast('Solo giochi sobri selezionati!');
    });
    $('#btn-select-drinking').addEventListener('click', () => {
      selectedIds = new Set(GAMES.filter((g) => g.drinking).map((g) => g.id));
      saveSelectedIds();
      updateCounters();
      renderGamesList();
      showToast('Solo giochi alcolici selezionati!');
    });
    $('#btn-select-none').addEventListener('click', () => {
      selectedIds = new Set();
      saveSelectedIds();
      updateCounters();
      renderGamesList();
      showToast('Tutti deselezionati.');
    });

    // Browse category chips in List view
    $$('.browse-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        currentBrowseFilter = chip.dataset.browse;
        $$('.browse-chip').forEach((c) => c.classList.toggle('active', c === chip));
        renderGamesList();
      });
    });

    // Roulette buttons & clickable wheel
    $('#btn-spin').addEventListener('click', () => spinRoulette());
    $('#wheel-hub').addEventListener('click', () => spinRoulette(lastWinner ? lastWinner.id : null));
    $('#wheel-canvas').addEventListener('click', () => spinRoulette(lastWinner ? lastWinner.id : null));
    $('#btn-spin-again').addEventListener('click', () =>
      spinRoulette(lastWinner ? lastWinner.id : null)
    );
    $('#btn-play-winner').addEventListener('click', () => {
      if (lastWinner) openGame(lastWinner);
    });

    // Global playful click SFX for tabs, filter chips & secondary buttons
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (
        btn.id === 'btn-spin' ||
        btn.id === 'btn-spin-again' ||
        btn.id === 'wheel-hub' ||
        btn.id === 'btn-sound' ||
        btn.id === 'btn-random-other'
      ) {
        return;
      }
      if (btn.matches('.nav-tab, .browse-chip, .btn-secondary, .btn-ghost, .btn-sm')) {
        playClick();
      } else if (btn.matches('[data-next], [data-draw], [data-next-player]')) {
        playCardFlip();
      }
    });

    // Game view buttons
    $('#btn-back').addEventListener('click', () => switchView(previousView || 'roulette'));
    $('#btn-toggle-instructions').addEventListener('click', () => {
      const card = $('#instructions-card');
      const collapsed = card.classList.toggle('collapsed');
      $('#btn-toggle-instructions').textContent = collapsed
        ? '📖 Mostra regole'
        : '📖 Nascondi regole';
    });
    $('#btn-random-other').addEventListener('click', () => {
      const pool = getActivePool();
      if (!pool.length) {
        switchView('list');
        showToast('Attiva almeno un gioco dalla lista!');
        return;
      }
      const candidates =
        currentGame && pool.length > 1
          ? pool.filter((g) => g.id !== currentGame.id)
          : pool;
      const next = candidates[Math.floor(Math.random() * candidates.length)];
      playWin();
      openGame(next);
    });

    updateCounters();
    renderGamesList();
    drawWheel();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
