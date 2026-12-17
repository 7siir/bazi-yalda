(() => {
  'use strict';

  const ART = window.YALDA_ART || {};
  const artHtml = (key) => ART[key] || '';

  /* ================= وضعیت بازی ================= */
  const state = {
    name: '',
    gender: 'girl',
    photoDataUrl: '',
    hasCustomPhoto: false,
    stageIndex: 0,
    stars: 0,
    completed: {},
    soundOn: true,
    snowmanStep: 0,
    hafezIdx: 0,
  };

  let activeTimers = [];
  function clearStageTimers() {
    activeTimers.forEach((id) => { clearInterval(id); clearTimeout(id); });
    activeTimers = [];
  }

  /* ================= اشعار و فال‌های حافظ شب یلدا ================= */
  const HAFEZ_POEMS = [
    {
      verse: 'درخت دوستی بنشان که کام دل به بار آرد\nنهال دشمنی برکن که رنج بی‌شمار آرد',
      meaning: 'معنی کودکانه: هر وقت با خانواده و دوستات مهربان باشی، دلت همیشه شاد و پر از لبخند می‌مونه!',
    },
    {
      verse: 'رسید مژده که ایام غم نخواهد ماند\nچنان نماند و چنین نیز هم نخواهد ماند',
      meaning: 'معنی کودکانه: خبرهای خیلی خوب و روزهای شاد و پر از خنده در راه هست!',
    },
    {
      verse: 'دوش وقت سحر از غصه نجاتم دادند\nوندر آن ظلمت شب آب حیاتم دادند',
      meaning: 'معنی کودکانه: بعد از طولانی‌ترین شب سال، خورشید مهربون طلوع می‌کنه و سالی پر از شادی برات میاره!',
    },
    {
      verse: 'مژده ای دل که مسیحا نفسی می‌آید\nکه ز انفاس خوشش بوی کسی می‌آید',
      meaning: 'معنی کودکانه: زمستون برفی و زیبا با کلی شادی، بازی و اتفاق‌های قشنگ برات اومده!',
    },
  ];

  /* ================= المنت‌ها ================= */
  const welcomeScreen = document.getElementById('welcomeScreen');
  const gameScreen = document.getElementById('gameScreen');
  const endingScreen = document.getElementById('endingScreen');
  const certificateScreen = document.getElementById('certificateScreen');
  const btnGoCertificate = document.getElementById('btnGoCertificate');
  const btnBackToParty = document.getElementById('btnBackToParty');
  const certStageTitle = document.getElementById('certStageTitle');

  const profileForm = document.getElementById('profileForm');
  const childNameInput = document.getElementById('childName');
  const childPhotoInput = document.getElementById('childPhoto');
  const photoImg = document.getElementById('photoImg');
  const photoPlaceholder = document.getElementById('photoPlaceholder');
  const btnIntroVoice = document.getElementById('btnIntroVoice');

  const playerPill = document.getElementById('playerPill');
  const miniAvatar = document.getElementById('miniAvatar');
  const miniName = document.getElementById('miniName');
  const starCountEl = document.getElementById('starCount');
  const btnReplayVoice = document.getElementById('btnReplayVoice');
  const btnToggleSound = document.getElementById('btnToggleSound');

  const stageBadge = document.getElementById('stageBadge');
  const stageTitleMini = document.getElementById('stageTitleMini');
  const progressFill = document.getElementById('progressFill');
  const stageDots = document.getElementById('stageDots');
  const stageHeading = document.getElementById('stageHeading');
  const stagePrompt = document.getElementById('stagePrompt');
  const stageBody = document.getElementById('stageBody');
  const stageFeedback = document.getElementById('stageFeedback');
  const btnStageVoice = document.getElementById('btnStageVoice');
  const btnPrevStage = document.getElementById('btnPrevStage');
  const btnNextStage = document.getElementById('btnNextStage');

  const endingTitle = document.getElementById('endingTitle');
  const endingSubtitle = document.getElementById('endingSubtitle');
  const grandFinaleScene = document.getElementById('grandFinaleScene');
  const hafezPoemVerse = document.getElementById('hafezPoemVerse');
  const hafezPoemMeaning = document.getElementById('hafezPoemMeaning');
  const btnNewHafezPoem = document.getElementById('btnNewHafezPoem');
  const positiveBadges = document.getElementById('positiveBadges');
  const certCanvas = document.getElementById('certCanvas');
  const btnDownloadCert = document.getElementById('btnDownloadCert');
  const btnPrintCert = document.getElementById('btnPrintCert');
  const btnReplayGame = document.getElementById('btnReplayGame');
  const toastEl = document.getElementById('toast');

  const toFaNum = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2400);
  }

  /* ================= افکت انفجار ستاره و جرقه‌های شاد روی کلیک ================= */
  function spawnSparkles(x, y, symbols = ['✨', '⭐', '❄️', '❤️']) {
    const cx = x || window.innerWidth / 2;
    const cy = y || window.innerHeight / 2;
    for (let i = 0; i < 8; i++) {
      const el = document.createElement('span');
      el.className = 'sparkle-particle';
      el.textContent = symbols[i % symbols.length];
      const ang = (Math.PI * 2 * i) / 8 + (Math.random() * 0.4);
      const dist = 48 + Math.random() * 56;
      el.style.left = cx + 'px';
      el.style.top = cy + 'px';
      el.style.setProperty('--tx', `${Math.cos(ang) * dist}px`);
      el.style.setProperty('--ty', `${Math.sin(ang) * dist - 20}px`);
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 750);
    }
  }


  /* ================= موتور کشیدن و رها کردن (Drag & Drop) برای ماوس و لمس ================= */
  function attachDragDrop(el, targetEl, opts) {
    el.classList.add('draggable-item');
    el.addEventListener('pointerdown', (e) => {
      if (el.classList.contains('placed')) return;
      e.preventDefault();
      ensureAudioCtx();
      try { el.setPointerCapture(e.pointerId); } catch (_) {}

      const startX = e.clientX;
      const startY = e.clientY;
      let moved = false;

      const ghost = document.createElement('div');
      ghost.className = 'drag-ghost';
      ghost.innerHTML = `${artHtml(opts.art)}<span>${opts.label || ''}</span>`;
      ghost.style.left = startX + 'px';
      ghost.style.top = startY + 'px';
      document.body.appendChild(ghost);
      el.classList.add('is-dragging');

      const isInsideTarget = (x, y) => {
        const r = targetEl.getBoundingClientRect();
        const pad = 38;
        return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
      };

      const onMove = (ev) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (Math.hypot(dx, dy) > 8) moved = true;
        ghost.style.left = ev.clientX + 'px';
        ghost.style.top = ev.clientY + 'px';
        targetEl.classList.toggle('drag-over', isInsideTarget(ev.clientX, ev.clientY));
      };

      const finish = (ev) => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', finish);
        el.removeEventListener('pointercancel', finish);
        ghost.remove();
        el.classList.remove('is-dragging');
        targetEl.classList.remove('drag-over');

        if (isInsideTarget(ev.clientX, ev.clientY)) {
          opts.onDrop(ev.clientX, ev.clientY);
        } else if (!moved) {
          showToast(opts.dragTip || 'انگشتت رو نگه دار و بکش بذار سر جاش! ✋');
        }
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', finish);
      el.addEventListener('pointercancel', finish);
    });
  }

  /* ================= برفِ در حال بارش ================= */
  (function initSnow() {
    const canvas = document.getElementById('snowCanvas');
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    const flakes = [];
    const COUNT = 95;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < COUNT; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 3.6 + 1.2,
        speed: Math.random() * 1.4 + 0.5,
        drift: Math.random() * 0.8 - 0.4,
        alpha: Math.random() * 0.65 + 0.3,
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${f.alpha})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        f.y += f.speed;
        f.x += f.drift + Math.sin(f.y * 0.015) * 0.35;
        if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
        if (f.x > w + 8) f.x = -8;
        if (f.x < -8) f.x = w + 8;
      }
      requestAnimationFrame(draw);
    }
    draw();
  })();

  /* ================= موتور صوتی خودکار Base64 ================= */
  let audioCtx = null;
  let activeVoiceNode = null;
  let currentAudio = null;
  let lastVoiceKey = 'intro';
  let pendingAutoKey = null;
  let voiceSeq = 0;
  const decodedCache = {};

  function ensureAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function dataUriToArrayBuffer(dataUri) {
    const b64 = String(dataUri || '').split(',')[1] || '';
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  function playSfx(type) {
    if (!state.soundOn) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const tone = (freq, dur, delay = 0, vol = 0.07, wave = 'sine') => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = wave;
      o.frequency.setValueAtTime(freq, now + delay);
      g.gain.setValueAtTime(0.0001, now + delay);
      g.gain.exponentialRampToValueAtTime(vol, now + delay + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now + delay);
      o.stop(now + delay + dur + 0.02);
    };

    if (type === 'pop') {
      tone(520, 0.08, 0, 0.09, 'triangle');
      tone(780, 0.07, 0.03, 0.07, 'sine');
    } else if (type === 'good') {
      tone(523, 0.14, 0, 0.08, 'triangle');
      tone(659, 0.14, 0.1, 0.08, 'triangle');
      tone(784, 0.2, 0.2, 0.1, 'triangle');
    } else if (type === 'wrong') {
      tone(290, 0.14, 0, 0.07, 'sawtooth');
      tone(230, 0.16, 0.1, 0.06, 'sawtooth');
    } else if (type === 'flip') {
      tone(320, 0.07, 0, 0.05, 'sine');
      tone(440, 0.07, 0.12, 0.05, 'sine');
      tone(580, 0.09, 0.24, 0.06, 'triangle');
    } else if (type === 'win') {
      [523, 659, 784, 1046, 784, 1046].forEach((fr, i) => {
        tone(fr, 0.2, i * 0.12, 0.09, 'triangle');
      });
    } else if (typeof type === 'number') {
      tone(type, 0.28, 0, 0.11, 'triangle');
      tone(type * 1.5, 0.18, 0.04, 0.05, 'sine');
    }
  }

  function stopVoice() {
    voiceSeq++;
    if (activeVoiceNode) {
      try { activeVoiceNode.stop(); } catch (_) {}
      activeVoiceNode = null;
    }
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (_) {}
      currentAudio = null;
    }
  }

  async function playVoice(key) {
    lastVoiceKey = key;
    if (!state.soundOn) return;
    const bank = window.YALDA_AUDIO || {};
    const src = bank[key];
    if (!src) {
      // فایل صدا هنوز در حال دانلود است؛ به محض آماده شدن پخش می‌شود
      pendingAutoKey = key;
      return;
    }

    stopVoice();
    const mySeq = voiceSeq;

    try {
      const ctx = ensureAudioCtx();
      if (ctx && ctx.state === 'running') {
        let buf = decodedCache[key];
        if (!buf) {
          buf = await ctx.decodeAudioData(dataUriToArrayBuffer(src).slice(0));
          decodedCache[key] = buf;
        }
        if (mySeq !== voiceSeq) return;
        const node = ctx.createBufferSource();
        node.buffer = buf;
        node.connect(ctx.destination);
        activeVoiceNode = node;
        pendingAutoKey = null;
        node.onended = () => { if (activeVoiceNode === node) activeVoiceNode = null; };
        node.start(0);
        return;
      }
    } catch (_) {}

    if (mySeq !== voiceSeq) return;
    const audio = new Audio(src);
    currentAudio = audio;
    audio.play().then(() => {
      pendingAutoKey = null;
    }).catch(() => {
      if (currentAudio === audio) currentAudio = null;
      pendingAutoKey = key;
    });
  }

  const splashOverlay = document.getElementById('splashOverlay');
  const btnEnterYalda = document.getElementById('btnEnterYalda');
  let hasEnteredGame = !splashOverlay;

  function unlockAudioSilently() {
    const ctx = ensureAudioCtx();
    if (ctx) {
      try {
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = silentBuf;
        src.connect(ctx.destination);
        src.start(0);
      } catch (_) {}
    }
  }

  if (splashOverlay) {
    const enterFromModal = (e) => {
      if (e) e.stopPropagation();
      if (hasEnteredGame) return;
      hasEnteredGame = true;
      unlockAudioSilently();
      playSfx('pop');
      splashOverlay.classList.add('hidden-splash');
      setTimeout(() => { splashOverlay.style.display = 'none'; }, 380);
      pendingAutoKey = 'intro';
      playVoice('intro');
    };
    splashOverlay.addEventListener('click', enterFromModal);
    if (btnEnterYalda) btnEnterYalda.addEventListener('click', enterFromModal);
  } else {
    pendingAutoKey = 'intro';
    if (window.YALDA_AUDIO) playVoice('intro');
  }

  window.addEventListener('yalda-audio-ready', () => {
    if (!hasEnteredGame) return;
    if (pendingAutoKey && state.soundOn) {
      playVoice(pendingAutoKey);
    } else if (welcomeScreen.classList.contains('active') && state.soundOn && !currentAudio && !activeVoiceNode) {
      playVoice('intro');
    }
  });
  window.addEventListener('yalda-cert-ready', () => {
    if (certificateScreen && certificateScreen.classList.contains('active')) {
      try { drawCertificate(); } catch (_) {}
    }
  });

  function unlockPendingVoice() {
    if (!hasEnteredGame) return;
    ensureAudioCtx();
    if (pendingAutoKey && state.soundOn) {
      if (window.YALDA_AUDIO && window.YALDA_AUDIO[pendingAutoKey]) {
        const k = pendingAutoKey;
        pendingAutoKey = null;
        playVoice(k);
      }
    }
  }
  ['pointerdown', 'touchstart', 'click', 'keydown', 'focusin'].forEach((ev) => {
    window.addEventListener(ev, unlockPendingVoice, { passive: true });
  });

  btnIntroVoice.addEventListener('click', (e) => { e.stopPropagation(); playVoice('intro'); });
  btnStageVoice.addEventListener('click', () => playVoice(`s${state.stageIndex + 1}`));
  btnReplayVoice.addEventListener('click', () => playVoice(lastVoiceKey));
  btnToggleSound.addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    btnToggleSound.textContent = state.soundOn ? '🎵' : '🔇';
    if (!state.soundOn) stopVoice();
    if (partyAudio) partyAudio.muted = !state.soundOn;
    showToast(state.soundOn ? 'صدا روشن شد 🔊' : 'صدا خاموش شد 🔇');
  });

  /* ================= فرم اطلاعات کودک ================= */
  document.querySelectorAll('.gender-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gender-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.gender = btn.dataset.gender || 'girl';
      playSfx('pop');
    });
  });

  childPhotoInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.photoDataUrl = String(reader.result || '');
      state.hasCustomPhoto = true;
      photoImg.src = state.photoDataUrl;
      photoImg.classList.remove('hidden');
      photoPlaceholder.classList.add('hidden');
      playSfx('good');
    };
    reader.readAsDataURL(file);
  });

  function makeFallbackAvatar() {
    const c = document.createElement('canvas');
    c.width = 240; c.height = 240;
    const ctx = c.getContext('2d');
    const bg = state.gender === 'girl' ? ['#fbcfe8', '#f472b6'] : ['#bae6fd', '#38bdf8'];
    const g = ctx.createLinearGradient(0, 0, 240, 240);
    g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 240, 240);
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath(); ctx.arc(120, 126, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(100, 120, 6, 0, Math.PI * 2); ctx.arc(140, 120, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#be123c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(120, 134, 20, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    return c.toDataURL('image/png');
  }

  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    ensureAudioCtx();
    pendingAutoKey = null;
    const nm = childNameInput.value.trim();
    if (!nm) {
      showToast('اول اسم قشنگت رو بنویس عزیزم!');
      childNameInput.focus();
      return;
    }
    state.name = nm;
    if (!state.photoDataUrl) state.photoDataUrl = makeFallbackAvatar();
    miniName.textContent = state.name;
    miniAvatar.src = state.photoDataUrl;
    playerPill.classList.remove('hidden');
    state.stageIndex = 0;
    state.stars = 0;
    state.completed = {};
    updateStars();
    showScreen(gameScreen);
    renderStage(0);
  });

  let partyAudio = null;
  let lipSyncRaf = null;
  let noteInterval = null;
  function stopPartySong() {
    if (lipSyncRaf) { cancelAnimationFrame(lipSyncRaf); lipSyncRaf = null; }
    if (noteInterval) { clearInterval(noteInterval); noteInterval = null; }
    if (partyAudio) {
      try { partyAudio.pause(); partyAudio.currentTime = 0; } catch (_) {}
    }
    const inner = document.getElementById('singingPuppetInner');
    const mouth = document.getElementById('puppetMouthLive');
    if (inner) inner.classList.remove('is-singing');
    if (mouth) mouth.classList.remove('active');
  }

  function showScreen(target) {
    clearStageTimers();
    if (target !== endingScreen) stopPartySong();
    [welcomeScreen, gameScreen, endingScreen, certificateScreen].forEach((s) => s && s.classList.remove('active'));
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function updateStars() {
    starCountEl.textContent = toFaNum(state.stars);
  }

  function setFeedback(msg, isGood = true) {
    stageFeedback.textContent = msg;
    stageFeedback.className = 'stage-feedback ' + (isGood ? 'good' : 'warn');
  }


  let praiseCounter = 0;
  const PRAISE_KEYS = ['praise1', 'praise2', 'praise3', 'praise4'];
  const PRAISE_PREFIXES = ['آفرین!', 'آفرین پرتلاش!', 'آفرین عزیزم!', 'هورا! آفرین قهرمان!'];
  function playNextPraise() {
    const key = PRAISE_KEYS[praiseCounter % PRAISE_KEYS.length];
    praiseCounter++;
    playVoice(key);
  }
  function getNextPraisePrefix() {
    return PRAISE_PREFIXES[praiseCounter % PRAISE_PREFIXES.length];
  }

  function markStageDone(idx, msg) {
    clearStageTimers();
    if (!state.completed[idx]) {
      state.completed[idx] = true;
      state.stars += 1;
      updateStars();
    }
    const pfx = getNextPraisePrefix();
    const finalMsg = msg ? `${pfx} ${msg.replace(/^آفرین[!،\s]*/, '')}` : `${pfx} این مرحله رو عالی انجام دادی! ⭐`;
    setFeedback(finalMsg, true);
    btnNextStage.classList.remove('hidden');
    btnNextStage.textContent = idx === STAGES.length - 1 ? 'ورود به جشن بزرگ شب یلدا 🎉' : 'مرحله بعد ▶';
    playSfx('good');
    playNextPraise();
    spawnSparkles(window.innerWidth / 2, window.innerHeight * 0.45);
    renderDots();
  }


  /* ================= کاراکتر کامل و یکپارچه کودک (مرحله ۴) ================= */
  function renderChildFullSvg(gender, avatarSrc, chosen, usePhoto) {
    const isGirl = gender === 'girl';
    const uid = 'ch' + Math.floor(Math.random() * 99999);
    const hairBack = isGirl
      ? `<path d="M84,96 Q68,128 74,162 Q84,166 94,152 Z" fill="#4a2511"/>
         <path d="M176,96 Q192,128 186,162 Q176,166 166,152 Z" fill="#4a2511"/>
         <circle cx="76" cy="148" r="7" fill="#e11d48"/><circle cx="184" cy="148" r="7" fill="#e11d48"/>`
      : '';
    const hairFront = isGirl
      ? `<path d="M84,92 Q96,50 130,50 Q164,50 176,92 Q156,74 130,76 Q104,74 84,92 Z" fill="#4a2511"/>`
      : `<path d="M84,90 Q94,50 130,48 Q166,50 176,90 Q160,68 134,72 Q108,68 84,90 Z" fill="#3b1f0e"/>`;

    const faceContent = usePhoto && avatarSrc
      ? `<defs><clipPath id="${uid}"><circle cx="130" cy="96" r="41"/></clipPath></defs>
         <circle cx="130" cy="96" r="43" fill="#fde68a" stroke="#f59e0b" stroke-width="3"/>
         <image href="${avatarSrc}" x="88" y="54" width="84" height="84" preserveAspectRatio="xMidYMid slice" clip-path="url(#${uid})"/>`
      : `${hairBack}
         <circle cx="87" cy="98" r="9" fill="#f7c8a0"/><circle cx="173" cy="98" r="9" fill="#f7c8a0"/>
         <circle cx="130" cy="96" r="42" fill="#fed7aa" stroke="#e5a97c" stroke-width="2"/>
         ${hairFront}
         <ellipse cx="106" cy="108" rx="7" ry="4.5" fill="#fb7185" opacity="0.5"/>
         <ellipse cx="154" cy="108" rx="7" ry="4.5" fill="#fb7185" opacity="0.5"/>
         <circle cx="114" cy="95" r="5" fill="#1e293b"/><circle cx="116" cy="93" r="1.8" fill="#fff"/>
         <circle cx="146" cy="95" r="5" fill="#1e293b"/><circle cx="148" cy="93" r="1.8" fill="#fff"/>
         <path d="M116,112 Q130,124 144,112" fill="none" stroke="#be123c" stroke-width="3.5" stroke-linecap="round"/>`;

    const outfitSvg = chosen.outfit
      ? (isGirl
          ? `<!-- لباس شاد یلدایی دخترانه -->
             <path d="M96,148 L70,192 L84,200 L102,168 Z" fill="#e11d48" stroke="#9f1239" stroke-width="2"/>
             <path d="M164,148 L190,192 L176,200 L158,168 Z" fill="#e11d48" stroke="#9f1239" stroke-width="2"/>
             <circle cx="75" cy="197" r="9" fill="#fed7aa"/><circle cx="185" cy="197" r="9" fill="#fed7aa"/>
             <path d="M96,146 L164,146 L184,244 Q130,256 76,244 Z" fill="#e11d48" stroke="#9f1239" stroke-width="2.5"/>
             <path d="M80,226 Q130,238 180,226 L184,244 Q130,256 76,244 Z" fill="#059669"/>
             <path d="M82,226 Q130,238 178,226" fill="none" stroke="#fde047" stroke-width="4" stroke-dasharray="8 5"/>
             <rect x="96" y="182" width="68" height="10" rx="4" fill="#fbbf24"/>
             <circle cx="130" cy="166" r="7" fill="#fde047"/><circle cx="112" cy="212" r="5" fill="#fde047"/><circle cx="148" cy="212" r="5" fill="#fde047"/>`
          : `<!-- کت و جلیقه شاد یلدایی پسرانه -->
             <path d="M96,148 L70,194 L85,202 L102,168 Z" fill="#be123c" stroke="#881337" stroke-width="2"/>
             <path d="M164,148 L190,194 L175,202 L158,168 Z" fill="#be123c" stroke="#881337" stroke-width="2"/>
             <circle cx="76" cy="199" r="9" fill="#fed7aa"/><circle cx="184" cy="199" r="9" fill="#fed7aa"/>
             <rect x="96" y="146" width="68" height="72" rx="14" fill="#e11d48" stroke="#9f1239" stroke-width="2.5"/>
             <rect x="122" y="146" width="16" height="72" fill="#059669"/>
             <circle cx="130" cy="164" r="4" fill="#fde047"/><circle cx="130" cy="182" r="4" fill="#fde047"/><circle cx="130" cy="200" r="4" fill="#fde047"/>
             <path d="M100,214 L126,214 L124,268 L100,268 Z" fill="#1e3a8a" stroke="#172554" stroke-width="2"/>
             <path d="M134,214 L160,214 L160,268 L136,268 Z" fill="#1e3a8a" stroke="#172554" stroke-width="2"/>`)
      : `<!-- لباس ساده خانگی پیش‌فرض -->
         <path d="M96,148 L72,192 L85,199 L102,168 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
         <path d="M164,148 L188,192 L175,199 L158,168 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
         <circle cx="77" cy="197" r="9" fill="#fed7aa"/><circle cx="183" cy="197" r="9" fill="#fed7aa"/>
         <rect x="96" y="146" width="68" height="68" rx="14" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
         <path d="M102,212 L126,212 L124,266 L102,266 Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2"/>
         <path d="M134,212 L158,212 L158,266 L136,266 Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2"/>`;

    const legsSvg = chosen.outfit && isGirl
      ? `<rect x="106" y="242" width="16" height="32" rx="6" fill="#fed7aa"/>
         <rect x="138" y="242" width="16" height="32" rx="6" fill="#fed7aa"/>`
      : '';

    const socksSvg = chosen.redSock
      ? `<!-- جوراب‌های قرمز یلدایی روی هر دو پا -->
         <path d="M103,262 L124,262 L124,284 Q124,295 110,295 L96,295 Q88,295 88,287 Q88,280 99,278 L103,276 Z" fill="#e11d48" stroke="#9f1239" stroke-width="2"/>
         <line x1="103" y1="268" x2="124" y2="268" stroke="#fde047" stroke-width="3.5"/>
         <path d="M136,262 L157,262 L157,276 L161,278 Q172,280 172,287 Q172,295 164,295 L150,295 Q136,295 136,284 Z" fill="#e11d48" stroke="#9f1239" stroke-width="2"/>
         <line x1="136" y1="268" x2="157" y2="268" stroke="#fde047" stroke-width="3.5"/>`
      : `<!-- پاهای بدون جوراب -->
         <ellipse cx="110" cy="284" rx="14" ry="8" fill="#fed7aa" stroke="#e5a97c" stroke-width="1.8"/>
         <ellipse cx="150" cy="284" rx="14" ry="8" fill="#fed7aa" stroke="#e5a97c" stroke-width="1.8"/>`;

    const scarfSvg = chosen.hatScarf
      ? `<!-- شال‌گردن قرمز دور گردن -->
         <rect x="96" y="133" width="68" height="20" rx="10" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
         <path d="M142,146 L160,146 L164,194 L144,194 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
         <line x1="102" y1="143" x2="158" y2="143" stroke="#fde047" stroke-width="3" stroke-dasharray="6 4"/>
         <line x1="145" y1="184" x2="163" y2="184" stroke="#fde047" stroke-width="3"/>`
      : '';

    const hatSvg = chosen.redHat
      ? `<!-- کلاه بافتنی قرمز روی سر -->
         <path d="M82,76 C84,32 176,32 178,76 Z" fill="#e11d48" stroke="#9f1239" stroke-width="2.5"/>
         <circle cx="130" cy="30" r="12" fill="#fde047" stroke="#f59e0b" stroke-width="2"/>
         <rect x="76" y="68" width="108" height="16" rx="8" fill="#fff1f2" stroke="#fda4af" stroke-width="2"/>
         <circle cx="110" cy="54" r="3.5" fill="#fde047"/><circle cx="130" cy="48" r="3.5" fill="#fde047"/><circle cx="150" cy="54" r="3.5" fill="#fde047"/>`
      : '';

    return `<svg class="full-char-svg" viewBox="0 0 260 320" xmlns="http://www.w3.org/2000/svg">
      <!-- فرش قرمز کوچک زیر پا -->
      <ellipse cx="130" cy="296" rx="86" ry="16" fill="#9f1239" stroke="#fbbf24" stroke-width="3"/>
      <ellipse cx="130" cy="296" rx="68" ry="10" fill="none" stroke="#fde047" stroke-width="1.5" stroke-dasharray="6 4"/>
      ${legsSvg}
      ${socksSvg}
      ${outfitSvg}
      <!-- گردن -->
      <rect x="120" y="132" width="20" height="18" rx="6" fill="#f7c8a0"/>
      ${scarfSvg}
      ${faceContent}
      ${hatSvg}
    </svg>`;
  }

  /* ================= کاراکتر کامل و یکپارچه آدم‌برفی (مراحل ۵، ۶ و جشن پایانی) ================= */
  function renderSnowmanFullSvg(opts) {
    const step = opts.step ?? 3;
    const w = opts.worn || {};
    return `<svg class="full-char-svg" viewBox="0 0 260 320" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="snowGrad" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="75%" stop-color="#e2eef8"/>
          <stop offset="100%" stop-color="#cbd5e1"/>
        </radialGradient>
      </defs>
      <!-- سایه روی برف -->
      <ellipse cx="130" cy="298" rx="76" ry="14" fill="rgba(15,23,42,0.28)"/>

      ${step >= 1 ? `
      <!-- گلوله بزرگ پایین -->
      <ellipse cx="130" cy="248" rx="62" ry="50" fill="url(#snowGrad)" stroke="#cbd5e1" stroke-width="2.5"/>` : ''}

      ${step >= 2 ? `
      <!-- دست‌های چوبی چپ و راست -->
      <path d="M86,180 L42,154 M58,163 L48,144 M62,166 L44,172" stroke="#78350f" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M174,180 L218,154 M202,163 L212,144 M198,166 L216,172" stroke="#78350f" stroke-width="6.5" stroke-linecap="round"/>
      <!-- تنه وسط -->
      <ellipse cx="130" cy="176" rx="46" ry="40" fill="url(#snowGrad)" stroke="#cbd5e1" stroke-width="2.5"/>
      ${w.coat ? `
        <!-- کت شاد یلدایی روی تنه آدم‌برفی -->
        <path d="M84,158 Q130,144 176,158 L182,210 Q130,224 78,210 Z" fill="#e11d48" stroke="#9f1239" stroke-width="2.5"/>
        <path d="M78,200 Q130,214 182,200 L182,212 Q130,224 78,212 Z" fill="#059669"/>
        <rect x="123" y="152" width="14" height="64" fill="#059669"/>
        <circle cx="130" cy="168" r="4.5" fill="#fde047"/>
        <circle cx="130" cy="186" r="4.5" fill="#fde047"/>
        <circle cx="130" cy="202" r="4.5" fill="#fde047"/>
      ` : `
        <circle cx="130" cy="164" r="5" fill="#1e293b"/>
        <circle cx="130" cy="180" r="5" fill="#1e293b"/>
        <circle cx="130" cy="196" r="5" fill="#1e293b"/>
      `}
      ${w.mittens ? `
        <!-- دستکش‌های گرم یلدایی روی هر دو دست -->
        <g transform="translate(26,136) rotate(-18)">
          <rect x="0" y="6" width="24" height="24" rx="11" fill="#e11d48" stroke="#9f1239" stroke-width="2"/>
          <circle cx="24" cy="18" r="6" fill="#e11d48" stroke="#9f1239" stroke-width="2"/>
          <rect x="-2" y="24" width="28" height="7" rx="3.5" fill="#fde047"/>
        </g>
        <g transform="translate(208,130) rotate(18)">
          <rect x="0" y="6" width="24" height="24" rx="11" fill="#e11d48" stroke="#9f1239" stroke-width="2"/>
          <circle cx="0" cy="18" r="6" fill="#e11d48" stroke="#9f1239" stroke-width="2"/>
          <rect x="-2" y="24" width="28" height="7" rx="3.5" fill="#fde047"/>
        </g>
      ` : ''}` : ''}

      ${step >= 3 ? `
      <!-- سر آدم‌برفی -->
      <circle cx="130" cy="108" r="35" fill="url(#snowGrad)" stroke="#cbd5e1" stroke-width="2.5"/>
      <ellipse cx="110" cy="116" rx="6" ry="4" fill="#fb7185" opacity="0.55"/>
      <ellipse cx="150" cy="116" rx="6" ry="4" fill="#fb7185" opacity="0.55"/>
      <circle cx="117" cy="102" r="4.5" fill="#0f172a"/><circle cx="118.5" cy="100.5" r="1.5" fill="#fff"/>
      <circle cx="143" cy="102" r="4.5" fill="#0f172a"/><circle cx="144.5" cy="100.5" r="1.5" fill="#fff"/>
      <!-- دماغ هویجی سه‌بعدی -->
      <polygon points="130,108 164,116 130,120" fill="#f97316" stroke="#c2410c" stroke-width="1.5"/>
      <!-- لبخند زغالی -->
      <circle cx="117" cy="124" r="2.6" fill="#1e293b"/>
      <circle cx="124" cy="128" r="2.6" fill="#1e293b"/>
      <circle cx="134" cy="128" r="2.6" fill="#1e293b"/>
      <circle cx="141" cy="124" r="2.6" fill="#1e293b"/>

      ${w.scarf ? `
        <!-- شال‌گردن قرمز دور گردن -->
        <rect x="96" y="135" width="68" height="18" rx="9" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
        <path d="M144,148 L162,148 L168,192 L148,192 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
        <line x1="102" y1="144" x2="158" y2="144" stroke="#fde047" stroke-width="3" stroke-dasharray="6 4"/>
        <line x1="149" y1="184" x2="167" y2="184" stroke="#fde047" stroke-width="3"/>
      ` : ''}

      ${w.hat ? `
        <!-- کلاه قرمز یلدایی روی سر -->
        <path d="M92,84 C94,42 166,42 168,84 Z" fill="#e11d48" stroke="#9f1239" stroke-width="2.5"/>
        <circle cx="130" cy="40" r="11" fill="#fde047" stroke="#f59e0b" stroke-width="2"/>
        <rect x="86" y="76" width="88" height="14" rx="7" fill="#fff1f2" stroke="#fda4af" stroke-width="2"/>
        <circle cx="114" cy="64" r="3" fill="#fde047"/><circle cx="130" cy="58" r="3" fill="#fde047"/><circle cx="146" cy="64" r="3" fill="#fde047"/>
      ` : ''}` : ''}
    </svg>`;
  }

  /* ================= ۱۵ مرحله بازی و انیمیشن تعاملی ================= */
  const STAGES = [
    {
      title: 'چیدن سفره رنگی یلدا',
      prompt: '۳ چیز مخصوص شب یلدا را انتخاب کن تا روی سفره ترمه یلدا چیده شوند!',
      type: 'multi',
      sofrehLabel: 'سفره ترمه شب یلدا',
      need: 3,
      items: [
        { art: 'pomegranate', label: 'انار قرمز', ok: true },
        { art: 'sneaker', label: 'کفش ورزشی', ok: false },
        { art: 'watermelon', label: 'هندوانه شیرین', ok: true },
        { art: 'car', label: 'ماشین اسباب‌بازی', ok: false },
        { art: 'ajil', label: 'آجیل یلدا', ok: true },
        { art: 'toothbrush', label: 'مسواک', ok: false },
      ],
    },
    {
      title: 'دون کردن انار یاقوتی!',
      prompt: 'روی ۱۲ دونه قرمز انار ضربه بزن تا بریزن توی کاسه ننه‌سرما!',
      type: 'pomegranate',
    },
    {
      title: 'اعضای دور سفره یلدا',
      prompt: '۴ عضو مهربون خانواده که باید دور کرسی یلدا بشینن رو انتخاب کن!',
      type: 'multi',
      sofrehLabel: 'دور کرسی گرم شب یلدا',
      need: 4,
      items: [
        { art: 'grandma', label: 'مادربزرگ', ok: true },
        { art: 'grandpa', label: 'پدربزرگ', ok: true },
        { art: 'mom', label: 'مامان مهربون', ok: true },
        { art: 'dad', label: 'بابای عزیز', ok: true },
        { art: 'dino', label: 'دایناسور', ok: false },
        { art: 'robot', label: 'ربات آهنی', ok: false },
      ],
    },
    {
      title: 'انتخاب لباس شاد یلدایی',
      prompt: 'لباس شاد یلدایی رو به همراه کلاه قرمز، شال قرمز و جوراب قرمز انتخاب کن!',
      type: 'dressup',
    },
    {
      title: 'ساخت آدم‌برفی بامزه!',
      prompt: 'برف اومد! به ترتیب روی قطعات بزن تا آدم‌برفی قشنگمون کامل بشه!',
      type: 'snowman',
    },
    {
      title: 'لباس شب یلدا تن آدم‌برفی!',
      prompt: 'حالا نوبت آدم‌برفیه! کت قرمز یلدایی، کلاه قرمز، شال قرمز و دستکش گرم رو تنش کن تا برقصه!',
      type: 'dressSnowman',
    },
    {
      title: 'بشکن و قرمزترین هندوانه رو پیدا کن!',
      prompt: 'روی هندوانه‌های درسته بزن تا بشکنن و ببینی کدوم ۲ تاش از همه قرمزتر و شیرین‌تر هستن!',
      type: 'crackWatermelon',
    },
    {
      title: 'بازی گرفتن آجیل‌های یلدا!',
      prompt: 'فقط روی پسته، گردو و تخمه‌ها بزن تا ۱۰ تاش بیفته توی کاسه! به چیزهای متفرقه دست نزن!',
      type: 'catchGame',
      need: 10,
      pool: ['pistachio', 'walnut', 'seeds'],
      distractors: ['sneaker', 'car', 'hammer', 'trash', 'rock', 'toothbrush'],
      wrongTip: 'اوه! این متفرقه بود؛ فقط آجیل‌های یلدا (پسته، گردو، تخمه) رو بگیر! 😊',
      goalText: 'کاسه آجیل یلدا',
    },
    {
      title: 'کتاب جادویی فال حافظ!',
      prompt: 'روی کتاب دیوان حافظ بزن تا باز بشه، ورق بخوره و فال شاد شب یلدات رو برات بخونه!',
      type: 'hafezMagic',
    },
    {
      title: 'چیدن ظرف شیرینی و لبوی داغ روی سفره!',
      prompt: 'لبوی داغ، باسلوق و پشمک خوشمزه رو بکش و توی ظرف طلایی روی سفره بچین!',
      type: 'cookLaboo',
    },
    {
      title: 'برف‌بازی شاد با آدم‌برفی!',
      prompt: 'روی ۸ گلوله برفی که توی حیاط میاد بزن تا با آدم‌برفی برف‌بازی کنیم!',
      type: 'snowballGame',
    },
  ];

  function renderDots() {
    stageDots.innerHTML = '';
    STAGES.forEach((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dot' + (i === state.stageIndex ? ' current' : '') + (state.completed[i] ? ' done' : '');
      b.textContent = state.completed[i] ? '✓' : toFaNum(i + 1);
      b.addEventListener('click', () => renderStage(i));
      stageDots.appendChild(b);
    });
  }

  function renderStage(idx) {
    clearStageTimers();
    state.stageIndex = idx;
    const st = STAGES[idx];
    stageBadge.textContent = `مرحله ${toFaNum(idx + 1)} از ${toFaNum(STAGES.length)}`;
    stageTitleMini.textContent = st.title;
    progressFill.style.width = `${Math.round(((idx + 1) / STAGES.length) * 100)}%`;
    stageHeading.textContent = st.title;
    stagePrompt.textContent = st.prompt;
    stageFeedback.className = 'stage-feedback hidden';
    btnPrevStage.disabled = idx === 0;
    btnNextStage.classList.toggle('hidden', !state.completed[idx]);
    btnNextStage.textContent = idx === STAGES.length - 1 ? 'ورود به جشن بزرگ شب یلدا 🎉' : 'مرحله بعد ▶';

    renderDots();
    stageBody.innerHTML = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (st.type === 'multi') renderMultiStage(st, idx);
    else if (st.type === 'pomegranate') renderPomegranateStage(idx);
    else if (st.type === 'dressup') renderDressupStage(idx);
    else if (st.type === 'snowman') renderSnowmanStage(idx);
    else if (st.type === 'dressSnowman') renderDressSnowmanStage(idx);
    else if (st.type === 'crackWatermelon') renderCrackWatermelonStage(idx);
    else if (st.type === 'catchGame') renderCatchGameStage(st, idx);
    else if (st.type === 'hafezMagic') renderHafezMagicStage(idx);
    else if (st.type === 'lightCandles') renderLightCandlesStage(idx);
    else if (st.type === 'pourTea') renderPourTeaStage(idx);
    else if (st.type === 'cookLaboo') renderCookLabooStage(idx);
    else if (st.type === 'hangDecor') renderHangDecorStage(idx);
    else if (st.type === 'snowballGame') renderSnowballGameStage(idx);
    else if (st.type === 'yaldaMusic') renderYaldaMusicStage(idx);
    else if (st.type === 'wishLanterns') renderWishLanternsStage(idx);

    playVoice(`s${idx + 1}`);
  }

  /* ----- مراحل کشیدن و چیدن روی سفره/کرسی (Drag & Drop واقعی) ----- */
  function renderMultiStage(st, idx) {
    let picked = 0;
    const tip = document.createElement('div');
    tip.className = 'dnd-hint-bar';
    tip.textContent = `✋ هر کدوم که درسته رو بگیر، بکش و روی «${st.sofrehLabel}» رها کن!`;
    stageBody.appendChild(tip);

    const sofreh = document.createElement('div');
    sofreh.className = (idx === 2 ? 'korsi-scene' : 'sofreh-scene') + ' drop-zone';
    sofreh.innerHTML = `<div class="sofreh-placeholder">✨ اینجا رها کن: ${st.sofrehLabel} (${toFaNum(0)} از ${toFaNum(st.need)})</div>`;
    stageBody.appendChild(sofreh);

    const grid = document.createElement('div');
    grid.className = 'choice-grid ' + (st.items.length === 4 ? 'cols-2' : 'cols-3');

    st.items.forEach((it) => {
      const btn = document.createElement('div');
      btn.className = 'choice-card';
      btn.innerHTML = `<span class="c-art">${artHtml(it.art)}</span><span class="c-label">${it.label}</span>`;
      attachDragDrop(btn, sofreh, {
        art: it.art,
        label: it.label,
        dragTip: `بگیر و بکش روی «${st.sofrehLabel}» رها کن! ✋`,
        onDrop: (x, y) => {
          if (it.ok) {
            btn.classList.add('placed');
            picked++;
            spawnSparkles(x, y);
            const ph = sofreh.querySelector('.sofreh-placeholder');
            if (ph) ph.remove();
            const placed = document.createElement('div');
            placed.className = 'sofreh-item';
            placed.innerHTML = `${artHtml(it.art)}<span>${it.label}</span>`;
            sofreh.appendChild(placed);
            playSfx('pop');
            if (picked >= st.need) {
              markStageDone(idx, `آفرین ${state.name}! خیلی تمیز چیدی روی ${st.sofrehLabel}! ⭐`);
            }
          } else {
            btn.classList.add('wrong');
            playSfx('wrong');
            setFeedback('این یکی مال اینجا نیست عزیزم، یه چیز دیگه رو بکش بذار! 😊', false);
            playVoice('retry');
            setTimeout(() => btn.classList.remove('wrong'), 450);
          }
        },
      });
      grid.appendChild(btn);
    });
    stageBody.appendChild(grid);
  }

  /* ----- ۲. بازی دون کردن انار ----- */
  function renderPomegranateStage(idx) {
    const total = 12;
    let popped = 0;
    const counter = document.createElement('div');
    counter.className = 'selection-counter';
    counter.textContent = `دونه‌های توی کاسه: ${toFaNum(0)} از ${toFaNum(total)}`;
    stageBody.appendChild(counter);

    const arena = document.createElement('div');
    arena.className = 'pomegranate-arena';
    const fruit = document.createElement('div');
    fruit.className = 'pom-fruit float-anim';
    fruit.innerHTML = '<div class="pom-crown">👑</div>';

    const bowlWrap = document.createElement('div');
    bowlWrap.className = 'pom-bowl-wrap';
    bowlWrap.innerHTML = '<div class="pom-bowl" id="pomBowl"></div><div class="pom-bowl-label">کاسه انار ننه‌سرما</div>';
    const bowl = bowlWrap.querySelector('#pomBowl');

    for (let i = 0; i < total; i++) {
      const s = document.createElement('button');
      s.type = 'button';
      s.className = 'pom-seed';
      s.addEventListener('click', (e) => {
        if (s.classList.contains('popped')) return;
        s.classList.add('popped');
        popped++;
        playSfx('pop');
        spawnSparkles(e.clientX, e.clientY, ['❤️', '✨']);
        const b = document.createElement('span');
        b.className = 'bowl-seed';
        bowl.appendChild(b);
        counter.textContent = `دونه‌های توی کاسه: ${toFaNum(popped)} از ${toFaNum(total)}`;
        if (popped >= total) {
          markStageDone(idx, `به به! ${state.name} یه کاسه انار یاقوتی خوشمزه دون کرد! ❤️`);
        }
      });
      fruit.appendChild(s);
    }

    arena.appendChild(fruit);
    arena.appendChild(bowlWrap);
    stageBody.appendChild(arena);
  }

  /* ----- ۴. لباس شاد یلدایی کودک ----- */
  function renderDressupStage(idx) {
    const yaldaArt = state.gender === 'girl' ? 'yaldaDressGirl' : 'yaldaOutfitBoy';
    const outfits = [
      { art: yaldaArt, label: 'لباس شاد یلدایی', ok: true },
      { art: 'jeans', label: 'شلوار لی', ok: false, hint: 'شلوار لی برای بازی روزمره‌ست؛ برای جشن امشب لباس شاد یلدایی رو انتخاب کن! 😊' },
      { art: 'schoolUniform', label: 'لباس مدرسه', ok: false, hint: 'لباس مدرسه برای کلاس درسه؛ برای جشن یلدا لباس شاد یلدایی رو انتخاب کن! 😊' },
    ];
    const redItems = [
      { key: 'redHat', art: 'redHat', label: 'کلاه قرمز' },
      { key: 'hatScarf', art: 'hatScarf', label: 'شال قرمز' },
      { key: 'redSock', art: 'redSock', label: 'جوراب قرمز' },
    ];

    const chosen = { outfit: false, redHat: false, hatScarf: false, redSock: false };
    const isAllChosen = () => chosen.outfit && chosen.redHat && chosen.hatScarf && chosen.redSock;

    const tip = document.createElement('div');
    tip.className = 'dnd-hint-bar';
    tip.textContent = `✋ لباس شاد یلدایی، کلاه قرمز، شال قرمز و جوراب قرمز رو بکش بذار روی تصویر ${state.name}!`;
    stageBody.appendChild(tip);

    const layout = document.createElement('div');
    layout.className = 'dress-layout';
    const doll = document.createElement('div');
    doll.className = 'doll-stage drop-zone';
    const avatarSrc = state.photoDataUrl || makeFallbackAvatar();

    const renderDoll = () => {
      doll.innerHTML = `
        <div class="full-char-wrap ${isAllChosen() ? 'dance-anim' : ''}">
          ${renderChildFullSvg(state.gender, avatarSrc, chosen, state.hasCustomPhoto)}
        </div>
        <div class="doll-name">${isAllChosen() ? '✨ ' + state.name + ' آماده جشن یلدا شد!' : state.name + ' (لباس رو بکش اینجا)'}</div>
      `;
    };
    renderDoll();

    const checkProgress = () => {
      if (isAllChosen()) {
        markStageDone(idx, `چه خوش‌تیپ شدی ${state.name}! با لباس شاد یلدایی و کلاه و شال و جوراب قرمز آماده جشنی! ✨`);
      } else {
        const left = [];
        if (!chosen.outfit) left.push('لباس شاد یلدایی');
        if (!chosen.redHat) left.push('کلاه قرمز');
        if (!chosen.hatScarf) left.push('شال قرمز');
        if (!chosen.redSock) left.push('جوراب قرمز');
        setFeedback(`عالیه! حالا این‌ها رو بکش روی خودت: ${left.join('، ')}`, true);
      }
    };

    const controls = document.createElement('div');
    controls.style.display = 'grid';
    controls.style.gap = '12px';

    const row1 = document.createElement('div');
    row1.className = 'choice-grid cols-3';
    outfits.forEach((o) => {
      const b = document.createElement('div');
      b.className = 'choice-card';
      b.innerHTML = `<span class="c-art">${artHtml(o.art)}</span><span class="c-label">${o.label}</span>`;
      attachDragDrop(b, doll, {
        art: o.art,
        label: o.label,
        dragTip: `لباس رو بکش بذار روی تصویر ${state.name}! ✋`,
        onDrop: (x, y) => {
          if (!o.ok) {
            b.classList.add('wrong');
            playSfx('wrong');
            setFeedback(o.hint, false);
            playVoice('retry');
            setTimeout(() => b.classList.remove('wrong'), 450);
            return;
          }
          if (chosen.outfit) return;
          b.classList.add('placed');
          chosen.outfit = true;
          spawnSparkles(x, y);
          renderDoll();
          playSfx('pop');
          checkProgress();
        },
      });
      row1.appendChild(b);
    });

    const row2 = document.createElement('div');
    row2.className = 'choice-grid cols-3';
    redItems.forEach((h) => {
      const b = document.createElement('div');
      b.className = 'choice-card';
      b.innerHTML = `<span class="c-art">${artHtml(h.art)}</span><span class="c-label">${h.label}</span>`;
      attachDragDrop(b, doll, {
        art: h.art,
        label: h.label,
        dragTip: `اینو بکش بذار روی تصویر ${state.name}! ✋`,
        onDrop: (x, y) => {
          if (chosen[h.key]) return;
          b.classList.add('placed');
          chosen[h.key] = true;
          spawnSparkles(x, y);
          renderDoll();
          playSfx('pop');
          checkProgress();
        },
      });
      row2.appendChild(b);
    });

    controls.appendChild(row1);
    controls.appendChild(row2);
    layout.appendChild(doll);
    layout.appendChild(controls);
    stageBody.appendChild(layout);
  }

  /* ----- ۵. ساخت آدم‌برفی ----- */
  function renderSnowmanStage(idx) {
    state.snowmanStep = 0;
    const steps = [
      { art: 'snowBase', label: '۱. گلوله برفی بزرگ' },
      { art: 'snowMid', label: '۲. تنه و دکمه‌ها' },
      { art: 'snowHead', label: '۳. سر و دماغ هویجی' },
    ];

    const tip = document.createElement('div');
    tip.className = 'dnd-hint-bar';
    tip.textContent = '✋ گلوله‌های برف رو به ترتیب بکش و توی حیاط برفی روی هم بذار!';
    stageBody.appendChild(tip);

    const layout = document.createElement('div');
    layout.className = 'snowman-layout';
    const yard = document.createElement('div');
    yard.className = 'snow-yard drop-zone';

    const drawSnowman = () => {
      const s = state.snowmanStep;
      yard.innerHTML = `
        <div class="sm-drop-prompt">${s >= 3 ? '⛄ آدم‌برفی آماده شد!' : '❄️ گلوله برف رو بکش اینجا رها کن'}</div>
        <div class="full-char-wrap ${s >= 3 ? 'dance-anim' : ''}">
          ${s >= 1 ? renderSnowmanFullSvg({ step: s, worn: {} }) : '<div class="doll-name" style="margin-bottom:24px;">اینجا بساز! ⛄</div>'}
        </div>
      `;
    };
    drawSnowman();

    const grid = document.createElement('div');
    grid.className = 'choice-grid cols-3';
    steps.forEach((st, i) => {
      const b = document.createElement('div');
      b.className = 'choice-card';
      b.innerHTML = `<span class="c-art">${artHtml(st.art)}</span><span class="c-label">${st.label}</span>`;
      attachDragDrop(b, yard, {
        art: st.art,
        label: st.label,
        dragTip: 'گلوله برف رو بکش توی حیاط برفی رها کن! ⛄',
        onDrop: (x, y) => {
          if (i === state.snowmanStep) {
            b.classList.add('placed');
            state.snowmanStep++;
            spawnSparkles(x, y, ['❄️', '✨', '⛄']);
            drawSnowman();
            playSfx('pop');
            if (state.snowmanStep >= steps.length) {
              markStageDone(idx, `آفرین ${state.name}! آدم‌برفی ساخته شد! مرحله بعد لباس شب یلدا تنش می‌کنیم! ⛄`);
            }
          } else {
            b.classList.add('wrong');
            playSfx('wrong');
            setFeedback('گلوله‌ها رو از بزرگ به کوچیک (۱، ۲، ۳) بکش روی هم تا نیفته! ⛄', false);
            setTimeout(() => b.classList.remove('wrong'), 400);
          }
        },
      });
      grid.appendChild(b);
    });

    layout.appendChild(yard);
    layout.appendChild(grid);
    stageBody.appendChild(layout);
  }

  /* ----- ۶. لباس شب یلدا تن آدم‌برفی! (مرحله جدید) ----- */
  function renderDressSnowmanStage(idx) {
    const items = [
      { key: 'hat', art: 'redHat', label: 'کلاه قرمز یلدا' },
      { key: 'scarf', art: 'hatScarf', label: 'شال‌گردن قرمز' },
      { key: 'coat', art: 'snowmanCoat', label: 'کت شاد یلدایی' },
      { key: 'mittens', art: 'snowmanMittens', label: 'دستکش گرم یلدا' },
    ];
    const worn = { hat: false, scarf: false, coat: false, mittens: false };
    const allWorn = () => worn.hat && worn.scarf && worn.coat && worn.mittens;

    const tip = document.createElement('div');
    tip.className = 'dnd-hint-bar';
    tip.textContent = '✋ لباس‌ها رو یکی‌یکی بکش و بذار روی آدم‌برفی تا قشنگ تنش بشینه!';
    stageBody.appendChild(tip);

    const layout = document.createElement('div');
    layout.className = 'snowman-layout';
    const yard = document.createElement('div');
    yard.className = 'snowman-dressed-yard drop-zone';

    const drawDressed = () => {
      yard.innerHTML = `
        <div class="sm-drop-prompt">${allWorn() ? '🎉 چه آدم‌برفی خوش‌تیپی!' : '✋ لباس رو بکش روی آدم‌برفی'}</div>
        <div class="full-char-wrap ${allWorn() ? 'dance-anim' : ''}">
          ${renderSnowmanFullSvg({ step: 3, worn })}
        </div>
      `;
    };
    drawDressed();

    const grid = document.createElement('div');
    grid.className = 'choice-grid cols-2';
    items.forEach((it) => {
      const b = document.createElement('div');
      b.className = 'choice-card';
      b.innerHTML = `<span class="c-art">${artHtml(it.art)}</span><span class="c-label">${it.label}</span>`;
      attachDragDrop(b, yard, {
        art: it.art,
        label: it.label,
        dragTip: 'لباس رو بگیر و بکش روی آدم‌برفی رها کن! ⛄',
        onDrop: (x, y) => {
          if (worn[it.key]) return;
          worn[it.key] = true;
          b.classList.add('placed');
          spawnSparkles(x, y, ['❄️', '❤️', '✨']);
          drawDressed();
          playSfx('pop');
          if (allWorn()) {
            markStageDone(idx, `هورا! آدم‌برفی با لباس شاد شب یلدا داره از خوشحالی می‌رقصه! ⛄🎉`);
          }
        },
      });
      grid.appendChild(b);
    });

    layout.appendChild(yard);
    layout.appendChild(grid);
    stageBody.appendChild(layout);
  }


  /* ----- ۷. بازی شکستن هندوانه‌های درسته برای پیدا کردن ۲ هندوانه قرمز و رسیده ----- */
  function renderWholeWatermelonSvg() {
    return `<svg class="wm-whole-svg" viewBox="0 0 110 92" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="wmG" cx="36%" cy="30%" r="65%">
          <stop offset="0%" stop-color="#4ade80"/>
          <stop offset="55%" stop-color="#15803d"/>
          <stop offset="100%" stop-color="#052e16"/>
        </radialGradient>
      </defs>
      <ellipse cx="55" cy="84" rx="34" ry="6" fill="rgba(15,23,42,0.28)"/>
      <ellipse cx="55" cy="48" rx="44" ry="36" fill="url(#wmG)" stroke="#052e16" stroke-width="2.5"/>
      <path d="M32,16 Q22,48 32,80 M46,12 Q40,48 46,84 M64,12 Q70,48 64,84 M78,16 Q88,48 78,80" fill="none" stroke="#064e3b" stroke-width="4.5" stroke-linecap="round" opacity="0.72"/>
      <path d="M55,12 Q58,4 66,7" fill="none" stroke="#78350f" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="38" cy="32" rx="12" ry="6" fill="#ffffff" opacity="0.34" transform="rotate(-24 38 32)"/>
    </svg>`;
  }

  function renderCrackWatermelonStage(idx) {
    const melons = [
      { art: 'wmPalePink', label: 'کمرنگ بود!', ok: false },
      { art: 'wmRedDeep1', label: 'قرمز و شیرین! ❤️', ok: true },
      { art: 'wmGreenUnripe', label: 'سبز و کال بود!', ok: false },
      { art: 'wmYellowUnripe', label: 'زرد بود!', ok: false },
      { art: 'wmRedDeep2', label: 'یاقوتی و رسیده! ❤️', ok: true },
      { art: 'wmOrange', label: 'نارنجی بود!', ok: false },
    ].sort(() => Math.random() - 0.5);

    let foundRed = 0;
    const need = 2;

    const stage = document.createElement('div');
    stage.className = 'wm-crack-stage';

    const counter = document.createElement('div');
    counter.className = 'dnd-hint-bar';
    counter.textContent = `🍉 روی هندوانه‌ها بزن تا بشکنن! قرمزهای پیدا شده: ${toFaNum(0)} از ${toFaNum(need)}`;

    const grid = document.createElement('div');
    grid.className = 'wm-crack-grid';

    melons.forEach((m) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wm-whole-btn';
      b.innerHTML = `${renderWholeWatermelonSvg()}<span>بزن بشکنه! 🔨</span>`;

      b.addEventListener('click', (e) => {
        if (b.classList.contains('cracked')) return;
        b.classList.add('cracked');
        if (m.ok) {
          b.classList.add('is-red');
          b.innerHTML = `<span class="c-art">${artHtml(m.art)}</span><span>${m.label}</span>`;
          foundRed++;
          playSfx('pop');
          spawnSparkles(e.clientX, e.clientY, ['🍉', '❤️', '✨', '⭐']);
          counter.textContent = `🍉 قرمزهای پیدا شده: ${toFaNum(foundRed)} از ${toFaNum(need)}`;
          if (foundRed >= need) {
            markStageDone(idx, `به به ${state.name}! هر دو تا هندوانه قرمز و شیرین شب یلدا رو پیدا کردی! 🍉❤️`);
          }
        } else {
          b.classList.add('is-pale');
          b.innerHTML = `<span class="c-art">${artHtml(m.art)}</span><span>${m.label}</span>`;
          playSfx('flip');
          setFeedback('اوه! این یکی هنوز قرمز نشده بود، یه هندوانه دیگه رو بشکن! 😊', false);
        }
      });

      grid.appendChild(b);
    });

    stage.appendChild(counter);
    stage.appendChild(grid);
    stageBody.appendChild(stage);
  }

  /* ----- ۸ و ۱۲. بازی گرفتن آجیل / ستاره‌های متحرک ----- */
  function renderCatchGameStage(st, idx) {
    let caught = 0;
    const arena = document.createElement('div');
    arena.className = 'catch-arena';

    const bar = document.createElement('div');
    bar.className = 'catch-bowl-bar';
    bar.textContent = `${st.goalText}: ${toFaNum(0)} از ${toFaNum(st.need)}`;
    arena.appendChild(bar);
    stageBody.appendChild(arena);

    const spawnOne = (forceGood = false) => {
      if (caught >= st.need) return;
      const hasDist = Array.isArray(st.distractors) && st.distractors.length > 0;
      const isBad = !forceGood && hasDist && Math.random() < 0.34;
      const list = isBad ? st.distractors : st.pool;
      const artKey = list[Math.floor(Math.random() * list.length)];

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'falling-target' + (isBad ? ' distractor' : '');
      btn.innerHTML = artHtml(artKey);

      const maxX = Math.max(40, arena.clientWidth - 96);
      const startX = 12 + Math.random() * maxX;
      btn.style.left = startX + 'px';
      btn.style.top = '-82px';
      arena.appendChild(btn);

      let y = -82;
      let t = Math.random() * Math.PI * 2;
      const speed = 1.45 + Math.random() * 1.15;
      const moveId = setInterval(() => {
        y += speed;
        t += 0.08;
        btn.style.top = y + 'px';
        btn.style.left = Math.max(8, Math.min(maxX + 8, startX + Math.sin(t) * 18)) + 'px';
        if (y > arena.clientHeight + 24) {
          clearInterval(moveId);
          btn.remove();
        }
      }, 25);
      activeTimers.push(moveId);

      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (caught >= st.need) return;
        if (isBad) {
          btn.classList.add('bad-hit');
          playSfx('wrong');
          setFeedback(st.wrongTip || 'این یکی متفرقه بود عزیزم، دست نزن! 😊', false);
          playVoice('retry');
          setTimeout(() => { clearInterval(moveId); btn.remove(); }, 300);
          return;
        }
        clearInterval(moveId);
        btn.remove();
        caught++;
        playSfx('pop');
        spawnSparkles(e.clientX, e.clientY, ['⭐', '✨', '🎉']);
        bar.textContent = `${st.goalText}: ${toFaNum(caught)} از ${toFaNum(st.need)}`;
        if (caught >= st.need) {
          markStageDone(idx, `${state.name}! چه دست‌های سریع و باهوشی داری! ⭐`);
        }
      });
    };

    spawnOne(true);
    const t2 = setTimeout(() => spawnOne(false), 260);
    const t3 = setTimeout(() => spawnOne(true), 520);
    const spawner = setInterval(() => spawnOne(false), 540);
    activeTimers.push(t2, t3, spawner);
  }

  /* ----- ۹. کتاب سه‌بعدی دیوان حافظ (باز شدن + ورق خوردن + خواندن صوتی فال شاد) ----- */
  function renderHafezMagicStage(idx) {
    let falIdx = Math.floor(Math.random() * 3);
    let opened = false;
    const FAL_POEMS = [HAFEZ_POEMS[0], HAFEZ_POEMS[1], HAFEZ_POEMS[3]];
    const FAL_AUDIO = ['fal1', 'fal2', 'fal3'];

    const wrap = document.createElement('div');
    wrap.className = 'hafez-magic-stage';

    const scene = document.createElement('div');
    scene.className = 'hafez-book-3d-scene';

    const book = document.createElement('div');
    book.className = 'book-3d float-anim';
    book.innerHTML = `
      <div class="book-cover-3d">
        <div class="book-cover-ornament">
          <div style="font-size:2.1rem;">📖✨</div>
          <div class="book-cover-title">دیوان حافظ</div>
          <div class="book-cover-sub">بزن تا باز بشه! ✋</div>
        </div>
      </div>
      <div class="flip-leaf l1"></div>
      <div class="flip-leaf l2"></div>
      <div class="flip-leaf l3"></div>
      <div class="book-spread">
        <div class="book-page">
          <div class="book-page-title">✨ فال شاد ${state.name} عزیز ✨</div>
          <div class="book-poem-text" id="bookPoemText"></div>
        </div>
        <div class="book-page">
          <div class="book-page-title">🌟 پیام قشنگ شب یلدا 🌟</div>
          <div class="book-meaning-text" id="bookMeaningText"></div>
        </div>
      </div>
    `;

    const flipBtn = document.createElement('button');
    flipBtn.type = 'button';
    flipBtn.className = 'btn-listen hidden';
    flipBtn.textContent = '📖 ورق بزن و یه فال شاد دیگه بشنو!';

    const openAndFlip = (x, y) => {
      book.classList.remove('float-anim');
      book.classList.add('is-open');
      book.classList.remove('flipping');
      void book.offsetWidth;
      book.classList.add('flipping');
      playSfx('flip');
      spawnSparkles(x, y, ['📖', '✨', '⭐', '❤️']);

      const p = FAL_POEMS[falIdx % FAL_POEMS.length];
      const audioKey = FAL_AUDIO[falIdx % FAL_AUDIO.length];
      setTimeout(() => {
        book.querySelector('#bookPoemText').innerHTML = p.verse.replace(/\n/g, '<br>');
        book.querySelector('#bookMeaningText').textContent = p.meaning;
        flipBtn.classList.remove('hidden');
        playVoice(audioKey);
        if (!opened) {
          opened = true;
          if (!state.completed[idx]) {
            state.completed[idx] = true;
            state.stars += 1;
            updateStars();
          }
          setFeedback(`${getNextPraisePrefix()} کتاب حافظ ورق خورد و فال شادت رو برات خوند! 📖✨`, true);
          btnNextStage.classList.remove('hidden');
          renderDots();
        }
      }, 650);
    };

    book.addEventListener('click', (e) => {
      if (opened) return;
      openAndFlip(e.clientX, e.clientY);
    });

    flipBtn.addEventListener('click', (e) => {
      falIdx = (falIdx + 1) % FAL_POEMS.length;
      openAndFlip(e.clientX, e.clientY);
    });

    scene.appendChild(book);
    scene.appendChild(flipBtn);
    wrap.appendChild(scene);
    stageBody.appendChild(wrap);
  }

  /* ----- ۱۰. چیدن ظرف طلایی شیرینی و لبوی داغ روی سفره یلدا (Drag & Drop داخل ظرف) ----- */
  function renderCookLabooStage(idx) {
    let placedCount = 0;
    const need = 3;
    const items = [
      { art: 'laboo', label: 'لبوی داغ و شیرین', ok: true },
      { art: 'baslogh', label: 'باسلوق گردویی', ok: true },
      { art: 'pashmak', label: 'پشمک پنبه‌ای', ok: true },
      { art: 'rock', label: 'سنگ ریزه', ok: false },
      { art: 'key', label: 'کلید در', ok: false },
    ];

    const tip = document.createElement('div');
    tip.className = 'dnd-hint-bar';
    tip.textContent = '✋ لبوی داغ، باسلوق و پشمک رو بکش و بذار توی ظرف طلایی روی سفره!';
    stageBody.appendChild(tip);

    const stage = document.createElement('div');
    stage.className = 'sofreh-dish-stage drop-zone';

    const dish = document.createElement('div');
    dish.className = 'golden-dish-plate';
    dish.innerHTML = `<div class="dish-empty-hint">✨ اینجا ظرف طلایی روی سفره‌ست! خوراکی‌ها رو بکش بذار اینجا (۰ از ۳) ✨</div>`;

    stage.appendChild(dish);
    stageBody.appendChild(stage);

    const grid = document.createElement('div');
    grid.className = 'choice-grid cols-3';

    items.forEach((it) => {
      const card = document.createElement('div');
      card.className = 'choice-card';
      card.innerHTML = `<span class="c-art">${artHtml(it.art)}</span><span class="c-label">${it.label}</span>`;
      attachDragDrop(card, stage, {
        art: it.art,
        label: it.label,
        dragTip: 'بگیر و بکش بذار داخل ظرف طلایی روی سفره! ✋',
        onDrop: (x, y) => {
          if (it.ok) {
            card.classList.add('placed');
            placedCount++;
            spawnSparkles(x, y, ['✨', '⭐', '❤️']);
            const ph = dish.querySelector('.dish-empty-hint');
            if (ph) ph.remove();
            const itemEl = document.createElement('div');
            itemEl.className = 'dish-placed-treat';
            itemEl.innerHTML = `${artHtml(it.art)}<span>${it.label}</span>`;
            dish.appendChild(itemEl);
            playSfx('pop');
            if (placedCount >= need) {
              markStageDone(idx, `به به ${state.name}! ظرف خوراکی‌های گرم یلدا روی سفره عالی چیده شد! ✨`);
            }
          } else {
            card.classList.add('wrong');
            playSfx('wrong');
            setFeedback('این خوراکی نیست عزیزم! فقط لبو، باسلوق و پشمک رو توی ظرف بذار! 😊', false);
            playVoice('retry');
            setTimeout(() => card.classList.remove('wrong'), 420);
          }
        },
      });
      grid.appendChild(card);
    });

    stageBody.appendChild(grid);
  }

  /* ----- ۱۴. بازی ریسه و چراغانی کردن اتاق یلدا ----- */
  function renderHangDecorStage(idx) {
    const items = [
      { art: 'stars', label: 'ستاره طلایی' },
      { art: 'lantern', label: 'فانوس نورانی' },
      { art: 'termeh', label: 'ریسه ترمه' },
      { art: 'candle', label: 'چراغ گرم' },
      { art: 'stars', label: 'ماه و ستاره' },
    ];
    let hung = 0;

    const room = document.createElement('div');
    room.className = 'decor-room-scene';

    const wire = document.createElement('div');
    wire.className = 'decor-wire-row';

    const msg = document.createElement('div');
    msg.className = 'dnd-hint-bar';
    msg.textContent = `✨ ریسه‌های روشن‌شده: ${toFaNum(0)} از ${toFaNum(items.length)}`;

    items.forEach((it) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'decor-hook-btn';
      b.innerHTML = `<span style="font-size:1.7rem;">🪝</span><span>بزن روشن شه!</span>`;
      b.addEventListener('click', (e) => {
        if (b.classList.contains('hung')) return;
        b.classList.add('hung');
        b.innerHTML = `<span>${artHtml(it.art)}</span><span>${it.label}</span>`;
        hung++;
        playSfx('pop');
        spawnSparkles(e.clientX, e.clientY, ['✨', '⭐', '🏮']);
        msg.textContent = `✨ ریسه‌های روشن‌شده: ${toFaNum(hung)} از ${toFaNum(items.length)}`;
        if (hung >= items.length) {
          markStageDone(idx, `وای چقدر قشنگ شد ${state.name}! کل اتاق یلدا پر از ریسه و نور شد! ✨🏮`);
        }
      });
      wire.appendChild(b);
    });

    room.appendChild(wire);
    room.appendChild(msg);
    stageBody.appendChild(room);
  }

  /* ----- ۱۵. بازی برف‌بازی شاد با آدم‌برفی ----- */
  function renderSnowballGameStage(idx) {
    let hits = 0;
    const need = 8;

    const arena = document.createElement('div');
    arena.className = 'snowball-arena';

    const buddy = document.createElement('div');
    buddy.className = 'snowball-buddy';
    buddy.innerHTML = renderSnowmanFullSvg({ step: 3, worn: { hat: true, scarf: true, coat: true, mittens: true } });

    const bar = document.createElement('div');
    bar.className = 'catch-bowl-bar';
    bar.textContent = `❄️ گلوله برف‌های بازی: ${toFaNum(0)} از ${toFaNum(need)}`;

    arena.appendChild(buddy);
    arena.appendChild(bar);
    stageBody.appendChild(arena);

    const spawnBall = () => {
      if (hits >= need) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'snowball-pop-btn';
      b.textContent = '❄️';
      const maxX = Math.max(130, arena.clientWidth - 90);
      const maxY = Math.max(40, arena.clientHeight - 130);
      b.style.left = (125 + Math.random() * (maxX - 125)) + 'px';
      b.style.top = (14 + Math.random() * maxY) + 'px';
      arena.appendChild(b);

      const rmTimer = setTimeout(() => b.remove(), 2200);
      activeTimers.push(rmTimer);

      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        clearTimeout(rmTimer);
        b.remove();
        if (hits >= need) return;
        hits++;
        playSfx('pop');
        spawnSparkles(e.clientX, e.clientY, ['❄️', '⛄', '✨']);
        buddy.classList.remove('dance-anim');
        void buddy.offsetWidth;
        buddy.classList.add('dance-anim');
        bar.textContent = `❄️ گلوله برف‌های بازی: ${toFaNum(hits)} از ${toFaNum(need)}`;
        if (hits >= need) {
          markStageDone(idx, `هورا ${state.name}! چه برف‌بازی شادی با آدم‌برفی کردیم! ⛄❄️`);
        }
      });
    };

    spawnBall();
    const t2 = setTimeout(spawnBall, 300);
    const sp = setInterval(spawnBall, 650);
    activeTimers.push(t2, sp);
  }

  /* ----- ۱۶. بازی ساز و موسیقی شاد شب یلدا ----- */
  function renderYaldaMusicStage(idx) {
    const notes = [
      { label: 'دُ', freq: 523.25, color: 'linear-gradient(180deg,#f43f5e,#be123c)' },
      { label: 'رِ', freq: 587.33, color: 'linear-gradient(180deg,#f97316,#c2410c)' },
      { label: 'می', freq: 659.25, color: 'linear-gradient(180deg,#eab308,#a16207)' },
      { label: 'فا', freq: 698.46, color: 'linear-gradient(180deg,#10b981,#047857)' },
      { label: 'سُل', freq: 783.99, color: 'linear-gradient(180deg,#3b82f6,#1d4ed8)' },
      { label: 'لا', freq: 880.00, color: 'linear-gradient(180deg,#a855f7,#7e22ce)' },
    ];
    let played = 0;
    const need = 6;

    const stage = document.createElement('div');
    stage.className = 'music-stage-scene';

    const dancers = document.createElement('div');
    dancers.className = 'music-dancers';
    dancers.innerHTML = `
      <img src="nane-sarma.jpg" alt="ننه‌سرما" id="danceNane">
      <div id="danceSm">${renderSnowmanFullSvg({ step: 3, worn: { hat: true, scarf: true, coat: true, mittens: true } })}</div>
    `;

    const counter = document.createElement('div');
    counter.className = 'dnd-hint-bar';
    counter.textContent = `🎵 نت‌های نواخته‌شده: ${toFaNum(0)} از ${toFaNum(need)}`;

    const keys = document.createElement('div');
    keys.className = 'xylo-keys';

    notes.forEach((n) => {
      const k = document.createElement('button');
      k.type = 'button';
      k.className = 'xylo-key';
      k.style.background = n.color;
      k.innerHTML = `<span style="font-size:1.35rem;">🎵</span><span>${n.label}</span>`;
      k.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        playSfx(n.freq);
        k.classList.add('hit');
        setTimeout(() => k.classList.remove('hit'), 180);
        spawnSparkles(e.clientX, e.clientY, ['🎵', '🎶', '✨']);
        dancers.classList.add('dance-anim');
        if (played < need) {
          played++;
          counter.textContent = `🎵 نت‌های نواخته‌شده: ${toFaNum(played)} از ${toFaNum(need)}`;
          if (played >= need) {
            markStageDone(idx, `به به ${state.name}! چه موسیقی شاد یلدایی زدی، همه دارن می‌رقصن! 🎵🎉`);
          }
        }
      });
      keys.appendChild(k);
    });

    stage.appendChild(dancers);
    stage.appendChild(counter);
    stage.appendChild(keys);
    stageBody.appendChild(stage);
  }

  /* ----- ۱۱. روشن کردن شمع‌ها و فانوس‌های شب یلدا ----- */
  function renderLightCandlesStage(idx) {
    let litCount = 0;
    const total = 5;
    const room = document.createElement('div');
    room.className = 'candle-room';

    for (let i = 0; i < total; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'candle-btn';
      btn.innerHTML = `<span>${artHtml('candleOff')}</span><span>شمع ${toFaNum(i + 1)}</span>`;
      btn.addEventListener('click', (e) => {
        if (btn.classList.contains('lit')) return;
        btn.classList.add('lit');
        btn.innerHTML = `<span>${artHtml('candle')}</span><span>روشن شد! ✨</span>`;
        litCount++;
        playSfx('pop');
        spawnSparkles(e.clientX, e.clientY, ['🕯️', '✨', '⭐']);
        room.style.setProperty('--darkness', String(Math.max(0.08, 0.78 - litCount * 0.14)));
        if (litCount >= 3) room.classList.add('bright');
        if (litCount >= total) {
          markStageDone(idx, `آفرین ${state.name}! کل خونه پر از نور و گرمای شب یلدا شد! 🕯️✨`);
        }
      });
      room.appendChild(btn);
    }
    stageBody.appendChild(room);
  }

  /* ----- ۱۳. تعارف هندوانه شیرین سه‌بعدی به اعضای خانواده دور کرسی ----- */
  function renderPourTeaStage(idx) {
    const guests = [
      { art: 'grandma', name: 'مادربزرگ', filled: false },
      { art: 'grandpa', name: 'پدربزرگ', filled: false },
      { art: 'mom', name: 'مامان', filled: false },
      { art: 'dad', name: 'بابا', filled: false },
    ];
    let served = 0;

    const tip = document.createElement('div');
    tip.className = 'dnd-hint-bar';
    tip.textContent = '🍉 هر قاچ هندوانه رو بکش روی بشقاب اعضای خانواده (یا روی هر نفر بزن تا هندوانه بگیره)!';
    stageBody.appendChild(tip);

    const stage = document.createElement('div');
    stage.className = 'tea-3d-stage';
    stage.style.textAlign = 'center';

    const platter = document.createElement('div');
    platter.className = 'wm-platter-3d';

    const slices = [];
    for (let i = 0; i < 4; i++) {
      const sl = document.createElement('div');
      sl.className = 'wm-platter-slice';
      sl.innerHTML = artHtml(i % 2 === 0 ? 'wmRedDeep1' : 'wmRedDeep2');
      platter.appendChild(sl);
      slices.push(sl);
    }

    const table = document.createElement('div');
    table.className = 'tea-table-3d';
    const row = document.createElement('div');
    row.className = 'tea-guests-3d';

    const cards = guests.map((g, gi) => {
      const c = document.createElement('div');
      c.className = 'tea-seat-card drop-zone';
      c.innerHTML = `
        <div class="tea-seat-top">
          <span>${artHtml(g.art)}</span>
          <div class="guest-plate-3d"><span class="guest-plate-empty">بشقاب</span></div>
        </div>
        <div class="tea-seat-name">${g.name}</div>
      `;
      c.addEventListener('click', (e) => serveGuest(gi, e.clientX, e.clientY));
      row.appendChild(c);
      return c;
    });

    function serveGuest(gi, x, y, usedSliceEl = null) {
      if (guests[gi].filled) return;
      guests[gi].filled = true;
      const slEl = usedSliceEl || slices.find((s) => !s.classList.contains('placed'));
      if (slEl) slEl.classList.add('placed');

      const plate = cards[gi].querySelector('.guest-plate-3d');
      plate.innerHTML = artHtml(gi % 2 === 0 ? 'wmRedDeep1' : 'wmRedDeep2');
      cards[gi].classList.add('filled');
      served++;
      playSfx('pop');
      const r = cards[gi].getBoundingClientRect();
      spawnSparkles(x || r.left + r.width / 2, y || r.top + 20, ['🍉', '❤️', '✨']);
      if (served >= guests.length) {
        markStageDone(idx, `دستت درد نکنه ${state.name} مهربون! به همه اعضای خانواده هندوانه شیرین شب یلدا دادی! 🍉❤️`);
      }
    }

    // Drag & Drop برای هر ۴ قاچ هندوانه به سمت هر بشقاب خانواده
    slices.forEach((sl, si) => {
      const artKey = si % 2 === 0 ? 'wmRedDeep1' : 'wmRedDeep2';
      sl.classList.add('draggable-item');
      sl.addEventListener('pointerdown', (e) => {
        if (sl.classList.contains('placed')) return;
        e.preventDefault();
        ensureAudioCtx();
        try { sl.setPointerCapture(e.pointerId); } catch (_) {}

        const ghost = document.createElement('div');
        ghost.className = 'drag-ghost';
        ghost.innerHTML = `${artHtml(artKey)}<span>هندوانه شیرین</span>`;
        ghost.style.left = e.clientX + 'px';
        ghost.style.top = e.clientY + 'px';
        document.body.appendChild(ghost);
        sl.classList.add('is-dragging');

        const findCardAt = (px, py) => {
          for (let i = 0; i < cards.length; i++) {
            const r = cards[i].getBoundingClientRect();
            if (px >= r.left - 18 && px <= r.right + 18 && py >= r.top - 18 && py <= r.bottom + 18) return i;
          }
          return -1;
        };

        const onMove = (ev) => {
          ghost.style.left = ev.clientX + 'px';
          ghost.style.top = ev.clientY + 'px';
          const hit = findCardAt(ev.clientX, ev.clientY);
          cards.forEach((c, ci) => c.classList.toggle('drag-over', ci === hit && !guests[ci].filled));
        };

        const onUp = (ev) => {
          sl.removeEventListener('pointermove', onMove);
          sl.removeEventListener('pointerup', onUp);
          sl.removeEventListener('pointercancel', onUp);
          ghost.remove();
          sl.classList.remove('is-dragging');
          cards.forEach((c) => c.classList.remove('drag-over'));

          const hit = findCardAt(ev.clientX, ev.clientY);
          if (hit >= 0 && !guests[hit].filled) {
            serveGuest(hit, ev.clientX, ev.clientY, sl);
          } else {
            const nextEmpty = guests.findIndex((g) => !g.filled);
            if (nextEmpty >= 0 && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 10) {
              serveGuest(nextEmpty, ev.clientX, ev.clientY, sl);
            }
          }
        };

        sl.addEventListener('pointermove', onMove);
        sl.addEventListener('pointerup', onUp);
        sl.addEventListener('pointercancel', onUp);
      });
    });

    table.appendChild(row);
    stage.appendChild(platter);
    stage.appendChild(table);
    stageBody.appendChild(stage);
  }

  /* ----- ۱۵. فرستادن فانوس‌های آرزو به آسمان ----- */
  function renderWishLanternsStage(idx) {
    const wishes = [
      'شادی و سلامتی همه خانواده‌ها',
      'دوستی و مهربانی در همه دنیا',
      'برف سفید و سالی پر از خنده',
    ];
    let sent = 0;

    const sky = document.createElement('div');
    sky.className = 'lantern-sky';

    wishes.forEach((w) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wish-lantern-btn';
      btn.innerHTML = `${artHtml('lantern')}<span>${w}</span>`;
      btn.addEventListener('click', (e) => {
        if (btn.classList.contains('flying')) return;
        btn.classList.add('flying');
        sent++;
        playSfx('pop');
        spawnSparkles(e.clientX, e.clientY, ['🏮', '✨', '⭐']);
        if (sent >= wishes.length) {
          setTimeout(() => {
            markStageDone(idx, `هورا ${state.name}! هر سه فانوس آرزوت توی آسمون شب یلدا درخشیدن! 🏮✨`);
          }, 650);
        }
      });
      sky.appendChild(btn);
    });

    stageBody.appendChild(sky);
  }

  /* ================= ناوبری مراحل ================= */
  btnPrevStage.addEventListener('click', () => {
    if (state.stageIndex > 0) renderStage(state.stageIndex - 1);
  });

  btnNextStage.addEventListener('click', () => {
    if (state.stageIndex < STAGES.length - 1) {
      renderStage(state.stageIndex + 1);
    } else {
      openEnding();
    }
  });

  /* ================= صفحه پایانی: سفره کامل + ننه‌سرما + آدم‌برفی یلدایی + شعر حافظ + لوح تقدیر ================= */
  function renderHafezFinale() {
    const p = HAFEZ_POEMS[state.hafezIdx % HAFEZ_POEMS.length];
    hafezPoemVerse.innerHTML = p.verse.replace(/\n/g, '<br>');
    hafezPoemMeaning.textContent = p.meaning;
  }

  btnNewHafezPoem?.addEventListener('click', (e) => {
    state.hafezIdx = (state.hafezIdx + 1) % HAFEZ_POEMS.length;
    renderHafezFinale();
    playSfx('pop');
    spawnSparkles(e.clientX, e.clientY, ['📖', '✨', '⭐']);
  });

  function startPartySongAndLipSync() {
    stopPartySong();
    const songFile = state.gender === 'girl' ? 'yalda-song-girl.mp3' : 'yalda-song-boy.mp3';
    partyAudio = new Audio(songFile);
    partyAudio.loop = true;
    partyAudio.muted = !state.soundOn;

    const inner = document.getElementById('singingPuppetInner');
    const mouth = document.getElementById('puppetMouthLive');
    const toggleBtn = document.getElementById('btnTogglePartySong');

    const animateMouth = () => {
      if (!partyAudio || partyAudio.paused) {
        if (inner) inner.classList.remove('is-singing');
        if (mouth) mouth.classList.remove('active');
        return;
      }
      if (inner) inner.classList.add('is-singing');
      if (mouth) {
        mouth.classList.add('active');
        const t = partyAudio.currentTime;
        // حرکت طبیعی و ریتمیک دهان همگام با زمان پخش شعر شب یلدا
        const wave = Math.abs(Math.sin(t * 11.5) * 0.55 + Math.sin(t * 17.3) * 0.35 + Math.sin(t * 6.2) * 0.25);
        const openScale = 0.25 + Math.min(1.15, wave * 1.1);
        mouth.style.transform = `translate(-50%, -50%) scaleY(${openScale.toFixed(2)})`;
      }
      lipSyncRaf = requestAnimationFrame(animateMouth);
    };

    const startNotes = () => {
      if (noteInterval) clearInterval(noteInterval);
      noteInterval = setInterval(() => {
        if (!partyAudio || partyAudio.paused || !inner) return;
        const n = document.createElement('span');
        n.className = 'sing-note';
        n.textContent = ['🎵', '🎶', '✨'][Math.floor(Math.random() * 3)];
        n.style.left = (25 + Math.random() * 50) + '%';
        inner.appendChild(n);
        setTimeout(() => n.remove(), 1550);
      }, 650);
    };

    partyAudio.play().then(() => {
      if (toggleBtn) toggleBtn.textContent = '⏸️ توقف آواز شب یلدا';
      animateMouth();
      startNotes();
    }).catch(() => {
      if (toggleBtn) toggleBtn.textContent = '▶️ پخش آواز شب یلدا';
    });

    if (toggleBtn) {
      toggleBtn.onclick = () => {
        if (!partyAudio) return;
        if (partyAudio.paused) {
          partyAudio.muted = !state.soundOn;
          partyAudio.play().then(() => {
            toggleBtn.textContent = '⏸️ توقف آواز شب یلدا';
            animateMouth();
            startNotes();
          }).catch(() => {});
        } else {
          partyAudio.pause();
          toggleBtn.textContent = '▶️ پخش آواز شب یلدا';
          if (inner) inner.classList.remove('is-singing');
          if (mouth) mouth.classList.remove('active');
        }
      };
    }
  }

  function renderGrandFinaleScene() {
    const childPhoto = state.photoDataUrl || makeFallbackAvatar();
    const isGirl = state.gender === 'girl';
    const puppetImg = isGirl ? 'puppet-girl.png' : 'puppet-boy.png';
    const mouthClass = isGirl ? 'girl-pos' : 'boy-pos';

    grandFinaleScene.innerHTML = `
      <div class="finale-painting-wrap">
        <img class="finale-painting-img" src="finale-sofreh.jpg" alt="جشن عروسکی شب یلدا با خانواده ایرانی، ننه‌سرما با لباس سفید و آدم‌برفی">
        <div class="singing-puppet-seat">
          <div class="singing-puppet-inner" id="singingPuppetInner">
            <img class="singing-puppet-img" src="${puppetImg}" alt="${state.name}">
            <div class="puppet-mouth-live ${mouthClass}" id="puppetMouthLive"></div>
          </div>
        </div>
        <div class="finale-child-ribbon">
          <img src="${childPhoto}" alt="${state.name}">
          <span>🎤 ${state.name} عزیز در حال خواندن شعر شب یلدا ✨</span>
        </div>
      </div>

      <div class="party-audio-bar">
        <button type="button" class="btn-listen" id="btnTogglePartySong">⏸️ توقف آواز شب یلدا</button>
      </div>
    `;
  }

  function openEnding() {
    const heroWord = state.gender === 'girl' ? 'دختر مهربان و باهوش' : 'پسر مهربان و باهوش';
    endingTitle.textContent = `جشن شب یلدای ${state.name} عزیز!`;
    endingSubtitle.textContent = `تو یک ${heroWord} هستی! حالا همه خانواده و ننه‌سرما با لبخند به آواز یلدایی تو گوش می‌دن!`;

    renderGrandFinaleScene();
    renderHafezFinale();
    showScreen(endingScreen);
    stopVoice();
    playSfx('win');
    startPartySongAndLipSync();
    spawnSparkles(window.innerWidth * 0.3, 220);
    spawnSparkles(window.innerWidth * 0.7, 220);
  }

  function openCertificateStage() {
    stopPartySong();
    certStageTitle.textContent = `لوح تقدیر طلایی ${state.name} عزیز! 🏆`;
    positiveBadges.innerHTML = [
      '⭐ ستاره شب یلدا',
      '❤️ استاد دون کردن انار',
      '⛄ طراح لباس آدم‌برفی',
      '🍉 کاشف قرمزترین هندوانه',
      '📖 دوستدار شعر حافظ',
    ].map((t) => `<span class="p-badge">${t}</span>`).join('');

    showScreen(certificateScreen);
    drawCertificate();
    playSfx('win');
    playVoice('ending');
    spawnSparkles(window.innerWidth * 0.35, 220);
    spawnSparkles(window.innerWidth * 0.65, 220);
  }

  btnGoCertificate?.addEventListener('click', openCertificateStage);
  btnBackToParty?.addEventListener('click', () => {
    stopVoice();
    showScreen(endingScreen);
    startPartySongAndLipSync();
  });

  function drawCertificate() {
    const ctx = certCanvas.getContext('2d');
    const W = certCanvas.width;
    const H = certCanvas.height;

    const renderContent = () => {
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';

      ctx.save();
      ctx.shadowColor = 'rgba(217, 119, 6, 0.22)';
      ctx.shadowBlur = 6;
      ctx.fillStyle = '#881337';
      ctx.font = 'bold 46px Tahoma, Arial, sans-serif';
      ctx.fillText('لوح تقدیر جشن شب یلدا', W / 2, 188);
      ctx.restore();

      ctx.fillStyle = '#92400e';
      ctx.font = 'bold 23px Tahoma, Arial, sans-serif';
      ctx.fillText('از طرف ننه‌سرما و آدم‌برفی یلدایی', W / 2, 228);

      const cx = W / 2;
      const cy = 326;
      const cr = 74;

      const finishText = () => {
        const titleWord = state.gender === 'girl' ? 'دختر باهوش و مهربان' : 'پسر باهوش و مهربان';
        ctx.fillStyle = '#9f1239';
        ctx.font = 'bold 40px Tahoma, Arial, sans-serif';
        ctx.fillText(`${state.name} عزیز`, W / 2, 448);

        ctx.fillStyle = '#3b1334';
        ctx.font = 'bold 23px Tahoma, Arial, sans-serif';
        ctx.fillText(`این لوح تقدیر به دلیل اینکه تو یک ${titleWord} هستی`, W / 2, 492);
        ctx.fillText(`و تمام ${toFaNum(STAGES.length)} مرحله بازی سفره یلدا، انار، آدم‌برفی و فال حافظ را`, W / 2, 526);
        ctx.fillText('با موفقیت و لبخند به پایان رساندی به تو تقدیم می‌شود!', W / 2, 560);

        ctx.fillStyle = '#047857';
        ctx.font = 'bold 24px Tahoma, Arial, sans-serif';
        ctx.fillText(`امتیاز: ${toFaNum(state.stars)} ستاره طلایی  |  یلدات مبارک!`, W / 2, 602);

        // کادر لطیف کرم-طلایی زیر نام پیش‌دبستانی و مربی کاملاً داخل فضای سفید وسط
        ctx.fillStyle = 'rgba(255, 251, 235, 0.92)';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        const bx = W / 2 - 285, by = 620, bw = 570, bh = 68;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#881337';
        ctx.font = 'bold 21px Tahoma, Arial, sans-serif';
        ctx.fillText('پیش‌دبستانی پویندگان هدف پیشرو  •  منطقه ۱۰ تهران', W / 2, 649);
        ctx.fillStyle = '#92400e';
        ctx.font = 'bold 20px Tahoma, Arial, sans-serif';
        ctx.fillText('مربی و طراح: سمانه کسب‌کار', W / 2, 677);
      };

      const drawAvatar = (img) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.clip();
        const scale = Math.max((cr * 2) / img.width, (cr * 2) / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
        ctx.restore();

        ctx.beginPath();
        ctx.arc(cx, cy, cr + 4, 0, Math.PI * 2);
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 7;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, cr + 10, 0, Math.PI * 2);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        finishText();
      };

      const img = new Image();
      img.onload = () => drawAvatar(img);
      img.onerror = finishText;
      img.src = state.photoDataUrl || makeFallbackAvatar();
    };

    if (window.YALDA_CERT_BG) {
      const bgImg = new Image();
      bgImg.onload = () => {
        ctx.drawImage(bgImg, 0, 0, W, H);
        renderContent();
      };
      bgImg.onerror = () => {
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(0, 0, W, H);
        renderContent();
      };
      bgImg.src = window.YALDA_CERT_BG;
    } else {
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(0, 0, W, H);
      renderContent();
    }
  }

  btnDownloadCert.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = `yalda-certificate-${state.name || 'hero'}.png`;
    link.href = certCanvas.toDataURL('image/png');
    link.click();
    showToast('لوح تقدیر با عکس و اسمت دانلود شد! 🎉');
  });

  btnPrintCert.addEventListener('click', () => window.print());

  btnReplayGame.addEventListener('click', () => {
    const tvVid = document.getElementById('finaleTvVideo');
    if (tvVid) { try { tvVid.pause(); } catch (_) {} }
    state.stageIndex = 0;
    state.stars = 0;
    state.completed = {};
    updateStars();
    showScreen(welcomeScreen);
    playVoice('intro');
  });
})();
