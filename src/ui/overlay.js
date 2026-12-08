import { ROOM_DATA } from '../data/roomData.js';
import { createPhotoWallDerivativeTextures } from '../scene/textures.js';
import {
  fetchGuestbookNotes,
  postGuestbookNote,
  loadLocalNotes,
  isCloudGuestbookEnabled
} from '../data/guestbookApi.js';

const STORAGE_KEY = 'qiushaoyao_room_guestbook_v1';

// 8-Mode White-Noise + Natural Ambient + Winter Night Christmas Melody Soundscape Engine
class CozyMusicPlayer {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.season = 'spring';
    this.isNight = false;
    this.noiseNode = null;
    this.noiseGain = null;
    this.noiseFilter = null;
    this.eventTimer = null;
    this.melodyStep = 0;
    this.audioEl = null;

    // Preload all 4 seasonal BGM tracks up front so switching seasons starts instantly!
    this.tracks = {};
    ['spring', 'summer', 'autumn', 'winter'].forEach((s) => {
      const el = new Audio(`./audio/${s}.mp4`);
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0.58;
      el.load();
      this.tracks[s] = el;
    });
  }

  setAtmosphere(season, isNight) {
    this.season = season;
    this.isNight = isNight;
    if (this.isPlaying) {
      this.stop();
      this.start();
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  createNoiseBuffer(ctx) {
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Pink-ish warm natural noise
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.018) * 1.4;
    }
    return buffer;
  }

  start() {
    this.isPlaying = true;
    const mode = `${this.season}-${this.isNight ? 'night' : 'day'}`;

    // Reuse preloaded seasonal Audio element for instant zero-lag playback!
    const audio = this.tracks[this.season] || new Audio(`./audio/${this.season}.mp4`);
    audio.loop = true;
    audio.volume = 0.58;
    try {
      audio.currentTime = 0;
    } catch {
      // ignore if metadata not yet loaded
    }
    this.audioEl = audio;

    audio.play().catch(() => {
      if (this.audioEl === audio) {
        this.audioEl = null;
        if (this.isPlaying) this.startSynth(mode);
      }
    });
  }

  startSynth(mode) {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.melodyStep = 0;

    // 1. Continuous Natural White-Noise Bed tailored to Season x Day/Night
    const src = this.ctx.createBufferSource();
    src.buffer = this.createNoiseBuffer(this.ctx);
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    const bedSettings = {
      'spring-day': { type: 'bandpass', freq: 520, q: 0.7, vol: 0.07 }, // gentle spring breeze
      'spring-night': { type: 'bandpass', freq: 1150, q: 0.5, vol: 0.09 }, // soft spring light rain
      'summer-day': { type: 'bandpass', freq: 820, q: 0.6, vol: 0.075 }, // breezy sunlit leaves
      'summer-night': { type: 'lowpass', freq: 480, q: 0.6, vol: 0.08 }, // warm summer night air
      'autumn-day': { type: 'bandpass', freq: 640, q: 0.9, vol: 0.085 }, // crisp autumn wind
      'autumn-night': { type: 'bandpass', freq: 980, q: 0.45, vol: 0.095 }, // late autumn rain on glass
      'winter-day': { type: 'lowpass', freq: 380, q: 0.8, vol: 0.08 }, // hushed snowy wind
      'winter-night': { type: 'lowpass', freq: 340, q: 0.7, vol: 0.07 } // cozy hearth warmth
    };
    const b = bedSettings[mode] || bedSettings['spring-day'];
    filter.type = b.type;
    filter.frequency.setValueAtTime(b.freq, this.ctx.currentTime);
    filter.Q.setValueAtTime(b.q, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(b.vol, this.ctx.currentTime + 0.6);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();

    this.noiseNode = src;
    this.noiseFilter = filter;
    this.noiseGain = gain;

    // 2. Seasonal Natural Details & Winter Night Christmas Melody
    if (mode === 'winter-night') {
      // "We Wish You a Merry Christmas" music-box melody + fireplace crackle!
      const xmasNotes = [
        392.0, 523.25, 523.25, 587.33, 523.25, 493.88, 440.0, 440.0,
        440.0, 587.33, 587.33, 659.25, 587.33, 523.25, 493.88, 392.0,
        392.0, 659.25, 659.25, 698.46, 659.25, 587.33, 523.25, 440.0,
        392.0, 392.0, 440.0, 587.33, 493.88, 523.25
      ];
      this.eventTimer = window.setInterval(() => {
        const freq = xmasNotes[this.melodyStep % xmasNotes.length];
        this.melodyStep += 1;
        this.playChimeNote(freq, 0.042, 0.9);
        if (Math.random() < 0.45) this.playCrackle();
      }, 460);
    } else if (mode === 'spring-day') {
      // Gentle birdsong chirps
      this.eventTimer = window.setInterval(() => {
        if (Math.random() < 0.72) this.playBirdChirp();
      }, 1700);
    } else if (mode === 'summer-night') {
      // Soft evening cricket trills
      this.eventTimer = window.setInterval(() => {
        if (Math.random() < 0.78) this.playCricket();
      }, 1450);
    } else if (mode === 'summer-day') {
      // Gentle cicada shimmer swell
      this.eventTimer = window.setInterval(() => {
        if (Math.random() < 0.65) this.playCicadaShimmer();
      }, 2400);
    } else if (mode === 'autumn-day') {
      // Subtle wind gust sweep
      this.eventTimer = window.setInterval(() => {
        if (!this.ctx || !this.noiseFilter) return;
        const now = this.ctx.currentTime;
        this.noiseFilter.frequency.exponentialRampToValueAtTime(920, now + 1.1);
        this.noiseFilter.frequency.exponentialRampToValueAtTime(480, now + 2.6);
      }, 3000);
    } else if (mode === 'autumn-night') {
      // Quiet rain + distant melancholic piano note
      const notes = [293.66, 329.63, 349.23, 440.0, 261.63];
      this.eventTimer = window.setInterval(() => {
        if (Math.random() < 0.65) {
          this.playChimeNote(notes[this.melodyStep % notes.length], 0.025, 2.2);
          this.melodyStep += 1;
        }
      }, 2600);
    } else if (mode === 'spring-night' || mode === 'winter-day') {
      // Subtle wind/rain modulation
      this.eventTimer = window.setInterval(() => {
        if (!this.ctx || !this.noiseFilter) return;
        const now = this.ctx.currentTime;
        const base = mode === 'spring-night' ? 1150 : 380;
        this.noiseFilter.frequency.exponentialRampToValueAtTime(base * 1.25, now + 1.2);
        this.noiseFilter.frequency.exponentialRampToValueAtTime(base * 0.85, now + 2.6);
      }, 3000);
    }
  }

  playChimeNote(freq, vol, dur) {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  playBirdChirp() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const base = 2100 + Math.random() * 900;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.32, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(base * 0.95, now + 0.18);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.018, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playCricket() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(4150, now + i * 0.07);
      g.gain.setValueAtTime(0.0001, now + i * 0.07);
      g.gain.exponentialRampToValueAtTime(0.012, now + i * 0.07 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.05);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.06);
    }
  }

  playCicadaShimmer() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(3400, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.008, now + 0.5);
    g.gain.linearRampToValueAtTime(0.0001, now + 1.4);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.5);
  }

  playCrackle() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.025);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.2));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.07, now);
    src.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
  }

  stop() {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl = null;
    }
    if (this.eventTimer) {
      clearInterval(this.eventTimer);
      this.eventTimer = null;
    }
    if (this.noiseNode) {
      try {
        this.noiseNode.stop();
      } catch {
        // ignore
      }
      this.noiseNode.disconnect();
      this.noiseNode = null;
    }
  }
}

