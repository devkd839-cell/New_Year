/* ============================================================================
   A LITTLE UNIVERSE FOR HUMPTY — INTERACTIVE ENGINE
   Pure vanilla JS: Canvas Sky + Fireworks, Web Audio Music Box, 3D Interactions
   ============================================================================ */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------------------------------------------------------------------------
  // DOM References
  // --------------------------------------------------------------------------
  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');
  const scrollProgress = document.getElementById('scrollProgress');
  const floatingHud = document.getElementById('floatingHud');
  const musicToggle = document.getElementById('musicToggle');
  const musicIcon = document.getElementById('musicIcon');
  const musicLabel = document.getElementById('musicLabel');
  const fireworksBtn = document.getElementById('fireworksBtn');

  const curtain = document.getElementById('curtain');
  const giftStage = document.getElementById('giftStage');
  const curtainSealLetter = document.getElementById('curtainSealLetter');
  const curtainNameSwap = document.getElementById('curtainNameSwap');
  const curtainHintLine = document.getElementById('curtainHintLine');
  const unwrapBtn = document.getElementById('unwrapBtn');
  const countdownText = document.getElementById('countdownText');
  const countdownClock = document.getElementById('countdownClock');

  const experience = document.getElementById('experience');
  const worldNameTap = document.getElementById('worldNameTap');
  const humptyNameTap = document.getElementById('humptyNameTap');
  const lensWorldBtn = document.getElementById('lensWorldBtn');
  const lensHumptyBtn = document.getElementById('lensHumptyBtn');
  const lensCaption = document.getElementById('lensCaption');

  const envelopeWrapper = document.getElementById('envelopeWrapper');
  const openEnvelopeBtn = document.getElementById('openEnvelopeBtn');
  const letterPaperWrap = document.getElementById('letterPaperWrap');
  const modeFullBtn = document.getElementById('modeFullBtn');
  const modeTypeBtn = document.getElementById('modeTypeBtn');
  const refoldBtn = document.getElementById('refoldBtn');
  const letterFullContent = document.getElementById('letterFullContent');
  const letterTypeContent = document.getElementById('letterTypeContent');

  const ventBtn = document.getElementById('ventBtn');
  const ventStatus = document.getElementById('ventStatus');
  const fixSmileBtn = document.getElementById('fixSmileBtn');

  const jarStage = document.getElementById('jarStage');
  const pullWishBtn = document.getElementById('pullWishBtn');
  const wishNoteDisplay = document.getElementById('wishNoteDisplay');
  const wishDayBadge = document.getElementById('wishDayBadge');
  const wishNoteText = document.getElementById('wishNoteText');

  const lanternForm = document.getElementById('lanternForm');
  const lanternInput = document.getElementById('lanternInput');
  const lanternFeedback = document.getElementById('lanternFeedback');
  const lanternCountChip = document.getElementById('lanternCountChip');

  const big2027 = document.getElementById('big2027');
  const finaleBurstBtn = document.getElementById('finaleBurstBtn');
  const smileCountEl = document.getElementById('smileCount');
  const replayBtn = document.getElementById('replayBtn');
  const toastEl = document.getElementById('toast');

  // --------------------------------------------------------------------------
  // Toast Helper
  // --------------------------------------------------------------------------
  let toastTimer = null;
  function showToast(msg, duration = 2600) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, duration);
  }

  // --------------------------------------------------------------------------
  // WEB AUDIO: Gentle Music Box & Sparkle Chimes (Zero External Files!)
  // --------------------------------------------------------------------------
  let audioCtx = null;
  let isMusicPlaying = false;
  let musicLoopTimer = null;
  let melodyStep = 0;

  // Warm nostalgic C-major / A-minor celesta arpeggio progression (Hz)
  const melodyNotes = [
    523.25, 659.25, 783.99, 659.25, 880.00, 783.99, 659.25, 587.33,
    440.00, 523.25, 659.25, 523.25, 783.99, 659.25, 587.33, 523.25,
    349.23, 440.00, 523.25, 659.25, 783.99, 659.25, 523.25, 440.00,
    392.00, 493.88, 587.33, 783.99, 659.25, 587.33, 523.25, 0
  ];
  const bassNotes = {
    0: 130.81, // C3
    8: 110.00, // A2
    16: 87.31, // F2
    24: 98.00  // G2
  };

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

  function playNote(freq, duration = 1.4, volume = 0.045, type = 'sine') {
    const ctxAudio = ensureAudio();
    if (!ctxAudio || !freq) return;
    const now = ctxAudio.currentTime;
    const osc = ctxAudio.createOscillator();
    const gain = ctxAudio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Subtle shimmer harmonic for music-box feel
    const overtone = ctxAudio.createOscillator();
    const overGain = ctxAudio.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.exponentialRampToValueAtTime(volume * 0.22, now + 0.015);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

    osc.connect(gain);
    gain.connect(ctxAudio.destination);
    overtone.connect(overGain);
    overGain.connect(ctxAudio.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  function playChimeSparkle() {
    if (!audioCtx || audioCtx.state !== 'running') return;
    const notes = [659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      setTimeout(() => playNote(n, 0.9, 0.032, 'sine'), idx * 80);
    });
  }

  function playSoftPop() {
    if (!audioCtx || audioCtx.state !== 'running') return;
    playNote(880, 0.28, 0.028, 'triangle');
  }

  function startMusicBox() {
    ensureAudio();
    if (isMusicPlaying) return;
    isMusicPlaying = true;
    musicToggle.classList.add('is-playing');
    musicIcon.textContent = '';
    musicLabel.textContent = 'Music On';

    const tick = () => {
      if (!isMusicPlaying) return;
      const idx = melodyStep % melodyNotes.length;
      const note = melodyNotes[idx];
      if (note > 0) playNote(note, 1.55, 0.036, 'sine');
      if (bassNotes[idx]) playNote(bassNotes[idx], 2.8, 0.028, 'triangle');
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
    musicLabel.textContent = 'Music Box';
  }

  musicToggle.addEventListener('click', () => {
    if (isMusicPlaying) {
      stopMusicBox();
      showToast('Music box paused');
    } else {
      startMusicBox();
      showToast('Gentle New Year music box on ♪');
    }
  });

  // --------------------------------------------------------------------------
  // CANVAS SKY: Stars, Shooting Stars & Interactive Fireworks
  // --------------------------------------------------------------------------
  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let stars = [];
  let shootingStars = [];
  let fireworks = [];
  let particles = [];

  const warmPalette = ['#ffe4a8', '#f6c978', '#f6a8bc', '#ffcfb0', '#fff7eb', '#ffd27a'];
  const worldPalette = ['#edf1ff', '#c7d2f2', '#9fb1e6', '#ffffff', '#d8d2f8'];

  function getActivePalette() {
    return document.body.classList.contains('mode-world') ? worldPalette : warmPalette;
  }

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
  }

  function buildStars() {
    const count = Math.min(Math.floor((width * height) / 9500), 150);
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.45,
        baseAlpha: Math.random() * 0.55 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.018 + 0.008,
        tint: warmPalette[Math.floor(Math.random() * warmPalette.length)]
      });
    }
  }

  function spawnShootingStar() {
    if (prefersReducedMotion || shootingStars.length > 1) return;
    shootingStars.push({
      x: Math.random() * width * 0.75,
      y: Math.random() * height * 0.35,
      vx: Math.random() * 6 + 6.5,
      vy: Math.random() * 3 + 2.5,
      len: Math.random() * 85 + 70,
      life: 1,
      decay: 0.018
    });
  }

  function launchFirework(targetX, targetY) {
    const palette = getActivePalette();
    const x = targetX !== undefined ? targetX : Math.random() * width * 0.76 + width * 0.12;
    const y = targetY !== undefined ? targetY : Math.random() * height * 0.42 + height * 0.1;
    const startX = x + (Math.random() - 0.5) * 90;
    const startY = height + 10;
    const color = palette[Math.floor(Math.random() * palette.length)];

    fireworks.push({
      x: startX,
      y: startY,
      targetX: x,
      targetY: y,
      vx: (x - startX) / 26,
      vy: (y - startY) / 26,
      color,
      trail: []
    });
  }

  function explodeFirework(x, y, baseColor, burstCount = 56) {
    const palette = getActivePalette();
    const count = prefersReducedMotion ? 16 : burstCount;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
      const speed = Math.random() * 4.2 + 1.4;
      const color = Math.random() > 0.35 ? baseColor : palette[Math.floor(Math.random() * palette.length)];
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: Math.random() * 0.016 + 0.011,
        size: Math.random() * 2.4 + 1.1,
        color,
        gravity: 0.055,
        drag: 0.975
      });
    }
    // Warm center flash glow
    particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      alpha: 0.75,
      decay: 0.06,
      size: 28,
      color: '#fff7e0',
      gravity: 0,
      drag: 1,
      isFlash: true
    });
  }

  function burstCelebration(count = 5) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const tx = width * (0.14 + Math.random() * 0.72);
        const ty = height * (0.14 + Math.random() * 0.36);
        launchFirework(tx, ty);
      }, i * 190);
    }
  }

  let frameId = null;
  function animateSky() {
    ctx.clearRect(0, 0, width, height);

    // Draw twinkling stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.speed;
      const alpha = s.baseAlpha + Math.sin(s.phase) * 0.25;
      ctx.globalAlpha = Math.max(0.1, Math.min(1, alpha));
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw shooting stars
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.x += st.vx;
      st.y += st.vy;
      st.life -= st.decay;
      if (st.life <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }
      const grad = ctx.createLinearGradient(
        st.x,
        st.y,
        st.x - st.len,
        st.y - (st.vy / st.vx) * st.len
      );
      grad.addColorStop(0, `rgba(255, 240, 198, ${st.life})`);
      grad.addColorStop(1, 'rgba(255, 240, 198, 0)');
      ctx.globalAlpha = 1;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.len, st.y - (st.vy / st.vx) * st.len);
      ctx.stroke();
    }

    // Rising fireworks rockets
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.trail.push({ x: f.x, y: f.y });
      if (f.trail.length > 8) f.trail.shift();

      f.x += f.vx;
      f.y += f.vy;

      // Trail
      for (let t = 0; t < f.trail.length; t++) {
        ctx.globalAlpha = (t / f.trail.length) * 0.5;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(f.trail[t].x, f.trail[t].y, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (f.y <= f.targetY || Math.abs(f.y - f.targetY) < 10) {
        explodeFirework(f.x, f.y, f.color);
        fireworks.splice(i, 1);
      }
    }

    // Burst particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.alpha;
      if (p.isFlash) {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        g.addColorStop(0, 'rgba(255, 245, 214, 0.85)');
        g.addColorStop(1, 'rgba(246, 201, 120, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    frameId = requestAnimationFrame(animateSky);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  animateSky();
  setInterval(spawnShootingStar, 6200);

  // Tap/click anywhere in sky (not on interactive controls) to launch fireworks
  document.addEventListener('click', (e) => {
    if (curtain.classList.contains('is-open') === false) return;
    const interactive = e.target.closest('button, a, input, textarea, .flip-card, .envelope-wrapper, .letter-paper, .jar-stage, .lens-switch');
    if (interactive) return;
    launchFirework(e.clientX, e.clientY);
  });

  // Subtle sparkle trail (desktop mouse / light throttling)
  let lastSparkle = 0;
  const sparkleChars = ['✦', '✧', '·', '⋆'];
  document.addEventListener('pointermove', (e) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const now = performance.now();
    if (now - lastSparkle < 95) return;
    lastSparkle = now;

    const el = document.createElement('span');
    el.className = 'cursor-sparkle';
    el.textContent = sparkleChars[Math.floor(Math.random() * sparkleChars.length)];
    el.style.left = e.clientX + 'px';
    el.style.top = e.clientY + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 800);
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
      countdownText.textContent = 'Welcome to';
      countdownClock.textContent = '2027 ✨';
      if (!midnightCelebrated) {
        midnightCelebrated = true;
        if (curtain.classList.contains('is-open')) {
          burstCelebration(7);
          showToast('HAPPY NEW YEAR 2027 HUMPTYY!! 🎆✨', 4500);
        }
      }
      return;
    }

    const hrs = Math.floor(diff / (1000 * 60 * 60));
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    const pad = (n) => String(n).padStart(2, '0');
    countdownText.textContent = 'Counting down to 2027:';
    countdownClock.textContent = `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // --------------------------------------------------------------------------
  // CHAPTER 0: CURTAIN INTERACTION & UNWRAP
  // --------------------------------------------------------------------------
  let peekedHumpty = false;
  giftStage.addEventListener('click', () => {
    peekedHumpty = !peekedHumpty;
    curtainNameSwap.style.opacity = '0';
    curtainNameSwap.style.transform = 'translateY(6px)';

    setTimeout(() => {
      if (peekedHumpty) {
        curtainSealLetter.textContent = 'H';
        curtainNameSwap.innerHTML = '<span class="name-humpty">Humpty ✨</span>';
        curtainHintLine.textContent = 'hehe, yes — mere liye toh tu mera Humpty hai!';
      } else {
        curtainSealLetter.textContent = 'S';
        curtainNameSwap.textContent = 'Shhhhhh.vani';
        curtainHintLine.textContent = 'tap the seal to see who I really mean...';
      }
      curtainNameSwap.style.opacity = '1';
      curtainNameSwap.style.transform = 'translateY(0)';
    }, 180);

    ensureAudio();
    playSoftPop();
    const rect = giftStage.getBoundingClientRect();
    explodeFirework(rect.left + rect.width / 2, rect.top + rect.height / 2, '#f6c978', 26);
  });

  function openExperience() {
    ensureAudio();
    startMusicBox();
    playChimeSparkle();

    curtain.classList.add('is-open');
    document.body.classList.remove('locked');
    experience.classList.add('is-active');
    floatingHud.classList.add('visible');

    // Welcome fireworks burst!
    setTimeout(() => burstCelebration(5), 250);
    setTimeout(() => triggerReveals(), 300);
  }

  unwrapBtn.addEventListener('click', openExperience);

  fireworksBtn.addEventListener('click', () => {
    ensureAudio();
    playChimeSparkle();
    burstCelebration(6);
    showToast('Lighting up the 2027 sky for you! 🎆');
  });

  // --------------------------------------------------------------------------
  // SCROLL PROGRESS & REVEAL ANIMATIONS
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
    { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
  );

  function triggerReveals() {
    revealEls.forEach((el) => observer.observe(el));
  }

  window.addEventListener(
    'scroll',
    () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      scrollProgress.style.width = pct + '%';
    },
    { passive: true }
  );

  // --------------------------------------------------------------------------
  // CHAPTER 1: INTERACTIVE LENS SWITCHER
  // --------------------------------------------------------------------------
  function setLens(mode) {
    if (mode === 'world') {
      document.body.classList.add('mode-world');
      lensWorldBtn.classList.add('is-active');
      lensHumptyBtn.classList.remove('is-active');
      lensCaption.textContent = 'Cool, quiet, mysterious — Shhhhhh.vani mode.';
    } else {
      document.body.classList.remove('mode-world');
      lensHumptyBtn.classList.add('is-active');
      lensWorldBtn.classList.remove('is-active');
      lensCaption.textContent = 'Warm chaos, dangerous smile, zero tension allowed.';
      const rect = humptyNameTap.getBoundingClientRect();
      explodeFirework(rect.left + rect.width / 2, rect.top + rect.height / 2, '#f6c978', 32);
    }
    ensureAudio();
    playSoftPop();
  }

  lensWorldBtn.addEventListener('click', () => setLens('world'));
  lensHumptyBtn.addEventListener('click', () => setLens('humpty'));
  worldNameTap.addEventListener('click', () => setLens('world'));
  humptyNameTap.addEventListener('click', () => {
    setLens('humpty');
    showToast('Always my favorite Humpty ✨');
  });

  // --------------------------------------------------------------------------
  // CHAPTER 3: ENVELOPE UNFOLD & TYPEWRITER VERBATIM MODE
  // --------------------------------------------------------------------------
  const verbatimParagraphs = [
    'How strange it is ki last year tk toh hum tumko jante bhi nhi the buss mann tha baat krne ka aur bhagwan ne wo wish itna jaldi pura bhi kr diya. Bohot kam time main bohot jldi connect ho gye hum tumse aur ab toh ayesa hai ki life main kuch bhi ho toh sbse Pehle tumhe btane ka mann krta hai.',
    'Somewhere between the laughs and the stupid moments you became a family and honestly life would hit completely different without you. Tumhare sath hum uss waqt mile jb hum kisi naya dost dhund bhi nhi rhe the aur tumse baat krke ayesa lga ki isko toh bohot din se jante hai.',
    'I know ye saal tumhare liye bohot tough tha but wo bolte hai na "Bura waqt hai kaat jyega". Tumhara success humko Khushi deta hai aur tumhara gir jaana humko chot pahuchata hai. So i just want to say you that you are the best person i have ever met and the closest one jiske sath hum kuch bhi bol dete hai without fear. I consider you as my best friend and i admire you a lotttt.',
    'I pray that 2027 is your year. You achieve everything you want. I wish all the 365 days brings you never ending unlimited happiness. Please Humpty humesha haste rho aur khus rho yrr ye tension wala face tumhare main suit nhi krta.',
    'Just keep one thing in mind chahe tumhare life main kitna bhi tough time aye, ya kabhi bhi dil bhaari lge, kabhi bhi gussa aye kisiko gaali dene ka mann kre, aur kabhi bhi rone ka mann kre(Pagal bilkul maat rona tere aankh main aansu humse nhi dekha jyega) you have me always there to listen you and solve all your problems.',
    'Yr ye sb emotional baatein hum nhi krte hai kabhi bhi but you are that one bond i never want to lose. I am always proud of you for who you are and for this year i will pray that everyday brings you loads of smile and unlimited happiness.',
    'One more thing i want to tell you from the bottom of my heart "Tum Jaisi ho bilkul perfect ho buss khud pe daya krna band kro aur khudse pyar krna seekho.....tumhare smile kitni dangerous hai pta hai??!"'
  ];

  let typewriterTimer = null;

  function stopTypewriter() {
    clearTimeout(typewriterTimer);
  }

  function startTypewriter() {
    stopTypewriter();
    letterFullContent.style.display = 'none';
    letterTypeContent.style.display = 'block';
    letterTypeContent.innerHTML = '';

    let pIdx = 0;
    let cIdx = 0;
    let pEl = document.createElement('p');
    const caret = document.createElement('span');
    caret.className = 'type-caret';
    letterTypeContent.appendChild(pEl);

    function step() {
      if (pIdx >= verbatimParagraphs.length) {
        caret.remove();
        return;
      }
      const text = verbatimParagraphs[pIdx];
      if (cIdx <= text.length) {
        pEl.textContent = text.slice(0, cIdx);
        pEl.appendChild(caret);
        cIdx++;
        const ch = text[cIdx - 1];
        const delay = ch === '.' || ch === '?' || ch === '!' ? 160 : ch === ',' ? 65 : 22;
        typewriterTimer = setTimeout(step, delay);
      } else {
        pIdx++;
        cIdx = 0;
        if (pIdx < verbatimParagraphs.length) {
          pEl = document.createElement('p');
          letterTypeContent.appendChild(pEl);
          typewriterTimer = setTimeout(step, 320);
        } else {
          caret.remove();
        }
      }
    }
    step();
  }

  function showFullLetter() {
    stopTypewriter();
    letterTypeContent.style.display = 'none';
    letterFullContent.style.display = 'block';
    modeFullBtn.classList.add('is-active');
    modeTypeBtn.classList.remove('is-active');
  }

  function openEnvelope() {
    if (envelopeWrapper.classList.contains('opening')) return;
    ensureAudio();
    playChimeSparkle();
    envelopeWrapper.classList.add('opening');

    const rect = openEnvelopeBtn.getBoundingClientRect();
    explodeFirework(rect.left + rect.width / 2, rect.top + rect.height / 2, '#f6c978', 42);

    setTimeout(() => {
      envelopeWrapper.classList.add('is-hidden');
      letterPaperWrap.classList.add('is-open');
      requestAnimationFrame(() => {
        letterPaperWrap.classList.add('is-shown');
      });
      letterPaperWrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 620);
  }

  envelopeWrapper.addEventListener('click', openEnvelope);
  envelopeWrapper.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });
  openEnvelopeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openEnvelope();
  });

  refoldBtn.addEventListener('click', () => {
    stopTypewriter();
    showFullLetter();
    letterPaperWrap.classList.remove('is-shown');
    setTimeout(() => {
      letterPaperWrap.classList.remove('is-open');
      envelopeWrapper.classList.remove('is-hidden', 'opening');
    }, 350);
  });

  modeFullBtn.addEventListener('click', showFullLetter);
  modeTypeBtn.addEventListener('click', () => {
    modeTypeBtn.classList.add('is-active');
    modeFullBtn.classList.remove('is-active');
    startTypewriter();
  });

  // --------------------------------------------------------------------------
  // CHAPTER 4: EMERGENCY SUPPORT KIT (3D FLIP CARDS)
  // --------------------------------------------------------------------------
  const flipCards = document.querySelectorAll('.flip-card');
  flipCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.mini-action-btn')) return;
      card.classList.toggle('is-flipped');
      ensureAudio();
      playSoftPop();
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('is-flipped');
      }
    });
  });

  // Vent Button inside Card 2
  let ventCount = 0;
  const ventReplies = [
    'Puff #1 released! Deep breath...',
    'Puff #2 gone! Okay, they deserve a side-eye.',
    'Puff #3! Sending official backup judging squad.',
    'Puff #4! Drink water & text me full gossip.',
    'Gussa neutralized! Smile coming in 3... 2... 1... ✨'
  ];
  ventBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const reply = ventReplies[ventCount % ventReplies.length];
    ventStatus.textContent = reply;
    ventCount++;
    const rect = ventBtn.getBoundingClientRect();
    explodeFirework(rect.left + rect.width / 2, rect.top, '#f6a8bc', 24);
    ensureAudio();
    playSoftPop();
  });

  // Fix Smile Button inside Card 3
  fixSmileBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    ensureAudio();
    playChimeSparkle();
    burstCelebration(3);
    spawnFloatingWord(e.clientX, e.clientY, 'No tears allowed! 💛');
    showToast('There it is — that dangerous smile! ✨');
  });

  // --------------------------------------------------------------------------
  // CHAPTER 5: 365-DAY WISH JAR
  // --------------------------------------------------------------------------
  const wishes = [
    'Your hard work quietly turns into your loudest win.',
    'Zero tension face allowed — only goofy uncontrollable laughter today.',
    'Random good news arrives right when you least expect it.',
    'A calm, happy morning where everything simply falls into place.',
    'You look in the mirror and finally see how amazing you actually are.',
    'Someone reminds you how lucky they are to know you.',
    'A day full of stupid jokes and 2am-level giggles.',
    'That one thing you kept stressing about? Completely solved.',
    'Your smile accidentally ruins someone’s bad mood in the best way.',
    'A surprise blessing that makes you go "bhagwan sun liya!"',
    'Confidence level: 1000%. Self-doubt level: 0%.',
    'Good food, cozy playlist, zero overthinking.',
    'A memory so happy you’ll still laugh about it in 2030.',
    'Everything tough from last year officially becomes a closed chapter.',
    'You achieve something that once felt impossible.',
    'Peace of mind so deep it feels like warm sunlight.',
    'A day where you choose yourself first — guilt-free.',
    'Never ending, unlimited happiness — starting right now.',
    'Your biggest dream takes a giant step closer to reality.',
    'Reminder: you are the best person in the room. Period.',
    'A win so sweet you’ll want to call and share it first.',
    '365 days of being proudly, unapologetically Humpty! 👑'
  ];
  let lastWishIdx = -1;

  function pullWish() {
    jarStage.classList.remove('shaking');
    void jarStage.offsetWidth; // trigger reflow
    jarStage.classList.add('shaking');

    let idx = Math.floor(Math.random() * wishes.length);
    if (idx === lastWishIdx) idx = (idx + 1) % wishes.length;
    lastWishIdx = idx;

    const randomDay = Math.floor(Math.random() * 365) + 1;
    wishDayBadge.textContent = `Day ${randomDay} of 365`;
    wishNoteText.textContent = wishes[idx];

    wishNoteDisplay.classList.remove('pop');
    void wishNoteDisplay.offsetWidth;
    wishNoteDisplay.classList.add('pop');

    ensureAudio();
    playChimeSparkle();
    const rect = jarStage.getBoundingClientRect();
    explodeFirework(rect.left + rect.width / 2, rect.top + 30, '#ffe4a8', 22);
  }

  pullWishBtn.addEventListener('click', pullWish);
  jarStage.addEventListener('click', pullWish);
  jarStage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pullWish();
    }
  });

  // --------------------------------------------------------------------------
  // CHAPTER 5: SKY LANTERN RELEASER (Private LocalStorage Memory)
  // --------------------------------------------------------------------------
  const LANTERN_KEY = 'humpty_2027_lantern_count';
  let lanternCount = parseInt(localStorage.getItem(LANTERN_KEY) || '0', 10) || 0;

  function updateLanternCountUI() {
    if (lanternCount > 0) {
      lanternCountChip.textContent = `${lanternCount} wish lantern${lanternCount === 1 ? '' : 's'} sent to the 2027 stars ✨`;
    } else {
      lanternCountChip.textContent = 'Saved privately in your browser';
    }
  }
  updateLanternCountUI();

  function spawnFlyingLantern(label) {
    const el = document.createElement('div');
    el.className = 'flying-lantern';
    el.style.left = (25 + Math.random() * 50) + 'vw';
    el.style.setProperty('--drift-x', (Math.random() * 90 - 45) + 'px');
    el.style.setProperty('--drift-x2', (Math.random() * 140 - 70) + 'px');

    const body = document.createElement('div');
    body.className = 'fl-body';
    const tag = document.createElement('div');
    tag.className = 'fl-label';
    tag.textContent = label || '2027 wish ✨';

    el.appendChild(body);
    el.appendChild(tag);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 7400);
  }

  lanternForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const wish = lanternInput.value.trim();
    if (!wish) {
      lanternFeedback.textContent = 'Write even one tiny wish first ✨';
      lanternInput.focus();
      return;
    }

    ensureAudio();
    playChimeSparkle();
    spawnFlyingLantern(wish);
    launchFirework(window.innerWidth * (0.3 + Math.random() * 0.4), window.innerHeight * 0.25);

    lanternCount++;
    localStorage.setItem(LANTERN_KEY, String(lanternCount));
    updateLanternCountUI();

    lanternInput.value = '';
    lanternFeedback.textContent = 'Your lantern is floating to 2027. May it come true! 🏮';
  });

  // --------------------------------------------------------------------------
  // CHAPTER 6: GRAND FINALE — UNLIMITED SMILES
  // --------------------------------------------------------------------------
  const burstWords = [
    'Dangerous smile! ✨',
    '2027 is yours!',
    'Zero tension face!',
    'Proud of you! 💛',
    'Humptyy! 👑',
    'Unlimited happiness!',
    'Always here for you!',
    'Never stop laughing!'
  ];
  let smileCount = 0;

  function spawnFloatingWord(x, y, text) {
    const el = document.createElement('span');
    el.className = 'floating-burst-word';
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.setProperty('--bx', (Math.random() * 110 - 55) + 'px');
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2100);
  }

  function triggerUnlimitedSmiles(e) {
    ensureAudio();
    playChimeSparkle();
    burstCelebration(6);

    smileCount++;
    smileCountEl.textContent = String(smileCount);

    const rect = finaleBurstBtn.getBoundingClientRect();
    const baseX = e && e.clientX ? e.clientX : rect.left + rect.width / 2;
    const baseY = e && e.clientY ? e.clientY : rect.top;

    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const word = burstWords[Math.floor(Math.random() * burstWords.length)];
        spawnFloatingWord(
          baseX + (Math.random() * 140 - 70),
          baseY - Math.random() * 30,
          word
        );
      }, i * 160);
    }
  }

  finaleBurstBtn.addEventListener('click', triggerUnlimitedSmiles);
  big2027.addEventListener('click', (e) => {
    ensureAudio();
    playChimeSparkle();
    burstCelebration(5);
    spawnFloatingWord(e.clientX, e.clientY, 'Happy 2027! 🎆');
  });

  replayBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      document.body.classList.add('locked');
      curtain.classList.remove('is-open');
    }, 650);
  });
})();
