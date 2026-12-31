/* ============================================================================
   FOR HUMPTY — 2027
   Multi-Layer Canvas Fireworks (Peony, Golden Willow Rain, Heart Bursts,
   Double Ring Shockwaves), Floating Sky Lanterns, Shooting Stars, Golden Dust,
   3D Wax-Sealed Letter, Typewriter Glow, Music Box & Photo Gallery Engine
   ============================================================================ */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------------------------------------------------------------------------
  // PHOTO MEMORIES CONFIG — drop filenames here once uploaded into /photos/
  // --------------------------------------------------------------------------
  const PHOTO_MEMORIES = [];

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');
  const scrollProgress = document.getElementById('scrollProgress');
  const floatingHud = document.getElementById('floatingHud');
  const musicToggle = document.getElementById('musicToggle');
  const musicIcon = document.getElementById('musicIcon');
  const fireworksBtn = document.getElementById('fireworksBtn');

  const curtain = document.getElementById('curtain');
  const giftStage = document.getElementById('giftStage');
  const curtainSealLetter = document.getElementById('curtainSealLetter');
  const curtainNameSwap = document.getElementById('curtainNameSwap');
  const unwrapBtn = document.getElementById('unwrapBtn');
  const countdownText = document.getElementById('countdownText');
  const countdownClock = document.getElementById('countdownClock');

  const experience = document.getElementById('experience');
  const worldNameTap = document.getElementById('worldNameTap');
  const humptyNameTap = document.getElementById('humptyNameTap');

  const envelopeWrapper = document.getElementById('envelopeWrapper');
  const openEnvelopeBtn = document.getElementById('openEnvelopeBtn');
  const letterPaperWrap = document.getElementById('letterPaperWrap');
  const letterTypeContent = document.getElementById('letterTypeContent');
  const letterSignoff = document.getElementById('letterSignoff');

  const memoriesSection = document.getElementById('memories');
  const polaroidGrid = document.getElementById('polaroidGrid');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  const big2027 = document.getElementById('big2027');
  const finaleBurstBtn = document.getElementById('finaleBurstBtn');
  const replayBtn = document.getElementById('replayBtn');

  // --------------------------------------------------------------------------
  // PHOTO GALLERY RENDERER (Ready immediately when photos are added)
  // --------------------------------------------------------------------------
  if (PHOTO_MEMORIES.length > 0) {
    memoriesSection.hidden = false;
    const tilts = [-3, 2.5, -1.8, 3.2, -2.6, 2];
    PHOTO_MEMORIES.forEach((src, i) => {
      const card = document.createElement('div');
      card.className = 'polaroid-frame reveal';
      card.style.setProperty('--tilt', tilts[i % tilts.length] + 'deg');
      card.style.setProperty('--sway-delay', (i * 0.7) + 's');
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      img.loading = 'lazy';
      card.appendChild(img);
      card.addEventListener('click', () => {
        lightboxImg.src = src;
        lightbox.hidden = false;
      });
      polaroidGrid.appendChild(card);
    });
  }
  lightboxClose.addEventListener('click', () => { lightbox.hidden = true; });
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.hidden = true;
  });

  // --------------------------------------------------------------------------
  // WEB AUDIO: Gentle Music Box & Sparkle Chimes (Zero External Files)
  // --------------------------------------------------------------------------
  let audioCtx = null;
  let isMusicPlaying = false;
  let musicLoopTimer = null;
  let melodyStep = 0;

  const melodyNotes = [
    523.25, 659.25, 783.99, 659.25, 880.00, 783.99, 659.25, 587.33,
    440.00, 523.25, 659.25, 523.25, 783.99, 659.25, 587.33, 523.25,
    349.23, 440.00, 523.25, 659.25, 783.99, 659.25, 523.25, 440.00,
    392.00, 493.88, 587.33, 783.99, 659.25, 587.33, 523.25, 0
  ];
  const bassNotes = { 0: 130.81, 8: 110.00, 16: 87.31, 24: 98.00 };

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playNote(freq, duration = 1.4, volume = 0.042, type = 'sine') {
    const a = ensureAudio();
    if (!a || !freq) return;
    const now = a.currentTime;
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const overtone = a.createOscillator();
    const overGain = a.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.024);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.exponentialRampToValueAtTime(volume * 0.22, now + 0.015);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

    osc.connect(gain); gain.connect(a.destination);
    overtone.connect(overGain); overGain.connect(a.destination);
    osc.start(now); overtone.start(now);
    osc.stop(now + duration + 0.05); overtone.stop(now + duration + 0.05);
  }

  function playChimeSparkle() {
    if (!audioCtx || audioCtx.state !== 'running') return;
    [659.25, 783.99, 1046.5, 1318.5].forEach((n, idx) => {
      setTimeout(() => playNote(n, 0.95, 0.03, 'sine'), idx * 72);
    });
  }

  function playSoftPop() {
    if (!audioCtx || audioCtx.state !== 'running') return;
    playNote(880, 0.26, 0.026, 'triangle');
  }

  function startMusicBox() {
    ensureAudio();
    if (isMusicPlaying) return;
    isMusicPlaying = true;
    musicToggle.classList.add('is-playing');
    musicIcon.textContent = '';

    const tick = () => {
      if (!isMusicPlaying) return;
      const idx = melodyStep % melodyNotes.length;
      const note = melodyNotes[idx];
      if (note > 0) playNote(note, 1.55, 0.034, 'sine');
      if (bassNotes[idx]) playNote(bassNotes[idx], 2.8, 0.026, 'triangle');
      melodyStep++;
    };
    tick();
    musicLoopTimer = setInterval(tick, 540);
  }

  function stopMusicBox() {
    isMusicPlaying = false;
    clearInterval(musicLoopTimer);
    musicToggle.classList.remove('is-playing');
    musicIcon.textContent = '♪';
  }

  musicToggle.addEventListener('click', () => {
    if (isMusicPlaying) stopMusicBox();
    else startMusicBox();
  });

  // --------------------------------------------------------------------------
  // SUPERCHARGED CANVAS ENGINE: Stars, Dust, Lanterns, Shooting Stars &
  // Multi-Style Fireworks (Peony, Golden Willow Rain, Heart, Double Ring!)
  // --------------------------------------------------------------------------
  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let stars = [];
  let goldDust = [];
  let lanterns = [];
  let shootingStars = [];
  let rockets = [];
  let particles = [];
  let shockwaves = [];

  const palettes = [
    ['#ffe8b3', '#f6c978', '#f5a957', '#fff8e7'],
    ['#ffc1d4', '#f6a8bc', '#ffe3a8', '#fff4f7'],
    ['#ffcf9e', '#ffe6aa', '#f58ea8', '#fff8ea'],
    ['#d7c3ff', '#ffe2a6', '#f7b2c7', '#ffffff']
  ];

  function pickPalette() {
    return palettes[Math.floor(Math.random() * palettes.length)];
  }

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initAmbient();
  }

  function initAmbient() {
    // Twinkling multi-tint starfield
    const starCount = Math.min(Math.floor((width * height) / 7200), 190);
    stars = [];
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.7 + 0.4,
        baseAlpha: Math.random() * 0.6 + 0.22,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.024 + 0.008,
        tint: ['#fff7eb', '#ffe4a8', '#f6c978', '#f8c2d0'][Math.floor(Math.random() * 4)],
        cross: Math.random() > 0.88
      });
    }

    // Floating golden shimmer dust drifting softly upward
    const dustCount = prefersReducedMotion ? 0 : Math.min(Math.floor(width / 24), 48);
    goldDust = [];
    for (let i = 0; i < dustCount; i++) {
      goldDust.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 0.6,
        vy: -(Math.random() * 0.45 + 0.16),
        vx: (Math.random() - 0.5) * 0.22,
        alpha: Math.random() * 0.55 + 0.18,
        phase: Math.random() * Math.PI * 2
      });
    }

    // Gentle glowing ambient sky lanterns rising in the background
    const lanternCount = prefersReducedMotion ? 0 : Math.min(Math.floor(width / 150) + 4, 11);
    lanterns = [];
    for (let i = 0; i < lanternCount; i++) {
      lanterns.push(makeLantern(true));
    }
  }

  function makeLantern(randomY = false) {
    const scale = Math.random() * 0.55 + 0.5;
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 40 + Math.random() * 80,
      scale,
      vy: -(Math.random() * 0.42 + 0.24) * (0.7 + scale * 0.5),
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: Math.random() * 0.45 + 0.18,
      alpha: Math.random() * 0.34 + 0.22
    };
  }

  function spawnShootingStar() {
    if (prefersReducedMotion || shootingStars.length > 2) return;
    shootingStars.push({
      x: Math.random() * width * 0.75,
      y: Math.random() * height * 0.32,
      vx: Math.random() * 7.5 + 7.5,
      vy: Math.random() * 3.2 + 2.4,
      len: Math.random() * 110 + 90,
      life: 1,
      decay: 0.017
    });
  }

  function launchFirework(targetX, targetY, style = 'random') {
    const x = targetX !== undefined ? targetX : width * (0.1 + Math.random() * 0.8);
    const y = targetY !== undefined ? targetY : height * (0.12 + Math.random() * 0.38);
    const startX = x + (Math.random() - 0.5) * 110;
    const startY = height + 16;
    const pal = pickPalette();
    const styles = ['peony', 'willow', 'double', 'heart', 'crackle'];
    const chosen = style === 'random' ? styles[Math.floor(Math.random() * styles.length)] : style;

    rockets.push({
      x: startX,
      y: startY,
      targetX: x,
      targetY: y,
      vx: (x - startX) / 28,
      vy: (y - startY) / 28,
      color: pal[0],
      palette: pal,
      style: chosen,
      trail: []
    });
  }

  function explodeFirework(x, y, pal, style = 'peony') {
    if (prefersReducedMotion) {
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        particles.push({
          x, y, vx: Math.cos(a) * 2.5, vy: Math.sin(a) * 2.5,
          alpha: 0.9, decay: 0.02, size: 2, color: pal[0],
          gravity: 0.04, drag: 0.97, trail: []
        });
      }
      return;
    }

    // Soft shockwave ring
    shockwaves.push({ x, y, r: 8, maxR: style === 'willow' ? 120 : 95, alpha: 0.52, color: pal[0] });

    // Bright core flash
    particles.push({
      x, y, vx: 0, vy: 0, alpha: 0.95, decay: 0.055, size: 46,
      color: '#fff8e2', gravity: 0, drag: 1, isFlash: true, trail: []
    });

    if (style === 'heart') {
      const count = 64;
      for (let i = 0; i < count; i++) {
        const t = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const speed = 0.25 + Math.random() * 0.045;
        particles.push({
          x, y,
          vx: hx * speed,
          vy: hy * speed,
          alpha: 1,
          decay: Math.random() * 0.008 + 0.0085,
          size: Math.random() * 2 + 1.8,
          color: i % 2 === 0 ? '#ff9eb8' : '#ffe4a8',
          gravity: 0.026,
          drag: 0.972,
          twinkle: true,
          trail: []
        });
      }
      return;
    }

    if (style === 'willow') {
      const count = 68;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = Math.random() * 3.8 + 1.8;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: Math.random() * 0.007 + 0.0065,
          size: Math.random() * 2.1 + 1.2,
          color: Math.random() > 0.3 ? '#ffe09c' : '#f5b95d',
          gravity: 0.072,
          drag: 0.98,
          willow: true,
          trail: []
        });
      }
      return;
    }

    if (style === 'double') {
      // Outer ring
      for (let i = 0; i < 46; i++) {
        const a = (Math.PI * 2 * i) / 46;
        particles.push({
          x, y, vx: Math.cos(a) * 5.2, vy: Math.sin(a) * 5.2,
          alpha: 1, decay: 0.011, size: 2.3, color: pal[0],
          gravity: 0.048, drag: 0.968, twinkle: true, trail: []
        });
      }
      // Inner ring
      for (let i = 0; i < 28; i++) {
        const a = (Math.PI * 2 * i) / 28 + 0.1;
        particles.push({
          x, y, vx: Math.cos(a) * 2.6, vy: Math.sin(a) * 2.6,
          alpha: 1, decay: 0.014, size: 2.1, color: pal[1],
          gravity: 0.04, drag: 0.968, trail: []
        });
      }
      return;
    }

    // Peony or Crackle
    const count = style === 'crackle' ? 74 : 62;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const speed = Math.random() * 4.8 + 1.5;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: Math.random() * 0.013 + 0.009,
        size: Math.random() * 2.6 + 1.1,
        color: pal[Math.floor(Math.random() * pal.length)],
        gravity: 0.052,
        drag: 0.972,
        twinkle: style === 'crackle' || Math.random() > 0.65,
        trail: []
      });
    }
  }

  function burstCelebration(count = 6) {
    const styles = ['willow', 'heart', 'double', 'peony', 'crackle'];
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const tx = width * (0.12 + Math.random() * 0.76);
        const ty = height * (0.12 + Math.random() * 0.36);
        launchFirework(tx, ty, styles[i % styles.length]);
      }, i * 210);
    }
  }

  function drawSky() {
    ctx.clearRect(0, 0, width, height);

    // 1. Twinkling stars + occasional 4-point sparkle stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.speed;
      const alpha = Math.max(0.1, Math.min(1, s.baseAlpha + Math.sin(s.phase) * 0.28));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();

      if (s.cross && alpha > 0.6) {
        const arm = s.r * 3.8;
        ctx.strokeStyle = s.tint;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(s.x - arm, s.y); ctx.lineTo(s.x + arm, s.y);
        ctx.moveTo(s.x, s.y - arm); ctx.lineTo(s.x, s.y + arm);
        ctx.stroke();
      }
    }

    // 2. Ambient glowing golden sky lanterns
    for (let i = 0; i < lanterns.length; i++) {
      const l = lanterns[i];
      l.y += l.vy;
      l.driftPhase += 0.012;
      l.x += Math.sin(l.driftPhase) * l.driftAmp;
      if (l.y < -60) {
        lanterns[i] = makeLantern(false);
        continue;
      }
      const w = 16 * l.scale;
      const h = 22 * l.scale;
      const gx = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, w * 2.6);
      gx.addColorStop(0, `rgba(255, 224, 150, ${l.alpha})`);
      gx.addColorStop(1, 'rgba(255, 160, 70, 0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = gx;
      ctx.beginPath();
      ctx.arc(l.x, l.y, w * 2.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = l.alpha * 1.15;
      ctx.fillStyle = '#f8c365';
      ctx.beginPath();
      ctx.roundRect(l.x - w / 2, l.y - h / 2, w, h, w * 0.35);
      ctx.fill();
      ctx.fillStyle = '#fff8d4';
      ctx.beginPath();
      ctx.arc(l.x, l.y + h * 0.14, w * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Drifting golden shimmer dust
    for (let i = 0; i < goldDust.length; i++) {
      const d = goldDust[i];
      d.x += d.vx;
      d.y += d.vy;
      d.phase += 0.03;
      if (d.y < -10) { d.y = height + 10; d.x = Math.random() * width; }
      ctx.globalAlpha = d.alpha * (0.6 + Math.sin(d.phase) * 0.4);
      ctx.fillStyle = '#ffe5a8';
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Shooting stars
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.x += st.vx;
      st.y += st.vy;
      st.life -= st.decay;
      if (st.life <= 0) { shootingStars.splice(i, 1); continue; }
      const grad = ctx.createLinearGradient(
        st.x, st.y, st.x - st.len, st.y - (st.vy / st.vx) * st.len
      );
      grad.addColorStop(0, `rgba(255, 244, 212, ${st.life})`);
      grad.addColorStop(0.35, `rgba(246, 201, 120, ${st.life * 0.55})`);
      grad.addColorStop(1, 'rgba(246, 201, 120, 0)');
      ctx.globalAlpha = 1;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.len, st.y - (st.vy / st.vx) * st.len);
      ctx.stroke();
    }

    // 5. Shockwave rings
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.08 + 0.8;
      sw.alpha -= 0.018;
      if (sw.alpha <= 0) { shockwaves.splice(i, 1); continue; }
      ctx.globalAlpha = sw.alpha;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 6. Rising fireworks rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const f = rockets[i];
      f.trail.push({ x: f.x, y: f.y });
      if (f.trail.length > 10) f.trail.shift();
      f.x += f.vx;
      f.y += f.vy;

      for (let t = 0; t < f.trail.length; t++) {
        ctx.globalAlpha = (t / f.trail.length) * 0.72;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.trail[t].x, f.trail[t].y, 2.2 * (t / f.trail.length), 0, Math.PI * 2);
        ctx.fill();
      }
      if (f.y <= f.targetY || Math.abs(f.y - f.targetY) < 10) {
        explodeFirework(f.x, f.y, f.palette, f.style);
        rockets.splice(i, 1);
      }
    }

    // 7. Burst particles with silky tails & twinkle crackle
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (!p.isFlash) {
        p.trail.push({ x: p.x, y: p.y });
        const maxTrail = p.willow ? 9 : 4;
        if (p.trail.length > maxTrail) p.trail.shift();
      }
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) { particles.splice(i, 1); continue; }

      if (p.isFlash) {
        ctx.globalAlpha = p.alpha;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        g.addColorStop(0, 'rgba(255, 248, 224, 0.92)');
        g.addColorStop(0.5, 'rgba(246, 201, 120, 0.35)');
        g.addColorStop(1, 'rgba(246, 201, 120, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      // Draw spark tail
      for (let t = 0; t < p.trail.length; t++) {
        ctx.globalAlpha = p.alpha * (t / p.trail.length) * (p.willow ? 0.62 : 0.42);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.trail[t].x, p.trail[t].y, p.size * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }

      const blink = p.twinkle ? (Math.random() > 0.25 ? 1 : 0.28) : 1;
      ctx.globalAlpha = p.alpha * blink;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(drawSky);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  drawSky();

  // Continuous Ambient Show! Fireworks bloom gently on their own right away
  setTimeout(() => burstCelebration(3), 400);
  setInterval(() => {
    if (document.hidden || prefersReducedMotion) return;
    launchFirework();
    if (Math.random() > 0.52) {
      setTimeout(() => launchFirework(), 320);
    }
  }, 2400);
  setInterval(spawnShootingStar, 4400);

  // Tap/click anywhere in sky for custom fireworks!
  document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .envelope-wrapper, .letter-paper, .polaroid-frame, .lightbox')) return;
    launchFirework(e.clientX, e.clientY);
  });

  // Richer golden sparkle trail on mouse move
  let lastSparkle = 0;
  const sparkleChars = ['✦', '✧', '⋆', '·'];
  document.addEventListener('pointermove', (e) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const now = performance.now();
    if (now - lastSparkle < 68) return;
    lastSparkle = now;

    const el = document.createElement('span');
    el.className = 'cursor-sparkle';
    el.textContent = sparkleChars[Math.floor(Math.random() * sparkleChars.length)];
    el.style.left = e.clientX + 'px';
    el.style.top = e.clientY + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 850);
  });

  // --------------------------------------------------------------------------
  // LIVE COUNTDOWN TO 2027
  // --------------------------------------------------------------------------
  const targetMidnight = new Date('2027-01-01T00:00:00');
  let midnightCelebrated = false;

  function updateCountdown() {
    const now = new Date();
    const diff = targetMidnight - now;

    if (diff <= 0) {
      countdownText.textContent = '✨';
      countdownClock.textContent = '2027';
      if (!midnightCelebrated) {
        midnightCelebrated = true;
        burstCelebration(9);
      }
      return;
    }

    const hrs = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    const pad = (n) => String(n).padStart(2, '0');
    countdownText.textContent = '2027';
    countdownClock.textContent = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // --------------------------------------------------------------------------
  // CURTAIN OPEN & NAME SPARKLE
  // --------------------------------------------------------------------------
  let showWorld = false;
  giftStage.addEventListener('click', () => {
    showWorld = !showWorld;
    curtainNameSwap.style.opacity = '0';
    setTimeout(() => {
      if (showWorld) {
        curtainSealLetter.textContent = 'S';
        curtainNameSwap.textContent = 'Shhhhhh.vani';
      } else {
        curtainSealLetter.textContent = 'H';
        curtainNameSwap.innerHTML = '<span class="name-humpty">Humpty</span>';
      }
      curtainNameSwap.style.opacity = '1';
    }, 150);
    ensureAudio();
    playSoftPop();
    const rect = giftStage.getBoundingClientRect();
    explodeFirework(rect.left + rect.width / 2, rect.top + rect.height / 2, pickPalette(), 'heart');
  });

  function openExperience() {
    ensureAudio();
    startMusicBox();
    playChimeSparkle();

    curtain.classList.add('is-open');
    document.body.classList.remove('locked');
    experience.classList.add('is-active');
    floatingHud.classList.add('visible');

    burstCelebration(7);
    setTimeout(triggerReveals, 250);
  }
  unwrapBtn.addEventListener('click', openExperience);

  fireworksBtn.addEventListener('click', () => {
    ensureAudio();
    playChimeSparkle();
    burstCelebration(7);
  });

  // Hero name bursts
  worldNameTap.addEventListener('click', (e) => {
    ensureAudio(); playSoftPop();
    explodeFirework(e.clientX, e.clientY, palettes[0], 'double');
  });
  humptyNameTap.addEventListener('click', (e) => {
    ensureAudio(); playChimeSparkle();
    explodeFirework(e.clientX, e.clientY, palettes[1], 'heart');
  });

  // --------------------------------------------------------------------------
  // SCROLL REVEAL & PROGRESS
  // --------------------------------------------------------------------------
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
  );
  function triggerReveals() {
    revealEls.forEach((el) => observer.observe(el));
  }

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.width = (docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0) + '%';
  }, { passive: true });

  // --------------------------------------------------------------------------
  // ENVELOPE UNFOLD & HIGHLIGHTED TYPEWRITER GLOW (Writes Once & Stays!)
  // --------------------------------------------------------------------------
  const letterBlocks = [
    {
      tag: 'p',
      segments: [
        { text: 'How strange it is ki last year tk toh hum tumko jante bhi nhi the buss mann tha baat krne ka aur bhagwan ne wo wish itna jaldi pura bhi kr diya. Bohot kam time main bohot jldi connect ho gye hum tumse aur ab toh ayesa hai ki life main kuch bhi ho toh sbse Pehle tumhe btane ka mann krta hai.' }
      ]
    },
    {
      tag: 'p',
      segments: [
        { text: 'Somewhere between the laughs and the stupid moments you became a family and honestly life would hit completely different without you. Tumhare sath hum uss waqt mile jb hum kisi naya dost dhund bhi nhi rhe the aur tumse baat krke ayesa lga ki isko toh bohot din se jante hai.' }
      ]
    },
    {
      tag: 'p',
      segments: [
        { text: 'I know ye saal tumhare liye bohot tough tha but wo bolte hai na ' },
        { text: '"Bura waqt hai kaat jyega".', highlight: true },
        { text: ' Tumhara success humko Khushi deta hai aur tumhara gir jaana humko chot pahuchata hai. So i just want to say you that you are the best person i have ever met and the closest one jiske sath hum kuch bhi bol dete hai without fear. I consider you as my best friend and i admire you a lotttt.' }
      ]
    },
    {
      tag: 'p',
      segments: [
        { text: 'I pray that 2027 is your year. You achieve everything you want. I wish all the 365 days brings you never ending unlimited happiness. Please Humpty humesha haste rho aur khus rho yrr ye tension wala face tumhare main suit nhi krta.' }
      ]
    },
    {
      tag: 'p',
      segments: [
        { text: 'Just keep one thing in mind chahe tumhare life main kitna bhi tough time aye, ya kabhi bhi dil bhaari lge, kabhi bhi gussa aye kisiko gaali dene ka mann kre, aur kabhi bhi rone ka mann kre' },
        { text: '(Pagal bilkul maat rona tere aankh main aansu humse nhi dekha jyega)', highlight: true },
        { text: ' you have me always there to listen you and solve all your problems.' }
      ]
    },
    {
      tag: 'p',
      segments: [
        { text: 'Yr ye sb emotional baatein hum nhi krte hai kabhi bhi but you are that one bond i never want to lose. I am always proud of you for who you are and for this year i will pray that everyday brings you loads of smile and unlimited happiness.' }
      ]
    },
    {
      tag: 'blockquote',
      className: 'letter-quote-card',
      segments: [
        { text: 'One more thing i want to tell you from the bottom of my heart "Tum Jaisi ho bilkul perfect ho buss khud pe daya krna band kro aur khudse pyar krna seekho.....tumhare smile kitni dangerous hai pta hai??!"' }
      ]
    }
  ];

  let letterStarted = false;
  let letterFinished = false;
  let typewriterTimer = null;

  function startTypewriterOnce() {
    if (letterStarted || letterFinished) return;
    letterStarted = true;
    letterTypeContent.innerHTML = '';

    const caret = document.createElement('span');
    caret.className = 'type-caret';

    let bIdx = 0;
    let sIdx = 0;
    let cIdx = 0;
    let blockEl = null;
    let segNode = null;

    function createBlock() {
      const blk = letterBlocks[bIdx];
      blockEl = document.createElement(blk.tag);
      if (blk.className) blockEl.className = blk.className;
      letterTypeContent.appendChild(blockEl);
      sIdx = 0;
      cIdx = 0;
      createSegment();
    }

    function createSegment() {
      const seg = letterBlocks[bIdx].segments[sIdx];
      if (seg.highlight) {
        segNode = document.createElement('span');
        segNode.className = 'letter-highlight';
        blockEl.appendChild(segNode);
      } else {
        segNode = document.createTextNode('');
        blockEl.appendChild(segNode);
      }
      blockEl.appendChild(caret);
    }

    function step() {
      if (bIdx >= letterBlocks.length) {
        caret.remove();
        letterFinished = true;
        letterSignoff.classList.add('is-shown');
        burstCelebration(3);
        return;
      }

      const seg = letterBlocks[bIdx].segments[sIdx];
      const text = seg.text;

      if (cIdx < text.length) {
        cIdx++;
        if (seg.highlight) {
          segNode.textContent = text.slice(0, cIdx);
        } else {
          segNode.nodeValue = text.slice(0, cIdx);
        }
        // Keep caret right after active segment
        blockEl.appendChild(caret);

        const ch = text[cIdx - 1];
        const delay = prefersReducedMotion ? 1 : (ch === '.' || ch === '?' || ch === '!' ? 150 : ch === ',' ? 65 : 22);
        typewriterTimer = setTimeout(step, delay);
      } else {
        sIdx++;
        if (sIdx < letterBlocks[bIdx].segments.length) {
          cIdx = 0;
          createSegment();
          typewriterTimer = setTimeout(step, 30);
        } else {
          bIdx++;
          if (bIdx < letterBlocks.length) {
            createBlock();
            typewriterTimer = setTimeout(step, 340);
          } else {
            caret.remove();
            letterFinished = true;
            letterSignoff.classList.add('is-shown');
            burstCelebration(4);
          }
        }
      }
    }

    createBlock();
    step();
  }

  function openEnvelope() {
    if (envelopeWrapper.classList.contains('opening')) return;
    ensureAudio();
    playChimeSparkle();
    envelopeWrapper.classList.add('opening');

    const rect = openEnvelopeBtn.getBoundingClientRect();
    explodeFirework(rect.left + rect.width / 2, rect.top + rect.height / 2, palettes[1], 'heart');
    burstCelebration(3);

    setTimeout(() => {
      envelopeWrapper.classList.add('is-hidden');
      letterPaperWrap.classList.add('is-open');
      requestAnimationFrame(() => letterPaperWrap.classList.add('is-shown'));
      letterPaperWrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(startTypewriterOnce, 450);
    }, 620);
  }

  envelopeWrapper.addEventListener('click', openEnvelope);
  envelopeWrapper.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); }
  });
  openEnvelopeBtn.addEventListener('click', (e) => { e.stopPropagation(); openEnvelope(); });

  // --------------------------------------------------------------------------
  // FINALE GRAND FIREWORKS SHOW
  // --------------------------------------------------------------------------
  function grandFinaleShow() {
    ensureAudio();
    playChimeSparkle();
    burstCelebration(9);
  }
  finaleBurstBtn.addEventListener('click', grandFinaleShow);
  big2027.addEventListener('click', grandFinaleShow);

  replayBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      document.body.classList.add('locked');
      curtain.classList.remove('is-open');
    }, 650);
  });
})();