export function createOverlayController({ onFocusTarget, onResetCamera, onSpecialAction, onCapturePhoto }) {
  const panel = document.getElementById('detail-panel');
  const kickerEl = document.getElementById('panel-kicker');
  const titleEl = document.getElementById('panel-title');
  const bodyEl = document.getElementById('panel-body');
  const closeBtn = document.getElementById('panel-close');
  const toastEl = document.getElementById('toast');
  const musicBtn = document.getElementById('music-btn');
  const dockChips = Array.from(document.querySelectorAll('.dock-chip'));

  // Center Open Hardcover Book Modal elements
  const bookModal = document.getElementById('book-modal');
  const bookBackdrop = document.getElementById('book-backdrop');
  const bookCloseBtn = document.getElementById('book-modal-close');
  const openBookTitle = document.getElementById('open-book-title');
  const openBookAuthor = document.getElementById('open-book-author');
  const openBookQuote = document.getElementById('open-book-quote');
  const openBookPage = document.getElementById('open-book-page');
  const openBookRight = document.getElementById('open-book-right');
  const openBookNext = document.getElementById('open-book-next');
  let activeBookObj = null;
  let activeBookPageIdx = 0;

  function closeBookModal() {
    bookModal.classList.add('hidden');
    bookModal.setAttribute('aria-hidden', 'true');
    activeBookObj = null;
  }

  // Center Interactive Stage Modal (Caishen / Blindbox / Retro Camera / Starry Drift Bottle)
  const stageModal = document.getElementById('stage-modal');
  const stageBackdrop = document.getElementById('stage-backdrop');
  const stageCard = document.getElementById('stage-card');
  const stageCloseBtn = document.getElementById('stage-close');
  const stageContent = document.getElementById('stage-content');

  function closeStageModal() {
    stageModal.classList.add('hidden');
    stageModal.setAttribute('aria-hidden', 'true');
    stageCard.className = 'stage-card';
  }

  function openStageModal(themeClass) {
    closePanel();
    closeBookModal();
    stageCard.className = `stage-card ${themeClass}`;
    stageModal.classList.remove('hidden');
    stageModal.setAttribute('aria-hidden', 'false');
  }

  stageBackdrop.addEventListener('click', () => {
    closeStageModal();
    onResetCamera();
  });
  stageCloseBtn.addEventListener('click', () => {
    closeStageModal();
    onResetCamera();
  });

  bookBackdrop.addEventListener('click', () => {
    closeBookModal();
    onResetCamera();
  });
  bookCloseBtn.addEventListener('click', () => {
    closeBookModal();
    onResetCamera();
  });

  function flipOpenBookPage() {
    if (!activeBookObj) return;
    playPageFlipSound();
    openBookRight.classList.add('flipping');
    setTimeout(() => {
      activeBookPageIdx = (activeBookPageIdx + 1) % activeBookObj.quotes.length;
      openBookQuote.textContent = `“${activeBookObj.quotes[activeBookPageIdx]}”`;
      openBookPage.textContent = `第 ${activeBookPageIdx + 1} / ${activeBookObj.quotes.length} 页`;
      openBookRight.classList.remove('flipping');
    }, 250);
  }

  openBookRight.addEventListener('click', flipOpenBookPage);
  openBookNext.addEventListener('click', (e) => {
    e.stopPropagation();
    flipOpenBookPage();
  });

  const musicPlayer = new CozyMusicPlayer();
  let toastTimer = null;
  let currentId = null;
  let activeSeason = 'spring';
  let activeNight = false;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2600);
  }

  function loadNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [...ROOM_DATA.defaultGuestbook];
  }

  function saveNotes(notes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // ignore storage errors
    }
  }

  function setActiveDock(id) {
    dockChips.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.target === id);
    });
  }

  function closePanel() {
    panel.classList.add('hidden');
    panel.setAttribute('aria-hidden', 'true');
    currentId = null;
    setActiveDock(null);
  }

  function openPanel(id) {
    if (id.startsWith('book:')) {
      closePanel();
      closeStageModal();
      renderBook(Number(id.split(':')[1]));
      return;
    }
    if (id === 'caishen') {
      openCaishenStage();
      return;
    }
    if (id === 'blindbox') {
      openBlindboxStage();
      return;
    }
    if (id === 'camera') {
      openCameraStage();
      return;
    }
    if (id === 'guestbook') {
      openGuestbookBottleStage();
      return;
    }
    if (id === 'mirror') {
      openMagicMirrorStage();
      return;
    }
    closeBookModal();
    closeStageModal();
    currentId = id;
    setActiveDock(id);
    panel.classList.remove('hidden');
    panel.setAttribute('aria-hidden', 'false');

    if (id === 'laptop') renderLaptop();
    else if (id === 'caishen') renderCaishen();
    else if (id === 'blindbox') renderBlindbox();
    else if (id === 'bookshelf') renderBookshelf();
    else if (id === 'peony') renderPeony();
    else if (id === 'puppy') renderPuppy();
    else if (id === 'guestbook') renderGuestbook();
    else if (id === 'tablet') renderTablet();
    else if (id === 'latte') renderLatte();
    else if (id === 'camera') renderCamera();
    else if (id === 'wardrobe') renderWardrobe();
    else if (id === 'guitar') renderGuitar();
    else if (id === 'beanbag') renderBeanbag();
    else if (id === 'mirror') renderMirror();
    else if (id === 'bed') renderBed();
    else if (id === 'christmas') renderChristmas();
    else if (id === 'hogwarts') renderHogwarts();
    else if (id === 'hedwig') renderHedwig();
    else if (id === 'couple') renderCouple();
    else if (id === 'wallart') renderWallArt();
    else if (id === 'sortinghat') renderSortingHat();
    else if (id === 'broom') renderBroom();
    else if (id === 'fishtank') renderFishTank();
    else if (id === 'fan') renderFan();
    else if (id === 'windchime') renderWindChime();
    else if (id === 'springcorner') renderSpringCorner();
    else if (id === 'autumncorner') renderAutumnCorner();
    else if (id.startsWith('book:')) renderBook(Number(id.split(':')[1]));
  }

  function playWindChimeSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [1567.98, 2093.0, 2637.02, 3135.96].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + i * 0.11);
        g.gain.setValueAtTime(0.0001, now + i * 0.11);
        g.gain.exponentialRampToValueAtTime(0.045, now + i * 0.11 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 1.4);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.11);
        osc.stop(now + i * 0.11 + 1.5);
      });
    } catch {
      // ignore
    }
  }

  function playPageFlipSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.16);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.25;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(600, now + 0.15);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.28, now);
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start(now);
    } catch {
      // ignore
    }
  }

  function playGuitarStrum(chordIndex = 0) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const chords = [
        [174.61, 220.0, 261.63, 329.63, 440.0], // Fmaj7
        [130.81, 196.0, 246.94, 329.63, 392.0], // Cmaj7
        [110.0, 164.81, 220.0, 246.94, 329.63] // Am9
      ];
      const freqs = chords[chordIndex % chords.length];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.055);
        gain.gain.setValueAtTime(0.0001, now + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.055 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 1.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 1.6);
      });
    } catch {
      // ignore audio restrictions
    }
  }

  function playShutterClick() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const bufferSize = ctx.sampleRate * 0.045;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      noise.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
    } catch {
      // ignore audio restrictions
    }
  }

  function renderLaptop() {
    kickerEl.textContent = 'WORKSPACE · 工作与学习区';
    titleEl.textContent = '秋芍药的书桌';
    bodyEl.innerHTML = `
      <div class="tag-row">
        ${ROOM_DATA.owner.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
      </div>
      <div class="card-block">
        <h4>🎓 HCI 人机交互研究生</h4>
        <p>探索人与技术之间更温暖、更自然的连接方式，把对人的细腻洞察转化为有温度的交互体验。</p>
      </div>
      <div class="card-block">
        <h4>✨ AI 初创公司实习中</h4>
        <p>在快速迭代的 AI 浪潮里动手打磨产品与体验，享受从 0 到 1 把想法落地的过程。</p>
      </div>
      <div class="card-block">
        <h4>🧭 前互联网大厂产品经理实习</h4>
        <p>在大厂积累了系统性的产品思维、需求拆解与跨团队协作经验，也更清楚自己想创造怎样的产品。</p>
      </div>
      <a class="action-btn" href="${ROOM_DATA.owner.github}" target="_blank" rel="noopener noreferrer">
        前往 GitHub · @${ROOM_DATA.owner.githubHandle} ↗
      </a>
    `;
  }

  function renderCaishen() {
    kickerEl.textContent = 'LUCKY PRINT · 书桌上的守护神';
    titleEl.textContent = '财神木刻版画';
    bodyEl.innerHTML = `
      <p>电脑旁边一定要摆着这幅印着财神的木刻版画——<strong>Money Go My Home!</strong> 传统木刻的浓郁色彩和憨态可掬的小粉虎，每天都在工位上给我满满的好运能量。</p>
      <div class="photo-frame">
        <img src="./caishen.jpg" alt="秋芍药的财神木刻版画" />
      </div>
      <div id="fortune-slot"></div>
      <button id="draw-fortune-btn" class="action-btn">🧧 拜一拜财神 · 抽今日财运签</button>
    `;

    const slot = document.getElementById('fortune-slot');
    const draw = () => {
      const pick =
        ROOM_DATA.caishenFortunes[Math.floor(Math.random() * ROOM_DATA.caishenFortunes.length)];
      slot.innerHTML = `
        <div class="fortune-result">
          <div class="fortune-badge">${pick.badge}</div>
          <div class="fortune-title">${pick.title}</div>
          <div class="fortune-desc">${pick.desc}</div>
        </div>
      `;
      onSpecialAction('caishen');
      showToast('🧧 财神显灵！好运已送达');
    };

    document.getElementById('draw-fortune-btn').addEventListener('click', draw);
    draw();
  }

  function renderBlindbox() {
    kickerEl.textContent = 'COLLECTION · 桌上的治愈小宇宙';
    titleEl.textContent = '盲盒展示柜';
    bodyEl.innerHTML = `
      <p>左边柜子是充满故事感的 <strong>Hirono 小野</strong>（小王子与魔法世界），右边是暖融融的 <strong>Twinkle Twinkle 星星人</strong>。每次抬头看见它们，心情都会瞬间软下来。</p>
      <div class="photo-frame">
        <img src="./blindboxes.jpg" alt="秋芍药的真实盲盒展示柜" />
      </div>
      <div id="gacha-slot"></div>
      <button id="draw-gacha-btn" class="action-btn">🎁 摇一摇 · 抽一个今日盲盒</button>
    `;

    const slot = document.getElementById('gacha-slot');
    document.getElementById('draw-gacha-btn').addEventListener('click', () => {
      const item = ROOM_DATA.blindBoxes[Math.floor(Math.random() * ROOM_DATA.blindBoxes.length)];
      slot.innerHTML = `
        <div class="fortune-result">
          <div class="fortune-badge">${item.series}</div>
          <div class="fortune-title">${item.emoji} ${item.name}</div>
          <div class="fortune-desc">${item.note}</div>
        </div>
      `;
      onSpecialAction('blindbox');
      showToast(`✨ 拆出了「${item.name}」！`);
    });
  }

  function renderBookshelf() {
    kickerEl.textContent = 'BOOKS & MUSIC · 书架与旋律';
    titleEl.textContent = '书籍、电影与边伯贤';
    bodyEl.innerHTML = `
      <div class="card-block">
        <h4>📚 书架上的心头好</h4>
        ${ROOM_DATA.books
          .map(
            (b) => `
          <p style="margin-top:8px;">
            <strong style="color:var(--ink);">${b.title}</strong>（${b.author}）<br/>
            ${b.note}
          </p>`
          )
          .join('')}
      </div>
      <div class="card-block">
        <h4>💿 边伯贤 BAEKHYUN 专辑角</h4>
        <div class="photo-frame" style="margin:8px 0 10px;">
          <img src="./baekhyun.jpg" alt="边伯贤专辑封面" />
        </div>
        ${ROOM_DATA.musicAndMovies.baekhyunAlbums
          .map(
            (a) => `
          <p style="margin-top:6px;">
            <strong style="color:var(--ink);">${a.title}</strong> · ${a.year} — ${a.vibe}
          </p>`
          )
          .join('')}
      </div>
      <div class="card-block">
        <h4>🎬 电影时刻</h4>
        <p>${ROOM_DATA.musicAndMovies.movieNote}</p>
      </div>
      <button id="panel-music-toggle" class="action-btn secondary">
        ${musicPlayer.isPlaying ? '⏸ 暂停房间轻音乐' : '▶ 播放房间治愈轻音乐'}
      </button>
    `;

    document.getElementById('panel-music-toggle').addEventListener('click', (e) => {
      const playing = musicPlayer.toggle();
      musicBtn.classList.toggle('active', playing);
      e.currentTarget.textContent = playing ? '⏸ 暂停房间轻音乐' : '▶ 播放房间治愈轻音乐';
      onSpecialAction('music', playing);
      showToast(playing ? '♪ 唱片开始转动，房间响起了轻音乐' : '音乐已暂停');
    });
  }

  function renderPeony() {
    const seasonFlowerInfo = {
      spring: {
        kicker: 'SPRING BLOOM · 春日芍药',
        title: '粉色芍药 · 你好，我是秋芍药',
        desc: '春天的圆桌上盛开着属于我的本命花——粉色芍药。阳光落在地毯上、照亮花瓣的瞬间，能让人把外面的喧嚣轻轻关在门外。'
      },
      summer: {
        kicker: 'SUMMER BLOOM · 夏日繁花',
        title: '向日葵与蓝绣球 · 热烈明媚',
        desc: '夏天的桌花换成了灿烂的向日葵与清爽浅蓝绣球，就像夏日旭日和海风一样，把活力与好心情装满整个房间。'
      },
      autumn: {
        kicker: 'AUTUMN BLOOM · 秋日诗意',
        title: '焦糖玫瑰与芦苇 · 温柔克制',
        desc: '秋天的陶罐里插上了焦糖落日玫瑰、秋菊与毛茸茸的芦苇干花，带着一点微凉与克制的电影感。'
      },
      winter: {
        kicker: 'WINTER BLOOM · 冬日圣诞',
        title: '冬青红果与白玫瑰 · 圣诞暖意',
        desc: '冬天的花瓶换成了红彤彤的冬青果、常青松枝与雪白玫瑰，在窗外飘雪的夜晚守着一室温暖。'
      }
    };
    const f = seasonFlowerInfo[activeSeason] || seasonFlowerInfo.spring;
    kickerEl.textContent = f.kicker;
    titleEl.textContent = f.title;
    bodyEl.innerHTML = `
      <div class="quote-box">
        “${ROOM_DATA.owner.bio}”
      </div>
      <div class="tag-row">
        <span class="tag">INFJ 提倡者</span>
        <span class="tag">天蝎座 ♏</span>
        <span class="tag">00 后</span>
        <span class="tag">矛盾又坚韧</span>
      </div>
      <div class="card-block">
        <h4>🌸 四季桌花物语</h4>
        <p>${f.desc}</p>
      </div>
    `;
  }

  function renderPuppy() {
    const p = ROOM_DATA.seasonalPuppy[activeSeason] || ROOM_DATA.seasonalPuppy.spring;
    kickerEl.textContent = 'DREAM COMPANION · 四季云养小狗';
    titleEl.textContent = p.title;
    bodyEl.innerHTML = `
      <p>${p.desc}</p>
      <div class="quote-box">
        汪！未来的某一天，秋芍药一定会拥有一只毛茸茸、会在门口迎接她回家的小狗 🐾
      </div>
      <button id="pet-puppy-btn" class="action-btn">🐶 摸摸小狗的头</button>
    `;

    document.getElementById('pet-puppy-btn').addEventListener('click', () => {
      onSpecialAction('puppy');
      showToast('🐶 小狗开心地摇起了尾巴，飘出了立体粉色小爱心！');
    });
  }

  function renderTablet() {
    kickerEl.textContent = 'TABLET · 桌上的放松屏幕';
    titleEl.textContent = '平板与 B 站 Links';
    let idx = 0;
    bodyEl.innerHTML = `
      <p>学习或工作间隙，最喜欢把平板支在木桌上，点开 B 站 <strong>Links（Linksphotograph）</strong> 的视频，跟着他的镜头去看看雪山、旷野与远方的风。</p>
      <div id="tablet-video-slot"></div>
      <button id="next-video-btn" class="action-btn">▶ 换一条 Links 风格风景片</button>
    `;

    const slot = document.getElementById('tablet-video-slot');
    const showVideo = () => {
      const v = ROOM_DATA.tabletVideos[idx % ROOM_DATA.tabletVideos.length];
      idx += 1;
      slot.innerHTML = `
        <div class="fortune-result">
          <div class="fortune-badge">${v.channel}</div>
          <div class="fortune-title">${v.title}</div>
          <div class="fortune-desc">${v.note}</div>
        </div>
      `;
      onSpecialAction('tablet');
    };

    document.getElementById('next-video-btn').addEventListener('click', () => {
      showVideo();
      showToast('▶ 正在平板上切换风景视频…');
    });
    showVideo();
  }

  function renderLatte() {
    const d = ROOM_DATA.seasonalDrinks[activeSeason] || ROOM_DATA.seasonalDrinks.spring;
    kickerEl.textContent = d.kicker;
    titleEl.textContent = d.title;
    let sipCount = 0;
    bodyEl.innerHTML = `
      <p>${d.desc}</p>
      <div id="latte-note-slot" class="quote-box">${d.sips[0]}</div>
      <button id="sip-latte-btn" class="action-btn">☕ 喝一口当季饮品 · 续满能量</button>
    `;

    const slot = document.getElementById('latte-note-slot');
    document.getElementById('sip-latte-btn').addEventListener('click', () => {
      sipCount += 1;
      slot.textContent = d.sips[sipCount % d.sips.length];
      onSpecialAction('latte');
      showToast(`${d.title} 续满能量啦！`);
    });
  }

  function renderCamera() {
    kickerEl.textContent = 'PHOTOGRAPHY · 实时拍立得留念';
    titleEl.textContent = '复古相机 · 冲印四季明信片';
    let shotIdx = 0;
    let latestDataUrl = '';
    bodyEl.innerHTML = `
      <p>随时旋转到你最喜欢的房间角度，按下快门就能把当下的 3D 四季小屋冲印成一张专属拍立得明信片保存留念 📸</p>
      <div id="camera-polaroid-slot" style="margin:10px 0;"></div>
      <div id="camera-shot-slot"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
        <button id="snap-photo-btn" class="action-btn">📷 再拍一张</button>
        <button id="save-photo-btn" class="action-btn" style="background:rgba(120,96,74,0.14);color:inherit;">💾 保存明信片</button>
      </div>
    `;

    const polaroidSlot = document.getElementById('camera-polaroid-slot');
    const slot = document.getElementById('camera-shot-slot');
    const snap = (withSound = true) => {
      const s = ROOM_DATA.cameraSnapshots[shotIdx % ROOM_DATA.cameraSnapshots.length];
      shotIdx += 1;
      if (typeof onCapturePhoto === 'function') {
        latestDataUrl = onCapturePhoto();
        polaroidSlot.innerHTML = `
          <div style="border-radius:12px;overflow:hidden;border:1px solid rgba(120,96,74,0.2);box-shadow:0 10px 26px rgba(35,24,14,0.16);background:#fdfaf4;">
            <img src="${latestDataUrl}" alt="四季小屋拍立得" style="width:100%;display:block;" />
          </div>
        `;
      }
      slot.innerHTML = `
        <div class="fortune-result">
          <div class="fortune-badge">${s.tag}</div>
          <div class="fortune-title">🎞️ ${s.title}</div>
          <div class="fortune-desc">${s.desc}</div>
        </div>
      `;
      onSpecialAction('camera');
      if (withSound) {
        playShutterClick();
        showToast('📷 咔嚓！已冲印当前 3D 小屋拍立得明信片');
      }
    };

    document.getElementById('snap-photo-btn').addEventListener('click', () => snap(true));
    document.getElementById('save-photo-btn').addEventListener('click', () => {
      if (!latestDataUrl && typeof onCapturePhoto === 'function') {
        latestDataUrl = onCapturePhoto();
      }
      if (!latestDataUrl) return;
      const a = document.createElement('a');
      a.href = latestDataUrl;
      a.download = `qiushaoyao-room-${activeSeason}.png`;
      a.click();
      showToast('💾 拍立得明信片已保存到本地！');
    });
    snap(true);
  }

  function renderWardrobe() {
    const seasonNames = {
      spring: '春季 · 低饱和开衫 & 牛仔裤',
      summer: '夏季 · 温柔连衣裙 & 吊带',
      autumn: '秋季 · 美拉德外套 & 复古帽子',
      winter: '冬季 · 大衣、羽绒服 & 围巾'
    };
    kickerEl.textContent = 'SEASONAL WARDROBE · 四季穿搭角';
    titleEl.textContent = seasonNames[activeSeason] || '漂亮衣服与今日 OOTD';
    const list = ROOM_DATA.seasonalOotd[activeSeason] || ROOM_DATA.seasonalOotd.spring;
    let ootdIdx = 0;
    bodyEl.innerHTML = `
      <p>四季流转，衣架上的漂亮衣服也跟着换季啦！点击下方按钮，抽取一套专属于<strong>${seasonNames[activeSeason]}</strong>的 OOTD 搭配灵感。</p>
      <div id="ootd-slot"></div>
      <button id="pick-ootd-btn" class="action-btn">👗 拨动衣架 · 抽一套当季 OOTD</button>
    `;

    const slot = document.getElementById('ootd-slot');
    const pickOotd = () => {
      const o = list[ootdIdx % list.length];
      ootdIdx += 1;
      slot.innerHTML = `
        <div class="fortune-result">
          <div class="fortune-badge">${o.badge}</div>
          <div class="fortune-title">✨ ${o.title}</div>
          <div class="fortune-desc">${o.desc}</div>
        </div>
      `;
      onSpecialAction('wardrobe');
    };

    document.getElementById('pick-ootd-btn').addEventListener('click', () => {
      pickOotd();
      showToast('👗 衣架轻轻晃动，当季 OOTD 搭配完成！');
    });
    pickOotd();
  }

  function renderGuitar() {
    kickerEl.textContent = 'MUSIC CORNER · 木吉他角落';
    titleEl.textContent = '窗边的民谣吉他';
    let idx = 0;
    bodyEl.innerHTML = `
      <p>斜靠在窗边的一把温润原木民谣吉他，阳光照在木质面板上很好看。想放空的时候，随手拨动琴弦就是一段温柔的背景音。</p>
      <div id="guitar-chord-slot"></div>
      <button id="strum-guitar-btn" class="action-btn">🎸 拨响一记吉他和弦</button>
    `;

    const slot = document.getElementById('guitar-chord-slot');
    const strum = (withSound = true) => {
      const c = ROOM_DATA.guitarChords[idx % ROOM_DATA.guitarChords.length];
      if (withSound) playGuitarStrum(idx);
      idx += 1;
      slot.innerHTML = `
        <div class="fortune-result">
          <div class="fortune-badge">ACOUSTIC CHORD</div>
          <div class="fortune-title">🎵 ${c.name}</div>
          <div class="fortune-desc">${c.note}</div>
        </div>
      `;
      onSpecialAction('guitar');
      if (withSound) showToast(`🎸 弹响了 ${c.name}`);
    };

    document.getElementById('strum-guitar-btn').addEventListener('click', () => strum(true));
    strum(false);
  }

  function renderBeanbag() {
    kickerEl.textContent = 'LOUNGE CORNER · 赞美闲散角落';
    titleEl.textContent = '奶油色懒人沙发';
    let idx = 0;
    bodyEl.innerHTML = `
      <p>窝在地毯边的松软灯芯绒懒人沙发里，盖着午后的太阳，看书、听边伯贤的歌或者发一会儿呆——这是房间里最治愈的慢生活据点。</p>
      <div id="beanbag-quote-slot" class="quote-box">${ROOM_DATA.beanbagQuotes[0]}</div>
      <button id="chill-btn" class="action-btn secondary">🛋️ 窝进去发呆 5 分钟</button>
    `;

    const slot = document.getElementById('beanbag-quote-slot');
    document.getElementById('chill-btn').addEventListener('click', () => {
      idx += 1;
      slot.textContent = ROOM_DATA.beanbagQuotes[idx % ROOM_DATA.beanbagQuotes.length];
      showToast('🛋️ 进入「赞美闲散」模式，电量缓慢回满中…');
    });
  }

  function renderMirror() {
    kickerEl.textContent = 'MAGIC MIRROR · 拱形全身镜';
    titleEl.textContent = '今日夸夸魔镜';
    let idx = 0;
    bodyEl.innerHTML = `
      <p>站在实时反光的原木拱形全身镜前整理一下衣角——每次照镜子，都给认真生活的自己送上一句温柔鼓励 🪞</p>
      <div id="mirror-slot"></div>
      <button id="mirror-sparkle-btn" class="action-btn">✨ 照一照镜子 · 换一句今日夸夸</button>
    `;

    const slot = document.getElementById('mirror-slot');
    const shine = () => {
      const m = ROOM_DATA.mirrorCompliments[idx % ROOM_DATA.mirrorCompliments.length];
      idx += 1;
      slot.innerHTML = `
        <div class="fortune-result">
          <div class="fortune-badge">${m.badge}</div>
          <div class="fortune-title">${m.title}</div>
          <div class="fortune-desc">${m.desc}</div>
        </div>
      `;
      onSpecialAction('mirror');
    };

    document.getElementById('mirror-sparkle-btn').addEventListener('click', () => {
      shine();
      showToast('✨ 镜面泛起暖金微光，今天也要自信闪耀！');
    });
    shine();
  }

  function renderBed() {
    kickerEl.textContent = 'BEDROOM · 四季好梦角落';
    titleEl.textContent = '窗边的原木小床';
    bodyEl.innerHTML = `
      <p>把温润的原木大床搬进了阳光最好的窗边——春日清晨、夏日正午、秋日半下午、冬日极光雪夜，四季不同的光影都会温柔落在被子上。</p>
      <div class="quote-box">
        “愿你在每一个忙碌或拧巴的时刻，都能被柔软的被窝和温柔的世界轻轻接住。” 🌙
      </div>
    `;
  }

  function renderChristmas() {
    kickerEl.textContent = 'WINTER SPECIAL · 圣诞限定彩蛋';
    titleEl.textContent = '冬日圣诞树 ✨';
    bodyEl.innerHTML = `
      <p>一进入<strong>冬天</strong>，房间里就会立起这棵落雪的北欧圣诞树！雪夜里点亮树身暖金灯光与满墙彩灯，把最温暖的冬日仪式感送给来访的你。</p>
      <div class="quote-box">
        🎄 Merry Christmas! 愿新的一年，你的热爱都有回响，世界永远温柔以待。
      </div>
    `;
  }

  function renderHogwarts() {
    kickerEl.textContent = 'WINTER EASTER EGG · 哈利波特海报墙';
    titleEl.textContent = '⚡ 霍格沃茨魔法墙';
    bodyEl.innerHTML = `
      <p>冬天的房间里挂满了<strong>哈利波特</strong>海报——9¾ 站台雪夜城堡、活点地图与金色飞贼！每个相信世界很美好的麻瓜，心里都藏着一座霍格沃茨。</p>
      <div class="quote-box">
        “Happiness can be found, even in the darkest of times, if one only remembers to turn on the light.” ✨
      </div>
    `;
  }

  function renderHedwig() {
    kickerEl.textContent = 'HOGWARTS POST · 海德薇送信';
    titleEl.textContent = '🦉 霍格沃茨录取通知书';
    bodyEl.innerHTML = `
      <p>雪白的海德薇冒着冬日飞雪停在了书架顶上，爪边压着一封火漆蜡封的霍格沃茨羊皮纸信：</p>
      <div class="quote-box">
        <strong>霍格沃茨魔法学校</strong><br/>
        亲爱的来访者：<br/>
        我们愉快地通知您，您已获准就读霍格沃茨魔法学校。请带上您的魔杖、勇气与一颗永远相信世界美好的心，于雪夜准时出发 ✉️
      </div>
    `;
  }

  function renderSortingHat() {
    kickerEl.textContent = 'MAGIC WAND & SORTING HAT · 施法台';
    titleEl.textContent = '🎩 分院帽与接骨木魔杖';
    const spells = [
      {
        badge: 'RAVENCLAW × GRYFFINDOR',
        title: '✨ Lumos! 荧光闪烁',
        desc: '分院帽思索片刻：“既有拉文克劳的敏锐洞察与求知欲，又有格兰芬多骨子里的坚韧勇气——你天生适合创造温暖的魔法！”'
      },
      {
        badge: 'PATRONUS CHARM',
        title: '🦌 Expecto Patronum! 呼神护卫',
        desc: '魔杖挥出一道银金星尘：你的守护神是一只毛茸茸、眼睛亮晶晶的小狗，永远陪你走过所有拧巴与低谷！'
      },
      {
        badge: 'WINGARDIUM LEVIOSA',
        title: '🪄 羽加迪姆·勒维奥萨',
        desc: '烦恼和焦虑全部漂浮飞走～今天只留下热拿铁、好电影与冬日飘雪。'
      }
    ];
    let idx = 0;
    bodyEl.innerHTML = `
      <p>拿起分院帽旁边的雕刻魔杖，念一句咒语，看看今晚霍格沃茨会为你点亮哪一种魔法！</p>
      <div id="spell-slot"></div>
      <button id="cast-spell-btn" class="action-btn">🪄 挥动魔杖 · 施展魔法咒语</button>
    `;

    const slot = document.getElementById('spell-slot');
    const cast = () => {
      const sp = spells[idx % spells.length];
      idx += 1;
      slot.innerHTML = `
        <div class="fortune-result">
          <div class="fortune-badge">${sp.badge}</div>
          <div class="fortune-title">${sp.title}</div>
          <div class="fortune-desc">${sp.desc}</div>
        </div>
      `;
      onSpecialAction('spell');
      showToast(`🪄 ${sp.title}`);
    };

    document.getElementById('cast-spell-btn').addEventListener('click', cast);
    cast();
  }

  function renderBroom() {
    kickerEl.textContent = 'HOGSMEADE TRIP · 冬日魔法行李';
    titleEl.textContent = '🧹 光轮 2000 与复古皮箱';
    bodyEl.innerHTML = `
      <p>靠在床尾的复古皮箱与光轮 2000 飞天扫帚，随时准备带秋芍药飞去下雪的霍格莫德村，在三把扫帚酒吧喝一杯热腾腾的黄油啤酒（或者热拿铁 ☕）！</p>
      <div class="quote-box">
        “我庄严宣誓我没干好事” —— <em>Mischief Managed.</em> ✨
      </div>
    `;
  }

  function renderFishTank() {
    kickerEl.textContent = 'SUMMER AQUARIUM · 夏日生态鱼缸';
    titleEl.textContent = '🐠 书架上的透明小鱼缸';
    bodyEl.innerHTML = `
      <p>两只圆滚滚的橙色小金鱼正在绿油油的水草间慢悠悠地绕圈游动——盯着它们发一会儿呆，夏天的燥热瞬间就安静下来了。</p>
      <button id="feed-fish-btn" class="action-btn">🫧 撒一点鱼食 · 冒串小气泡</button>
    `;
    document.getElementById('feed-fish-btn').addEventListener('click', () => {
      onSpecialAction('fishtank');
      showToast('🐠 小金鱼欢快地游了过来，咕噜咕噜冒出一串气泡！');
    });
  }

  function renderFan() {
    kickerEl.textContent = 'SUMMER BREEZE · 复古落地电风扇';
    titleEl.textContent = '🌀 奶油绿复古电风扇';
    bodyEl.innerHTML = `
      <p>嗡嗡轻转的复古电风扇把夏风送进整个房间，吹起窗边的白纱帘，也吹散午后的困意。</p>
      <button id="toggle-fan-btn" class="action-btn">🌀 切换风速（柔风 / 劲风）</button>
    `;
    document.getElementById('toggle-fan-btn').addEventListener('click', () => {
      onSpecialAction('fan');
      showToast('🌀 风速已切换，清爽夏风吹过来了！');
    });
  }

  function renderWindChime() {
    kickerEl.textContent = 'SUMMER CHIME · 窗边玻璃风铃';
    titleEl.textContent = '🎐 日式透明玻璃风铃';
    bodyEl.innerHTML = `
      <p>挂在拱形窗边的玻璃风铃，每当夏风吹起白纱帘，就会叮叮当当响起清脆治愈的夏日旋律。</p>
      <button id="ring-chime-btn" class="action-btn">🎐 轻轻拨响风铃</button>
    `;
    playWindChimeSound();
    document.getElementById('ring-chime-btn').addEventListener('click', () => {
      playWindChimeSound();
      onSpecialAction('windchime');
      showToast('🎐 叮叮当当～清脆的玻璃风铃响起来了');
    });
  }

  function renderSpringCorner() {
    kickerEl.textContent = 'SPRING GARDEN · 春日花房角';
    titleEl.textContent = '🌸 绣球花树与法式野餐篮';
    bodyEl.innerHTML = `
      <p>春天把整座花园搬进房间！角落里盛开的粉蓝绣球花树配着装满雏菊的藤编野餐篮，阳光好的周末随时准备出发去草坪野餐。</p>
      <div class="quote-box">
        “春天是自然界写给世界的一封温柔情书。” 🌸
      </div>
    `;
  }

  function renderAutumnCorner() {
    kickerEl.textContent = 'AUTUMN HARVEST · 秋日美拉德角落';
    titleEl.textContent = '🍁 银杏红枫陶瓶与松果南瓜';
    bodyEl.innerHTML = `
      <p>高挑的粗陶大花瓶里插满金黄银杏与红枫枝，脚边堆着奶油小南瓜和松果，书架顶上点着琥珀香薰蜡烛——把整个秋天的诗意留在房间里。</p>
      <div class="quote-box">
        “落叶并非凋零，而是秋天最热烈的浪漫。” 🍁
      </div>
    `;
  }

  const coupleDerivCache = {};
  function getCoupleDerivs(season) {
    if (!coupleDerivCache[season]) {
      coupleDerivCache[season] = createPhotoWallDerivativeTextures(season);
    }
    return coupleDerivCache[season];
  }

  function renderCouple() {
    const seasons = {
      spring: {
        kicker: 'SPRING PHOTO WALL · 春日花海照片墙',
        title: '🌸 粉白约定 · 樱花藤蔓相册',
        img: './couple-spring.png',
        note: '主图是一粉一白的春日花海贴贴合照，周围配着草莓野餐、牵手花海剪影、大理春信明信片和干花标本，用粉色和纸胶带与樱花藤蔓装点整面墙。'
      },
      summer: {
        kicker: 'SUMMER PHOTO WALL · 夏日海边照片墙',
        title: '🌊 白色系 · 麻绳贝壳相册',
        img: './couple-summer.png',
        note: '干净清爽的白色系海边合照居于 C 位，四周用原木小夹子和麻绳挂起海盐汽水西瓜、橘子海日落剪影、仲夏海风明信片与海岛渡轮票根。'
      },
      autumn: {
        kicker: 'AUTUMN PHOTO WALL · 秋日美拉德照片墙',
        title: '🍁 焦糖暖阳 · 枫叶胶片相册',
        img: './couple-autumn.png',
        note: '焦糖与深棕美拉德穿搭的公园长椅合照，搭配双杯热焦糖拿铁、金秋枫林背影、大兴安岭秋信与银杏红枫标本卡，贴满暖调牛皮纸胶带。'
      },
      winter: {
        kicker: 'WINTER PHOTO WALL · 霍格沃茨雪夜照片墙',
        title: '⚡ 魔法学院 · 星星灯串相册',
        img: './couple-winter.png',
        note: '霍格沃茨巫师袍与格兰芬多围巾雪夜合照，顶上垂落暖金色铜线星星灯串，四周是圣诞热可可、雪夜同行剪影、冰岛极光冬信与 9¾ 站台特快车票。'
      }
    };
    let previewSeason = activeSeason;
    const draw = () => {
      const item = seasons[previewSeason] || seasons.spring;
      const deriv = getCoupleDerivs(previewSeason);
      const cards = [deriv.topLeft, deriv.bottomLeft, deriv.topRight, deriv.bottomRight];
      kickerEl.textContent = item.kicker;
      titleEl.textContent = item.title;
      bodyEl.innerHTML = `
        <div style="border-radius:14px;overflow:hidden;border:1px solid rgba(120,96,74,0.18);box-shadow:0 8px 22px rgba(40,28,18,0.14);margin-bottom:10px;">
          <img src="${item.img}" alt="${item.title}" style="width:100%;display:block;aspect-ratio:4/3;object-fit:cover;" />
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:10px;">
          ${cards
            .map(
              (c) => `
            <div style="background:#fcfaf5;border-radius:8px;padding:3px;border:1px solid rgba(120,96,74,0.18);box-shadow:0 3px 8px rgba(40,28,18,0.08);">
              <img src="${c.dataUrl}" alt="${c.caption}" style="width:100%;display:block;border-radius:5px;aspect-ratio:3/3.5;object-fit:cover;" />
            </div>`
            )
            .join('')}
        </div>
        <p>${item.note}</p>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px;">
          ${Object.entries(seasons)
            .map(
              ([k]) => `
            <button type="button" data-couple-season="${k}" style="padding:5px 4px;border-radius:9px;border:1px solid ${
                k === previewSeason ? 'var(--accent)' : 'rgba(120,96,74,0.22)'
              };background:${
                k === previewSeason ? 'var(--accent)' : 'rgba(255,255,255,0.55)'
              };color:${k === previewSeason ? '#fff' : 'inherit'};font-size:12px;cursor:pointer;">
              ${k === 'spring' ? '🌸 春' : k === 'summer' ? '☀ 夏' : k === 'autumn' ? '🍁 秋' : '❄ 冬'}
            </button>`
            )
            .join('')}
        </div>
      `;
      bodyEl.querySelectorAll('[data-couple-season]').forEach((btn) => {
        btn.addEventListener('click', () => {
          previewSeason = btn.dataset.coupleSeason;
          draw();
        });
      });
    };
    draw();
  }

  function renderWallArt() {
    const arts = {
      spring: {
        kicker: 'SPRING LANDSCAPE · 春日心愿地',
        title: '🌸 春日大理 · 洱海与风花雪月',
        img: './art-spring-dali.jpg',
        desc: '白墙青瓦的小巷、随风轻晃的蓝白扎染布、盛开的三角梅与花枝，还有在清澈蓝天下飞舞的蝴蝶——春天就该去大理吹一场温柔的洱海风。'
      },
      summer: {
        kicker: 'SUMMER LANDSCAPE · 夏日心愿地',
        title: '☀ 夏日海边 · 橘子沙滩与蔚蓝浪花',
        img: './art-summer-sea.jpg',
        desc: '航拍视角里层层叠叠的果冻蓝海水与白色浪花，暖橘色沙滩上三三两两晒太阳与冲浪的人——把一整个清凉自由的夏天定格在墙上。'
      },
      autumn: {
        kicker: 'AUTUMN LANDSCAPE · 秋日心愿地',
        title: '🍁 秋季大兴安岭 · 金黄湿地与小舟',
        img: './art-autumn-daxinganling.jpg',
        desc: '一望无际的金色秋草与蜿蜒如丝带的深蓝河湾，一叶小舟静静泊在光影交错的河面上——辽阔、安静，带着大兴安岭最浓烈的秋意。'
      },
      winter: {
        kicker: 'WINTER LANDSCAPE · 冬日心愿地',
        title: '❄ 冬日冰岛 · 极光下的红顶教堂',
        img: './iceland.jpg',
        desc: '漫天飞雪与静谧蓝调夜色里，那座孤独却温暖的冰岛红顶小教堂亮着微光——是冬日里最浪漫的远方与心之所向。'
      }
    };
    let previewSeason = activeSeason;
    const draw = () => {
      const a = arts[previewSeason] || arts.spring;
      kickerEl.textContent = a.kicker;
      titleEl.textContent = a.title;
      bodyEl.innerHTML = `
        <div style="border-radius:14px;overflow:hidden;border:1px solid rgba(120,96,74,0.18);box-shadow:0 8px 20px rgba(35,24,14,0.14);">
          <img src="${a.img}" alt="${a.title}" style="width:100%;display:block;max-height:260px;object-fit:cover;" />
        </div>
        <p>${a.desc}</p>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
          ${Object.entries(arts)
            .map(
              ([k]) => `
            <button type="button" data-wallart-season="${k}" style="padding:5px 4px;border-radius:9px;border:1px solid ${
                k === previewSeason ? 'var(--accent)' : 'rgba(120,96,74,0.22)'
              };background:${
                k === previewSeason ? 'var(--accent)' : 'rgba(255,255,255,0.55)'
              };color:${k === previewSeason ? '#fff' : 'inherit'};font-size:12px;cursor:pointer;">
              ${k === 'spring' ? '🌸 大理' : k === 'summer' ? '☀ 海边' : k === 'autumn' ? '🍁 兴安岭' : '❄ 冰岛'}
            </button>`
            )
            .join('')}
        </div>
      `;
      bodyEl.querySelectorAll('[data-wallart-season]').forEach((btn) => {
        btn.addEventListener('click', () => {
          previewSeason = btn.dataset.wallartSeason;
          draw();
        });
      });
    };
    draw();
  }

  function renderBook(index) {
    const bk = ROOM_DATA.shelfBooks[index] || ROOM_DATA.shelfBooks[0];
    activeBookObj = bk;
    activeBookPageIdx = 0;
    openBookTitle.textContent = `《${bk.title}》`;
    openBookAuthor.textContent = `—— ${bk.author}`;
    openBookQuote.textContent = `“${bk.quotes[0]}”`;
    openBookPage.textContent = `第 1 / ${bk.quotes.length} 页`;
    bookModal.classList.remove('hidden');
    bookModal.setAttribute('aria-hidden', 'false');
    playPageFlipSound();
  }

  function renderGuestbook() {
    kickerEl.textContent = 'GUESTBOOK · 访客留言角';
    titleEl.textContent = '留下一张小便签';
    const notes = loadNotes();

    bodyEl.innerHTML = `
      <form id="gb-form" class="guestbook-form">
        <input id="gb-author" class="guestbook-input" type="text" maxlength="24" placeholder="你的名字或昵称（如：路过的朋友）" required />
        <textarea id="gb-msg" class="guestbook-textarea" maxlength="160" placeholder="想对秋芍药说点什么？推荐一首歌、一部电影，或者打个招呼吧 ✨" required></textarea>
        <button type="submit" class="action-btn">📌 贴到软木板上</button>
      </form>
      <div id="gb-list" class="notes-list"></div>
    `;

    const listEl = document.getElementById('gb-list');
    const renderList = (items) => {
      listEl.innerHTML = items
        .map(
          (n) => `
          <div class="sticky-note ${n.color || 'yellow'}">
            <div class="sticky-note-head">
              <strong>${escapeHtml(n.author)}</strong>
              <span>${escapeHtml(n.date)}</span>
            </div>
            <div class="sticky-note-msg">${escapeHtml(n.message)}</div>
          </div>
        `
        )
        .join('');
    };
    renderList(notes);

    document.getElementById('gb-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const author = document.getElementById('gb-author').value.trim();
      const message = document.getElementById('gb-msg').value.trim();
      if (!author || !message) return;

      const palette = ['yellow', 'pink', 'sage'];
      const now = new Date();
      const dateStr = `${now.getMonth() + 1}月${now.getDate()}日`;
      const updated = [
        {
          id: `note-${Date.now()}`,
          author,
          date: dateStr,
          color: palette[Math.floor(Math.random() * palette.length)],
          message
        },
        ...loadNotes()
      ];
      saveNotes(updated);
      renderList(updated);
      e.target.reset();
      showToast('📌 你的便签已经贴在秋芍药的房间里啦！');
    });
  }

  // =========================================================
  // CENTER STAGE 1: CAISHEN FORTUNE POUCH (Image 1 inspired)
  // =========================================================
  function openCaishenStage() {
    openStageModal('theme-caishen');
    const stickLabels = ['暴富', '脱单', '不加班', '上上签'];
    stageContent.innerHTML = `
      <div class="caishen-stage">
        <div class="stage-header">
          <div class="stage-kicker">GOOD FORTUNE · 财神灵签福袋</div>
          <h2 class="stage-title">🧧 摇一摇 · 抽一支今日上上签</h2>
        </div>
        <div class="pouch-wrap" id="caishen-pouch-wrap" title="点击福袋或签条抽签">
          <div class="fortune-sticks-row">
            ${stickLabels
              .map(
                (txt, i) => `<button type="button" class="fortune-stick" data-stick="${i}">${txt}</button>`
              )
              .join('')}
          </div>
          <svg class="lucky-pouch-svg" viewBox="0 0 280 190" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="140" cy="126" rx="116" ry="60" fill="url(#pouchRed)" stroke="#9e1919" stroke-width="4"/>
            <rect x="66" y="48" width="148" height="28" rx="14" fill="#d92924" stroke="#9e1919" stroke-width="3.5"/>
            <path d="M74 76 Q140 94 206 76" stroke="#f5c45e" stroke-width="11" stroke-linecap="round"/>
            <path d="M132 82 L112 122 M148 82 L168 122" stroke="#f5c45e" stroke-width="9" stroke-linecap="round"/>
            <circle cx="112" cy="126" r="10" fill="#c92222"/>
            <circle cx="168" cy="126" r="10" fill="#c92222"/>
            <path d="M52 146 Q74 126 98 140 Q120 124 140 144 Q162 126 184 140 Q208 126 228 146 Q216 172 140 176 Q64 172 52 146Z" fill="#f7c86b" opacity="0.9"/>
            <!-- Cute Smiling Caishen peeking on right -->
            <circle cx="216" cy="54" r="24" fill="#ffe0c2" stroke="#9e1919" stroke-width="3"/>
            <path d="M192 44 Q216 24 240 44 Z" fill="#d92626" stroke="#9e1919" stroke-width="2.5"/>
            <circle cx="216" cy="36" r="5" fill="#4cc490"/>
            <path d="M206 52 Q209 48 212 52 M220 52 Q223 48 226 52" stroke="#3d2418" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M210 62 Q216 68 222 62" stroke="#b52222" stroke-width="2.5" stroke-linecap="round"/>
            <circle cx="203" cy="58" r="3.5" fill="#ff9494"/>
            <circle cx="229" cy="58" r="3.5" fill="#ff9494"/>
            <defs>
              <radialGradient id="pouchRed" cx="50%" cy="35%" r="65%">
                <stop offset="0%" stop-color="#f23b30"/>
                <stop offset="100%" stop-color="#b51919"/>
              </radialGradient>
            </defs>
          </svg>
        </div>
        <button id="shake-caishen-btn" class="action-btn" style="background:linear-gradient(135deg,#d92b26,#a81a18);color:#fff6dc;margin-top:6px;">
          🎋 摇一摇福袋 · 抽取灵签
        </button>
        <div id="caishen-stage-result" style="width:100%;"></div>
      </div>
    `;

    const pouch = document.getElementById('caishen-pouch-wrap');
    const resultSlot = document.getElementById('caishen-stage-result');
    const sticks = Array.from(stageContent.querySelectorAll('.fortune-stick'));

    const drawFortune = (chosenIdx = null) => {
      pouch.classList.remove('shaking');
      sticks.forEach((s) => s.classList.remove('drawn'));
      void pouch.offsetWidth;
      pouch.classList.add('shaking');
      onSpecialAction('caishen');

      const idx = chosenIdx !== null ? chosenIdx : Math.floor(Math.random() * sticks.length);
      const stickKey = stickLabels[idx];
      const pool = ROOM_DATA.caishenFortunes.filter((f) => f.stick === stickKey);
      const list = pool.length > 0 ? pool : ROOM_DATA.caishenFortunes;
      const fortune = list[Math.floor(Math.random() * list.length)];
      setTimeout(() => {
        sticks[idx].classList.add('drawn');
        resultSlot.innerHTML = `
          <div class="caishen-result-card">
            <div style="font-size:12px;letter-spacing:0.12em;color:#f7d586;">✦ ${fortune.badge} · 【${stickLabels[idx]}】 ✦</div>
            <div style="font-family:'Noto Serif SC',serif;font-size:20px;font-weight:700;margin:6px 0;">${fortune.title}</div>
            <div style="font-size:13.5px;line-height:1.65;opacity:0.95;">${fortune.desc}</div>
          </div>
        `;
        showToast(`🧧 抽中【${stickLabels[idx]}】上上签！`);
      }, 320);
    };

    document.getElementById('shake-caishen-btn').addEventListener('click', () => drawFortune(null));
    sticks.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        drawFortune(Number(btn.dataset.stick));
      });
    });
  }

  // =========================================================
  // CENTER STAGE 2: 3x3 MYSTERY BLIND BOX MACHINE (Image 2 inspired)
  // =========================================================
  function openBlindboxStage() {
    openStageModal('theme-blindbox');
    const makeBoxSvg = (idx) => `
      <svg class="mystery-box-svg" viewBox="0 0 120 126" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="14,24 44,10 106,10 78,24" fill="#ffe699" stroke="#2f2418" stroke-width="2.6" stroke-linejoin="round"/>
        <rect x="14" y="24" width="64" height="90" fill="#fff099" stroke="#2f2418" stroke-width="2.6" stroke-linejoin="round"/>
        <polygon points="78,24 106,10 106,98 78,114" fill="#ffca66" stroke="#2f2418" stroke-width="2.6" stroke-linejoin="round"/>
        <text x="46" y="42" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">LUCKY BOX</text>
        <!-- Cute white cat silhouette -->
        <circle cx="46" cy="72" r="18" fill="#ffffff"/>
        <polygon points="31,62 34,47 43,56" fill="#ffffff"/>
        <polygon points="61,62 58,47 49,56" fill="#ffffff"/>
        <circle cx="40" cy="72" r="2.2" fill="#f0c25d"/>
        <circle cx="52" cy="72" r="2.2" fill="#f0c25d"/>
        <text x="92" y="68" text-anchor="middle" font-size="22" font-weight="800" fill="#ffffff">?</text>
        <text x="46" y="106" text-anchor="middle" font-size="9" fill="#594326">No.0${idx + 1}</text>
      </svg>
    `;

    stageContent.innerHTML = `
      <div class="stage-header">
        <div class="stage-kicker">BLIND BOX COLLECTION · 九宫格盲盒机</div>
        <h2 class="stage-title">🎁 选一个有缘的小盒子拆开吧！</h2>
      </div>
      <div class="blindbox-grid">
        ${Array.from({ length: 9 })
          .map((_, i) => `<button type="button" class="mystery-box-btn" data-box="${i}">${makeBoxSvg(i)}</button>`)
          .join('')}
      </div>
      <div id="blindbox-stage-result"></div>
    `;

    const resultSlot = document.getElementById('blindbox-stage-result');
    // Shuffle a full 9-box set so every single box in the 3x3 grid is 100% unique (端盒不重样)!
    const deck = [...ROOM_DATA.blindBoxes];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    stageContent.querySelectorAll('.mystery-box-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('opened')) return;
        btn.classList.add('shaking');
        onSpecialAction('blindbox');
        const boxIdx = Number(btn.dataset.box);
        setTimeout(() => {
          btn.classList.remove('shaking');
          btn.classList.add('opened');
          const pick = deck[boxIdx % deck.length];
          resultSlot.innerHTML = `
            <div class="blindbox-reveal">
              <div style="font-size:11.5px;color:#b87a24;letter-spacing:0.1em;">✦ ${pick.series} ✦</div>
              <div style="font-size:32px;margin:6px 0 2px;">${pick.emoji}</div>
              <div style="font-family:'Noto Serif SC',serif;font-size:19px;font-weight:700;color:#3d2c1c;margin-bottom:6px;">${pick.name}</div>
              <div style="font-size:13px;line-height:1.65;color:#634e38;">${pick.note}</div>
            </div>
          `;
          showToast(`🎁 哇！拆出了「${pick.name}」！`);
        }, 420);
      });
    });
  }

  // =========================================================
  // CENTER STAGE 3: RETRO PINK CAMERA & SLIDING POLAROID (Image 3 inspired)
  // =========================================================
  function openCameraStage() {
    openStageModal('theme-camera');
    let latestDataUrl = '';

    stageContent.innerHTML = `
      <div class="camera-stage">
        <div class="stage-header">
          <div class="stage-kicker" style="color:rgba(255,255,255,0.85);">INSTANT POLAROID · 咔嚓定格四季小屋</div>
          <h2 class="stage-title" style="color:#fff;">📸 复古拍立得相机</h2>
        </div>

        <div class="retro-camera-wrap" id="retro-camera-wrap" title="点击相机按快门">
          <svg viewBox="0 0 260 164" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Cute warm cream-gold floating hearts -->
            <path d="M168 20 C168 14 159 14 159 20 C159 26 168 32 168 32 C168 32 177 26 177 20 C177 14 168 14 168 20Z" fill="#f3dfc1" stroke="#4a3b30" stroke-width="2.5"/>
            <path d="M192 14 C192 7 181 7 181 14 C181 21 192 28 192 28 C192 28 203 21 203 14 C203 7 192 7 192 14Z" fill="#e8cba0" stroke="#4a3b30" stroke-width="2.5"/>
            <!-- Shutter button & top dials -->
            <rect x="200" y="34" width="24" height="10" rx="3" fill="#d9c2a3" stroke="#4a3b30" stroke-width="3"/>
            <rect x="44" y="36" width="32" height="8" rx="2" fill="#e6dccb" stroke="#4a3b30" stroke-width="3"/>
            <!-- Creamy off-white retro camera body -->
            <rect x="20" y="44" width="220" height="114" rx="14" fill="#faf6ee" stroke="#4a3b30" stroke-width="4"/>
            <rect x="20" y="76" width="220" height="58" fill="#ede4d3" stroke="#4a3b30" stroke-width="3.5"/>
            <!-- Viewfinder & flash window -->
            <rect x="42" y="54" width="26" height="14" rx="3" fill="#c9baa5" stroke="#4a3b30" stroke-width="2.5"/>
            <rect x="192" y="54" width="28" height="14" rx="3" fill="#d9cbb8" stroke="#4a3b30" stroke-width="2.5"/>
            <!-- Big retro lens -->
            <circle cx="122" cy="105" r="42" fill="#faf6ee" stroke="#4a3b30" stroke-width="4"/>
            <circle cx="122" cy="105" r="32" fill="#b8a894" stroke="#4a3b30" stroke-width="3"/>
            <circle cx="122" cy="105" r="21" fill="#4f433a"/>
            <circle cx="114" cy="96" r="7" fill="#ffffff" opacity="0.85"/>
            <circle cx="131" cy="113" r="3.5" fill="#ffffff" opacity="0.65"/>
            <!-- Indicator LEDs -->
            <circle cx="182" cy="94" r="6" fill="#faf6ee" stroke="#4a3b30" stroke-width="2.5"/>
            <circle cx="182" cy="112" r="4" fill="#4a3b30"/>
          </svg>
        </div>

        <div class="polaroid-slot-window" id="polaroid-slot-window"></div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:320px;margin-top:8px;">
          <button id="stage-snap-btn" class="action-btn" style="background:#faf6ee;color:#4a3b30;">📷 咔嚓再拍一张</button>
          <button id="stage-save-btn" class="action-btn" style="background:#e6d5bc;color:#4a3b30;">💾 保存当前小屋</button>
        </div>
      </div>
    `;

    const camWrap = document.getElementById('retro-camera-wrap');
    const slotWin = document.getElementById('polaroid-slot-window');

    const takePhoto = () => {
      camWrap.classList.remove('flashing');
      void camWrap.offsetWidth;
      camWrap.classList.add('flashing');
      playShutterClick();
      onSpecialAction('camera');

      if (typeof onCapturePhoto === 'function') {
        latestDataUrl = onCapturePhoto();
        slotWin.innerHTML = `
          <div class="polaroid-ejected">
            <img src="${latestDataUrl}" alt="四季小屋拍立得" style="width:100%;display:block;" />
          </div>
        `;
      }
      showToast('📷 咔嚓！当前四季小屋拍立得已吐出');
    };

    camWrap.addEventListener('click', takePhoto);
    document.getElementById('stage-snap-btn').addEventListener('click', takePhoto);
    document.getElementById('stage-save-btn').addEventListener('click', () => {
      if (!latestDataUrl && typeof onCapturePhoto === 'function') {
        latestDataUrl = onCapturePhoto();
      }
      if (!latestDataUrl) return;
      const a = document.createElement('a');
      a.href = latestDataUrl;
      a.download = `qiushaoyao-room-${activeSeason}.png`;
      a.click();
      showToast('💾 拍立得明信片已保存到电脑！');
    });

    // Auto-snap once as the camera opens!
    setTimeout(takePhoto, 120);
  }

  // =========================================================
  // CENTER STAGE 4: STARRY DRIFT BOTTLE GUESTBOOK (Images 4 & 5 inspired)
  // =========================================================
  function openGuestbookBottleStage() {
    openStageModal('theme-bottle');
    let viewMode = 'home'; // 'home' | 'read' | 'write' | 'released'
    let cachedNotes = loadLocalNotes();

    const playBottleMagicChime = () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.12);
          g.gain.setValueAtTime(0.0001, now + i * 0.12);
          g.gain.exponentialRampToValueAtTime(0.06, now + i * 0.12 + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 1.1);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + i * 0.12);
          osc.stop(now + i * 0.12 + 1.15);
        });
      } catch {
        // ignore audio context block
      }
    };

    const renderBottleView = (releasing = false) => {
      const notes = cachedNotes;
      stageContent.innerHTML = `
        <div class="bottle-stage">
          <div class="stage-header">
            <div class="stage-kicker" style="color:rgba(216,230,255,0.78);">STARRY DRIFT BOTTLE · 星空漂流瓶</div>
            <h2 class="stage-title" style="color:#f5f8ff;">
              ${
                viewMode === 'read'
                  ? '📜 瓶里的漂流纸条'
                  : viewMode === 'write'
                  ? '✍️ 写一张纸条放入瓶中'
                  : viewMode === 'released'
                  ? '✨ 你的心意已化作星光旋律'
                  : '🫙 收集温柔与回响的漂流瓶'
              }
            </h2>
          </div>

          <div class="bottle-scene ${releasing ? 'releasing' : ''}" id="bottle-scene">
            <!-- Magical Musical Staff & Starlight Swirl (Image 5 animation!) -->
            <svg class="bottle-magic-swirl" viewBox="0 0 260 230" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M24 166 C66 106, 174 176, 198 112 C214 68, 168 34, 126 52 C88 68, 96 112, 134 128" stroke="#f7d77e" stroke-width="2.4" opacity="0.85"/>
              <path d="M20 174 C68 114, 178 184, 206 116 C222 72, 172 26, 124 44" stroke="#ffe9a8" stroke-width="1.4" opacity="0.65"/>
              <path d="M30 158 C70 98, 170 166, 190 108 C206 64, 162 42, 130 58" stroke="#f5c65c" stroke-width="1.4" opacity="0.55"/>
              <path d="M214 58 L218 68 L228 72 L218 76 L214 86 L210 76 L200 72 L210 68 Z" fill="#fff5d1"/>
              <path d="M52 74 L55 82 L63 85 L55 88 L52 96 L49 88 L41 85 L49 82 Z" fill="#ffe7a3"/>
              <path d="M224 148 L227 154 L233 157 L227 160 L224 166 L221 160 L215 157 L221 154 Z" fill="#ffffff"/>
            </svg>
            <span class="magic-note" style="left:36%;top:52%;--tx:-58px;--ty:-54px;">♪</span>
            <span class="magic-note" style="left:54%;top:42%;--tx:54px;--ty:-68px;animation-delay:0.15s;">♫</span>
            <span class="magic-note" style="left:46%;top:56%;--tx:68px;--ty:-24px;animation-delay:0.28s;">♪</span>
            <span class="magic-note" style="left:42%;top:48%;--tx:-48px;--ty:28px;animation-delay:0.35s;">✦</span>
            <span class="magic-note" style="left:58%;top:50%;--tx:22px;--ty:-82px;animation-delay:0.22s;">♫</span>

            <!-- Starry Glass Drift Bottle (Image 4 inspired) -->
            <svg class="bottle-svg" viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Cork stopper -->
              <path d="M84 30 L108 22 L114 42 L90 50 Z" fill="#c9a87c" stroke="#eef4ff" stroke-width="1.8" opacity="${releasing ? '0.25' : '0.95'}"/>
              <!-- Bottle neck & glass body -->
              <path d="M92 48 L112 42 L118 66 C132 76 146 98 156 130 L166 164 C170 178 160 192 142 198 C124 204 108 198 102 184 L86 138 C78 112 84 86 96 72 Z" fill="rgba(210,230,255,0.14)" stroke="#dceaff" stroke-width="2.4"/>
              <!-- Ribbon bow on neck -->
              <path d="M92 66 Q106 60 118 64 M94 68 L74 96 M98 69 L86 100" stroke="#e4eefc" stroke-width="2" stroke-linecap="round"/>
              <!-- Scrolled parchment note inside bottle -->
              <g transform="rotate(32 130 160)">
                <rect x="108" y="146" width="44" height="16" rx="6" fill="#f2e2be" stroke="#c9ae7a" stroke-width="1.6"/>
                <line x1="128" y1="146" x2="128" y2="162" stroke="#a67c46" stroke-width="2"/>
              </g>
              <!-- Tiny stars glowing inside bottle -->
              <circle cx="110" cy="112" r="2.2" fill="#fff5cf"/>
              <circle cx="132" cy="126" r="2.8" fill="#ffe699"/>
              <circle cx="118" cy="142" r="2" fill="#ffffff"/>
              <path d="M138 102 L140 107 L145 109 L140 111 L138 116 L136 111 L131 109 L136 107 Z" fill="#fff3c4"/>
              <!-- Glass specular highlight -->
              <path d="M98 92 C92 114 96 138 108 172" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>
            </svg>
          </div>

          ${
            viewMode === 'home' || viewMode === 'released'
              ? `
            <p style="font-size:13px;opacity:0.86;text-align:center;margin:0 0 12px;line-height:1.6;">
              ${
                viewMode === 'released'
                  ? '纸条已经悄悄放进星空漂流瓶，愿这份温柔沿着星光与音符漂向远方 ✨'
                  : `瓶子里已经收集了 ${notes.length} 张来自朋友们的纸条，想捞起来看看，还是写下你的留言？`
              }
            </p>
            <div class="bottle-actions">
              <button type="button" id="bottle-read-btn" class="bottle-btn">📜 查看漂流纸条 (${notes.length})</button>
              <button type="button" id="bottle-write-btn" class="bottle-btn primary">✍️ 写一张放入瓶中</button>
            </div>
          `
              : ''
          }

          ${
            viewMode === 'read'
              ? `
            <div class="parchment-list">
              ${notes
                .map(
                  (n) => `
                <div class="parchment-slip">
                  <div style="display:flex;justify-content:space-between;font-size:12px;color:#856c52;margin-bottom:5px;">
                    <strong>✦ ${escapeHtml(n.author)}</strong>
                    <span>${escapeHtml(n.date)}</span>
                  </div>
                  <div style="font-size:13.5px;line-height:1.65;">${escapeHtml(n.message)}</div>
                </div>
              `
                )
                .join('')}
            </div>
            <div class="bottle-actions" style="margin-top:12px;">
              <button type="button" id="bottle-back-btn" class="bottle-btn">← 返回漂流瓶</button>
              <button type="button" id="bottle-write-btn" class="bottle-btn primary">✍️ 我也写一张</button>
            </div>
          `
              : ''
          }

          ${
            viewMode === 'write'
              ? `
            <form id="bottle-form" class="parchment-slip" style="display:flex;flex-direction:column;gap:9px;">
              <input id="bottle-author" class="guestbook-input" type="text" maxlength="24" placeholder="署名（如：路过的旅人）" required style="background:#fffdf7;color:#3a2d22;border-color:#d4ba8a;" />
              <textarea id="bottle-msg" class="guestbook-textarea" maxlength="160" placeholder="写下想对秋芍药说的话，塞进漂流瓶里吧 ✨" required style="background:#fffdf7;color:#3a2d22;border-color:#d4ba8a;"></textarea>
              <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:8px;">
                <button type="button" id="bottle-back-btn" class="bottle-btn" style="background:rgba(90,68,46,0.12);color:#4a3929;border-color:rgba(90,68,46,0.22);">返回</button>
                <button type="submit" class="bottle-btn primary">✨ 卷好放入漂流瓶</button>
              </div>
            </form>
          `
              : ''
          }
        </div>
      `;

      const readBtn = document.getElementById('bottle-read-btn');
      if (readBtn) {
        readBtn.addEventListener('click', () => {
          viewMode = 'read';
          renderBottleView(false);
        });
      }
      const writeBtn = document.getElementById('bottle-write-btn');
      if (writeBtn) {
        writeBtn.addEventListener('click', () => {
          viewMode = 'write';
          renderBottleView(false);
        });
      }
      const backBtn = document.getElementById('bottle-back-btn');
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          viewMode = 'home';
          renderBottleView(false);
        });
      }
      const form = document.getElementById('bottle-form');
      if (form) {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const author = document.getElementById('bottle-author').value.trim();
          const message = document.getElementById('bottle-msg').value.trim();
          if (!author || !message) return;

          const now = new Date();
          const dateStr = `${now.getMonth() + 1}月${now.getDate()}日`;
          viewMode = 'released';
          playBottleMagicChime();
          const result = await postGuestbookNote({ author, message, date: dateStr });
          cachedNotes = result.notes;
          renderBottleView(true);
          showToast(
            result.synced
              ? '✨ 纸条已同步到云端星海，所有朋友都能捞到啦！'
              : '✨ 纸条已放入漂流瓶，星光与音符正在飞舞！'
          );
        });
      }
    };

    renderBottleView(false);
    if (isCloudGuestbookEnabled()) {
      fetchGuestbookNotes().then((cloudNotes) => {
        cachedNotes = cloudNotes;
        if (!stageModal.classList.contains('hidden') && (viewMode === 'home' || viewMode === 'read')) {
          renderBottleView(false);
        }
      });
    }
  }

  // =========================================================
  // CENTER STAGE 5: ENCHANTED MAGIC MIRROR (Visitor Compliments!)
  // =========================================================
  function openMagicMirrorStage() {
    openStageModal('theme-mirror');
    const visitorCompliments = [
      '魔镜魔镜说：今天推开这扇门来到小屋的你，眼睛里有藏不住的温柔与光芒 ✨',
      '不管你最近有没有悄悄觉得累，你其实一直都做得比自己以为的还要棒，辛苦啦！',
      '魔镜认证：你身上有一种很迷人的磁场，让人一靠近就会感到安心、轻松和开心 🌿',
      '不用总是急着赶路，允许自己偶尔慢下来发发呆——松弛下来的你一样闪闪发光！',
      '今天的好运已经悄悄排好队啦，愿你走过春夏秋冬，总有清风、鲜花和懂你的人相伴 🌸',
      '你认真生活、偶尔也会小拧巴却依然相信美好的样子，本身就是最值得被夸奖的风景 💛',
      '谢谢你愿意在秋芍药的四季小屋里停下脚步，愿屏幕前的你今天也被世界温柔拥抱 ✨'
    ];
    let idx = Math.floor(Math.random() * visitorCompliments.length);

    stageContent.innerHTML = `
      <div class="mirror-stage">
        <div class="stage-header">
          <div class="stage-kicker" style="color:rgba(247,223,153,0.85);">MAGIC MIRROR · 送给每一位来访的你</div>
          <h2 class="stage-title" style="color:#fff6e2;">🪞 今日夸夸魔镜</h2>
        </div>

        <div class="magic-mirror-frame" id="magic-mirror-frame" title="点击镜面接收下一句夸夸">
          <div class="magic-mirror-crown">✦</div>
          <div class="magic-mirror-glass" id="magic-mirror-glass">
            <div class="mirror-sparkle-badge">✦ 致来到小屋的你 ✦</div>
            <div class="mirror-compliment-text" id="mirror-compliment-text"></div>
            <div style="margin-top:16px;font-size:11.5px;color:#5d4a7d;opacity:0.85;">✨ 点击镜面可换一句夸夸</div>
          </div>
        </div>

        <button id="mirror-next-btn" class="action-btn" style="max-width:280px;background:linear-gradient(135deg,#f2d17c,#c9943a);color:#2b1d0c;">
          ✨ 再听一句魔镜夸夸
        </button>
      </div>
    `;

    const glassEl = document.getElementById('magic-mirror-glass');
    const textEl = document.getElementById('mirror-compliment-text');

    const playMirrorSparkle = () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        [659.25, 880, 1174.66, 1318.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.08);
          g.gain.setValueAtTime(0.0001, now + i * 0.08);
          g.gain.exponentialRampToValueAtTime(0.045, now + i * 0.08 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.7);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.75);
        });
      } catch {
        // ignore audio context block
      }
    };

    const showNextCompliment = (withSound = true) => {
      textEl.textContent = `“${visitorCompliments[idx % visitorCompliments.length]}”`;
      idx += 1;
      glassEl.classList.remove('gleaming');
      void glassEl.offsetWidth;
      glassEl.classList.add('gleaming');
      onSpecialAction('mirror');
      if (withSound) playMirrorSparkle();
    };

    document.getElementById('magic-mirror-frame').addEventListener('click', () => showNextCompliment(true));
    document.getElementById('mirror-next-btn').addEventListener('click', () => showNextCompliment(true));
    showNextCompliment(true);
  }

  function escapeHtml(str) {
    return str
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  // Bind HUD buttons
  closeBtn.addEventListener('click', () => {
    closePanel();
    onResetCamera();
  });

  document.getElementById('avatar-btn').addEventListener('click', () => {
    onFocusTarget('peony');
    openPanel('peony');
  });

  document.getElementById('guestbook-btn').addEventListener('click', () => {
    onFocusTarget('guestbook');
    openPanel('guestbook');
  });

  document.getElementById('reset-btn').addEventListener('click', () => {
    closePanel();
    onResetCamera();
    showToast('已回到房间全景视角');
  });

  musicBtn.addEventListener('click', () => {
    const playing = musicPlayer.toggle();
    musicBtn.classList.toggle('active', playing);
    onSpecialAction('music', playing);
    const seasonNames = { spring: '春日', summer: '夏日', autumn: '秋日', winter: '冬日' };
    showToast(playing ? `♪ 正在播放${seasonNames[activeSeason] || ''}专属 BGM` : '音乐已暂停');
  });

  dockChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const target = chip.dataset.target;
      onFocusTarget(target);
      openPanel(target);
      if (target === 'puppy') onSpecialAction('puppy');
    });
  });

  return {
    openPanel,
    closePanel,
    showToast,
    setSeason: (season) => {
      activeSeason = season;
      musicPlayer.setAtmosphere(activeSeason, activeNight);
      if (currentId === 'peony') renderPeony();
      if (currentId === 'wardrobe') renderWardrobe();
      if (currentId === 'latte') renderLatte();
      if (currentId === 'puppy') renderPuppy();
      if (currentId === 'couple') renderCouple();
      if (currentId === 'wallart') renderWallArt();
    },
    setTheme: (isNight) => {
      activeNight = isNight;
      musicPlayer.setAtmosphere(activeSeason, activeNight);
    },
    isMusicPlaying: () => musicPlayer.isPlaying,
    getCurrentId: () => currentId
  };
}
