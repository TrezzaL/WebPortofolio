/**
 * Birthday Scrapbook Interactive Controller
 * 6-Chapter Tactile Journey:
 * - Slow cinematic 3D wax envelope choreography
 * - Silky MP4/MP3 audio fade-in + synced Vintage Cassette reels & Mini Vinyl
 * - 3D scrapbook page-turn transitions + aesthetic scroll-reveal observer
 * - Interactive Polaroid deck + 3D flip notes
 * - Interactive Birthday Cake candle-blowing ritual + Wish Saver -> WA sync
 * - Folded Trifold Linen Letter
 * - Slow, organic rAF Petal-Catching Bouquet-Weaving Mini-Game -> Blooming Bouquet
 */

interface FallingPetal {
  el: HTMLButtonElement;
  baseX: number;
  x: number;
  y: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  spinOffset: number;
  age: number;
  state: 'falling' | 'flying' | 'done';
  // Bezier flight properties when caught
  flyStartX: number;
  flyStartY: number;
  flyCtrlX: number;
  flyCtrlY: number;
  flyTargetX: number;
  flyTargetY: number;
  flyElapsed: number;
  flyDuration: number;
}

function buildOrganicPetalSvg(variantIndex: number, uid: number): string {
  const gid = `pg-${uid}`;
  switch (variantIndex % 5) {
    case 0:
      return `<svg viewBox="0 0 40 40" fill="none"><defs><radialGradient id="${gid}" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFF2F0"/><stop offset="55%" stop-color="#F1B2B6"/><stop offset="100%" stop-color="#CE757E"/></radialGradient></defs><path d="M20 4 C31 8, 35 21, 28 31 C22 37, 13 36, 9 28 C5 19, 10 8, 20 4 Z" fill="url(#${gid})"/></svg>`;
    case 1:
      return `<svg viewBox="0 0 40 40" fill="none"><defs><radialGradient id="${gid}" cx="40%" cy="32%" r="68%"><stop offset="0%" stop-color="#FFF8EC"/><stop offset="58%" stop-color="#F4C7A6"/><stop offset="100%" stop-color="#D99071"/></radialGradient></defs><path d="M21 5 C33 10, 36 24, 26 33 C18 38, 9 33, 7 23 C6 13, 12 6, 21 5 Z" fill="url(#${gid})"/></svg>`;
    case 2:
      return `<svg viewBox="0 0 40 40" fill="none"><defs><radialGradient id="${gid}" cx="42%" cy="35%" r="68%"><stop offset="0%" stop-color="#FFFDF9"/><stop offset="65%" stop-color="#F7E8D6"/><stop offset="100%" stop-color="#E2C3A6"/></radialGradient></defs><path d="M20 3 C29 9, 32 23, 25 33 C20 38, 13 35, 11 26 C8 16, 12 7, 20 3 Z" fill="url(#${gid})"/></svg>`;
    case 3:
      return `<svg viewBox="0 0 40 40" fill="none"><defs><radialGradient id="${gid}" cx="38%" cy="32%" r="70%"><stop offset="0%" stop-color="#F7C7CA"/><stop offset="58%" stop-color="#DC868E"/><stop offset="100%" stop-color="#B0545E"/></radialGradient></defs><path d="M18 5 C30 7, 36 19, 30 30 C24 37, 12 36, 8 27 C5 18, 9 7, 18 5 Z" fill="url(#${gid})"/></svg>`;
    default:
      return `<svg viewBox="0 0 40 40" fill="none"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#B5C7AC"/><stop offset="100%" stop-color="#758B6F"/></linearGradient></defs><path d="M22 5 C31 12, 32 25, 21 35 C12 28, 9 16, 22 5 Z" fill="url(#${gid})"/><path d="M21 8 Q19 21 21 33" stroke="#FFFDF8" stroke-width="1.1" stroke-opacity="0.55"/></svg>`;
  }
}

function initBirthdayScrapbook() {
  const gateStage = document.getElementById('bd-gate-stage');
  const envelopeScene = document.getElementById('bd-envelope-scene');
  const waxSealBtn = document.getElementById('bd-wax-seal-btn');
  const bookShell = document.getElementById('bd-book-shell');
  const pageTurnLeaf = document.getElementById('bd-page-turn-leaf');
  const vinylDock = document.getElementById('bd-vinyl-dock');
  const cassetteShell = document.getElementById('bd-cassette-shell');
  const mediaPlayer = document.getElementById('bd-media-player') as HTMLVideoElement | null;
  const musicToggleBtn = document.getElementById('bd-music-toggle');
  const restartSongBtn = document.getElementById('bd-restart-song-btn');
  const petalLayer = document.getElementById('bd-petal-layer');

  let isEnvelopeOpened = false;
  let currentChapter = 0;
  let maxUnlockedChapter = 0;
  let isTurningPage = false;
  let fadeRafId = 0;
  let toastTimerId = 0;
  const openTimers: number[] = [];

  type PkgKey = 'sweet' | 'complete' | 'custom';
  const rawInitPkg = document.documentElement.getAttribute('data-bday-pkg');
  let activePkg: PkgKey =
    rawInitPkg === 'sweet' || rawInitPkg === 'complete' || rawInitPkg === 'custom'
      ? rawInitPkg
      : 'complete';

  const pkgToastEl = document.getElementById('bd-pkg-toast');
  const showPkgToast = (msg: string) => {
    if (!pkgToastEl) return;
    window.clearTimeout(toastTimerId);
    pkgToastEl.textContent = msg;
    pkgToastEl.classList.add('is-shown');
    toastTimerId = window.setTimeout(() => {
      pkgToastEl.classList.remove('is-shown');
    }, 3200);
  };

  const clearOpenTimers = () => {
    while (openTimers.length > 0) {
      const id = openTimers.pop();
      if (id !== undefined) window.clearTimeout(id);
    }
  };

  // ---------------------------------------------------------------------------
  // 1. THEME PRESET SWITCHER (Demo Mode)
  // ---------------------------------------------------------------------------
  const themeButtons = document.querySelectorAll<HTMLButtonElement>('[data-theme-switch]');
  const syncThemeButtons = (activeTheme: string) => {
    themeButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.themeSwitch === activeTheme);
    });
  };

  const currentTheme = document.documentElement.getAttribute('data-bday-theme') || 'warm-vintage';
  syncThemeButtons(currentTheme);

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.themeSwitch;
      if (!next) return;
      if (activePkg === 'sweet' && next !== 'warm-vintage') {
        showPkgToast('Pilihan 3 tema warna tersedia di Paket Complete & Custom — coba klik Complete 79k!');
        return;
      }
      document.documentElement.setAttribute('data-bday-theme', next);
      syncThemeButtons(next);
      try {
        localStorage.setItem('bd-theme', next);
      } catch {}
    });
  });

  // ---------------------------------------------------------------------------
  // 2. AESTHETIC SCROLL-REVEAL OBSERVER
  // ---------------------------------------------------------------------------
  let revealObserver: IntersectionObserver | null = null;

  const setupRevealObserver = (chapterEl: HTMLElement | null) => {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }
    if (!chapterEl) return;

    const revealTargets = Array.from(chapterEl.querySelectorAll<HTMLElement>('[data-reveal]'));
    revealTargets.forEach((el) => el.classList.remove('is-inview'));

    if (!('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => el.classList.add('is-inview'));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            revealObserver?.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px',
      },
    );

    requestAnimationFrame(() => {
      revealTargets.forEach((el) => revealObserver?.observe(el));
    });
  };

  // ---------------------------------------------------------------------------
  // 3. AUDIO ENGINE (Silky Fade-In + Synced Vinyl & Cassette Reels)
  // ---------------------------------------------------------------------------
  const updateMusicUI = (playing: boolean) => {
    vinylDock?.classList.toggle('is-playing', playing);
    cassetteShell?.classList.toggle('is-playing', playing);
    if (!musicToggleBtn) return;
    const playIcon = musicToggleBtn.querySelector('[data-icon-play]');
    const pauseIcon = musicToggleBtn.querySelector('[data-icon-pause]');
    playIcon?.classList.toggle('hidden', playing);
    pauseIcon?.classList.toggle('hidden', !playing);
  };

  const fadeAudioTo = (targetVolume: number, durationMs = 2200) => {
    if (!mediaPlayer) return;
    cancelAnimationFrame(fadeRafId);
    const startVol = mediaPlayer.volume;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      mediaPlayer.volume = Math.max(0, Math.min(1, startVol + (targetVolume - startVol) * eased));
      if (progress < 1) {
        fadeRafId = requestAnimationFrame(step);
      }
    };
    fadeRafId = requestAnimationFrame(step);
  };

  const startMusicWithFade = async (forceFromStart = false) => {
    if (!mediaPlayer) return;
    const startAt = Number(mediaPlayer.dataset.startAt || 0);
    const defaultVolume = Number(mediaPlayer.dataset.defaultVolume || 0.78);
    try {
      if (forceFromStart || (startAt > 0 && mediaPlayer.currentTime < startAt)) {
        mediaPlayer.currentTime = startAt;
      }
      mediaPlayer.volume = 0.02;
      await mediaPlayer.play();
      updateMusicUI(true);
      fadeAudioTo(defaultVolume, 2200);
    } catch {
      updateMusicUI(false);
    }
  };

  musicToggleBtn?.addEventListener('click', async () => {
    if (!mediaPlayer) return;
    if (mediaPlayer.paused) {
      const defaultVolume = Number(mediaPlayer.dataset.defaultVolume || 0.78);
      try {
        mediaPlayer.volume = Math.max(mediaPlayer.volume, 0.08);
        await mediaPlayer.play();
        updateMusicUI(true);
        fadeAudioTo(defaultVolume, 700);
      } catch {
        updateMusicUI(false);
      }
    } else {
      mediaPlayer.pause();
      updateMusicUI(false);
    }
  });

  restartSongBtn?.addEventListener('click', () => {
    startMusicWithFade(true);
  });

  mediaPlayer?.addEventListener('play', () => updateMusicUI(true));
  mediaPlayer?.addEventListener('pause', () => updateMusicUI(false));

  // ---------------------------------------------------------------------------
  // 4. PETAL-CATCHING BOUQUET-WEAVING MINI-GAME (SLOW, ORGANIC rAF PHYSICS)
  // ---------------------------------------------------------------------------
  const surpriseStage = document.getElementById('bd-surprise-stage');
  const petalArena = document.getElementById('bd-petal-arena');
  const petalGameLayer = document.getElementById('bd-petal-layer-game');
  const arenaCatcher = document.getElementById('bd-arena-catcher');
  const petalCountLabel = document.getElementById('bd-petal-count-label');
  const petalProgressBar = document.getElementById('bd-petal-progress-bar');
  const skipPetalGameBtn = document.getElementById('bd-skip-petal-game');
  const miniBlooms = Array.from(document.querySelectorAll<SVGElement>('[data-mini-bloom]'));

  const petalTargetCount = Number(petalArena?.dataset.targetCount || 8);
  let petalWhispers: string[] = ['hangat', 'tenang', 'bahagia', 'untukmu'];
  try {
    const parsed = JSON.parse(petalArena?.dataset.whispers || '[]');
    if (Array.isArray(parsed) && parsed.length > 0) petalWhispers = parsed;
  } catch {}

  let activePetals: FallingPetal[] = [];
  let caughtCount = 0;
  let isGameRunning = false;
  let isGameFinished = false;
  let gameRafId = 0;
  let lastFrameTime = 0;
  let spawnCooldown = 0;
  let petalShapeCursor = 0;
  let completeTimerId = 0;

  const spawnCelebrationPetals = () => {
    if (!petalLayer) return;
    petalLayer.innerHTML = '';
    const colors = ['#F4C3C6', '#E89FA3', '#FADBC7', '#FFF5E8', '#DCE6D5', '#D9868E'];

    for (let i = 0; i < 26; i++) {
      const petal = document.createElement('span');
      petal.className = 'bd-falling-petal';
      const left = Math.random() * 100;
      const size = 10 + Math.random() * 9;
      const dur = 6.2 + Math.random() * 4.4;
      const delay = Math.random() * 2.1;
      const drift = (Math.random() - 0.5) * 150;
      const spin = (Math.random() > 0.5 ? 1 : -1) * (150 + Math.random() * 220);
      const color = colors[i % colors.length];

      petal.style.left = `${left}%`;
      petal.style.width = `${size}px`;
      petal.style.height = `${size * 1.25}px`;
      petal.style.background = `radial-gradient(circle at 35% 30%, #fffaf6, ${color})`;
      petal.style.setProperty('--fall-dur', `${dur.toFixed(2)}s`);
      petal.style.setProperty('--fall-delay', `${delay.toFixed(2)}s`);
      petal.style.setProperty('--drift-x', `${drift.toFixed(0)}px`);
      petal.style.setProperty('--spin', `${spin.toFixed(0)}deg`);
      petalLayer.appendChild(petal);
    }

    window.setTimeout(() => {
      if (petalLayer) petalLayer.innerHTML = '';
    }, 12500);
  };

  const revealFullBouquet = () => {
    if (!surpriseStage) return;
    stopPetalGame();
    surpriseStage.classList.add('is-bloomed');
    spawnCelebrationPetals();
  };

  const updatePetalProgressUI = () => {
    const clamped = Math.min(caughtCount, petalTargetCount);
    if (petalCountLabel) {
      petalCountLabel.textContent = `${clamped} / ${petalTargetCount} kelopak`;
    }
    if (petalProgressBar) {
      petalProgressBar.style.width = `${(clamped / petalTargetCount) * 100}%`;
    }
    miniBlooms.forEach((bloom) => {
      const idx = Number(bloom.dataset.miniBloom || 0);
      bloom.classList.toggle('is-grown', idx <= clamped);
    });
  };

  const spawnCatchFeedback = (x: number, y: number, whisper: string) => {
    if (!petalArena) return;
    const ripple = document.createElement('span');
    ripple.className = 'bd-catch-ripple';
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    petalArena.appendChild(ripple);

    const text = document.createElement('span');
    text.className = 'bd-catch-whisper';
    text.textContent = whisper;
    text.style.left = `${Math.max(58, Math.min(petalArena.clientWidth - 58, x))}px`;
    text.style.top = `${Math.max(36, y - 10)}px`;
    petalArena.appendChild(text);

    window.setTimeout(() => {
      ripple.remove();
      text.remove();
    }, 2050);
  };

  const createFallingPetal = (initialY = -26) => {
    if (!petalArena || !petalGameLayer || isGameFinished) return;
    const width = petalArena.clientWidth || 320;
    const margin = 44;
    const baseX = margin + Math.random() * Math.max(40, width - margin * 2);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bd-game-petal';
    btn.setAttribute('aria-label', 'Tangkap kelopak bunga');
    btn.innerHTML = buildOrganicPetalSvg(petalShapeCursor, petalShapeCursor + 1);
    petalShapeCursor += 1;

    const petal: FallingPetal = {
      el: btn,
      baseX,
      x: baseX,
      y: initialY,
      // Very slow, dreamy vertical drift (~10–14 seconds to cross the 374px arena!)
      vy: 24 + Math.random() * 14,
      swayAmp: 22 + Math.random() * 24,
      swayFreq: 0.55 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
      spinOffset: (Math.random() - 0.5) * 32,
      age: 0,
      state: 'falling',
      flyStartX: 0,
      flyStartY: 0,
      flyCtrlX: 0,
      flyCtrlY: 0,
      flyTargetX: 0,
      flyTargetY: 0,
      flyElapsed: 0,
      flyDuration: 0.95,
    };

    const catchPetal = () => {
      if (petal.state !== 'falling' || isGameFinished) return;
      petal.state = 'flying';
      btn.style.pointerEvents = 'none';

      const targetX = (petalArena.clientWidth || 320) / 2;
      const targetY = (petalArena.clientHeight || 374) - 54;
      petal.flyStartX = petal.x;
      petal.flyStartY = petal.y;
      petal.flyCtrlX = (petal.x + targetX) / 2 + (petal.x < targetX ? -32 : 32);
      petal.flyCtrlY = Math.min(petal.y, targetY) - 42;
      petal.flyTargetX = targetX;
      petal.flyTargetY = targetY;
      petal.flyElapsed = 0;

      const whisper = petalWhispers[caughtCount % petalWhispers.length] || 'hangat';
      spawnCatchFeedback(petal.x, petal.y, whisper);

      caughtCount += 1;
      if (caughtCount >= petalTargetCount) {
        isGameFinished = true;
        // Fade out remaining un-caught petals gracefully
        activePetals.forEach((p) => {
          if (p.state === 'falling') {
            p.el.style.opacity = '0';
            p.el.style.pointerEvents = 'none';
          }
        });
      }
    };

    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      catchPetal();
    });
    btn.addEventListener('click', catchPetal);

    petalGameLayer.appendChild(btn);
    activePetals.push(petal);
  };

  const stepPetalGame = (now: number) => {
    if (!isGameRunning || !petalArena) return;
    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    const arenaHeight = petalArena.clientHeight || 374;
    const arenaWidth = petalArena.clientWidth || 320;

    // Gentle spawn cadence when game is active
    if (!isGameFinished) {
      spawnCooldown -= dt;
      const fallingCount = activePetals.filter((p) => p.state === 'falling').length;
      if (spawnCooldown <= 0 && fallingCount < 7) {
        createFallingPetal(-22);
        spawnCooldown = 1.65 + Math.random() * 0.75;
      }
    }

    for (const p of activePetals) {
      if (p.state === 'falling') {
        p.age += dt;
        p.y += p.vy * dt;
        const sway = Math.sin(p.age * p.swayFreq + p.phase) * p.swayAmp;
        p.x = Math.max(26, Math.min(arenaWidth - 26, p.baseX + sway));
        // Natural pendulum tilt coupled with horizontal drift
        const tilt = Math.cos(p.age * p.swayFreq + p.phase) * 26 + p.spinOffset;
        const breathe = 0.96 + Math.sin(p.age * 1.3 + p.phase) * 0.05;

        // Soft fade-in near top & soft fade-out near bottom
        let alpha = 1;
        if (p.y < 32) alpha = Math.max(0, (p.y + 24) / 56);
        else if (p.y > arenaHeight - 54) alpha = Math.max(0, (arenaHeight - p.y) / 54);
        if (isGameFinished) alpha = 0;

        p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg) scale(${breathe.toFixed(3)})`;
        p.el.style.opacity = alpha.toFixed(2);

        if (p.y > arenaHeight + 18) {
          p.state = 'done';
          p.el.remove();
        }
      } else if (p.state === 'flying') {
        p.flyElapsed += dt;
        const rawT = Math.min(1, p.flyElapsed / p.flyDuration);
        // Smooth cubic ease-in-out along quadratic Bezier arc into kraft wrapper
        const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
        const inv = 1 - t;
        const fx = inv * inv * p.flyStartX + 2 * inv * t * p.flyCtrlX + t * t * p.flyTargetX;
        const fy = inv * inv * p.flyStartY + 2 * inv * t * p.flyCtrlY + t * t * p.flyTargetY;
        const fScale = 1.05 - t * 0.55;
        const fRot = t * 140;

        p.el.style.transform = `translate3d(${fx.toFixed(1)}px, ${fy.toFixed(1)}px, 0) rotate(${fRot.toFixed(1)}deg) scale(${fScale.toFixed(3)})`;
        p.el.style.opacity = (1 - t * 0.65).toFixed(2);

        if (rawT >= 1) {
          p.state = 'done';
          p.el.remove();
          updatePetalProgressUI();

          if (arenaCatcher) {
            arenaCatcher.classList.add('is-catching');
            window.setTimeout(() => arenaCatcher.classList.remove('is-catching'), 420);
          }

          if (isGameFinished && caughtCount >= petalTargetCount && !completeTimerId) {
            petalArena.classList.add('is-completed');
            completeTimerId = window.setTimeout(() => {
              revealFullBouquet();
            }, 1750);
          }
        }
      }
    }

    activePetals = activePetals.filter((p) => p.state !== 'done');
    gameRafId = requestAnimationFrame(stepPetalGame);
  };

  const startPetalGame = () => {
    if (isGameRunning || isGameFinished || surpriseStage?.classList.contains('is-bloomed')) return;
    isGameRunning = true;
    lastFrameTime = 0;
    spawnCooldown = 0.8;

    // Seed 3 serene petals already gently drifting in view
    if (activePetals.length === 0) {
      createFallingPetal(24);
      createFallingPetal(96);
      createFallingPetal(162);
    }
    gameRafId = requestAnimationFrame(stepPetalGame);
  };

  const stopPetalGame = () => {
    isGameRunning = false;
    cancelAnimationFrame(gameRafId);
  };

  const resetPetalGame = () => {
    stopPetalGame();
    window.clearTimeout(completeTimerId);
    completeTimerId = 0;
    caughtCount = 0;
    isGameFinished = false;
    activePetals.forEach((p) => p.el.remove());
    activePetals = [];
    if (petalGameLayer) petalGameLayer.innerHTML = '';
    petalArena?.classList.remove('is-completed');
    surpriseStage?.classList.remove('is-bloomed');
    updatePetalProgressUI();
  };

  skipPetalGameBtn?.addEventListener('click', revealFullBouquet);

  // Sweet package direct open bouquet buttons
  const sweetOpenBouquetBtns = document.querySelectorAll<HTMLButtonElement>('[data-sweet-open-bouquet]');
  sweetOpenBouquetBtns.forEach((btn) => {
    btn.addEventListener('click', revealFullBouquet);
  });

  // ---------------------------------------------------------------------------
  // 5. 3D SCRAPBOOK PAGE-TURN NAVIGATION (6 CHAPTERS)
  // ---------------------------------------------------------------------------
  const tabBtns = document.querySelectorAll<HTMLButtonElement>('[data-chapter-tab]');
  const chapterPanels = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter-panel]'));
  const goButtons = document.querySelectorAll<HTMLButtonElement>('[data-go-chapter]');

  const updateTabStates = (chapterIndex: number) => {
    tabBtns.forEach((tab) => {
      const active = Number(tab.dataset.chapterTab) === chapterIndex;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
  };

  const syncChapterSideEffects = (chapterIndex: number) => {
    // Run slow petal-catching game only when Chapter 5 (Buket) is visible in Complete/Custom mode
    if (chapterIndex === 5 && activePkg !== 'sweet') {
      window.setTimeout(() => startPetalGame(), 420);
    } else {
      stopPetalGame();
    }
  };

  const setActiveChapter = (nextIndex: number, animate = true) => {
    if (nextIndex < 0 || nextIndex >= chapterPanels.length) return;
    if (animate && (nextIndex === currentChapter || isTurningPage)) return;

    const outgoingPanel = chapterPanels[currentChapter];
    const incomingPanel = chapterPanels[nextIndex];
    if (!incomingPanel) return;

    if (!animate) {
      chapterPanels.forEach((panel, i) => {
        panel.classList.remove('is-active', 'is-exiting', 'is-entering-next', 'is-entering-prev');
        if (i === nextIndex) panel.classList.add('is-active');
      });
      currentChapter = nextIndex;
      updateTabStates(nextIndex);
      setupRevealObserver(incomingPanel);
      syncChapterSideEffects(nextIndex);
      return;
    }

    isTurningPage = true;
    const isForward = nextIndex > currentChapter;
    updateTabStates(nextIndex);

    outgoingPanel?.classList.add('is-exiting');
    if (pageTurnLeaf) {
      pageTurnLeaf.classList.remove('is-turning-next', 'is-turning-prev');
      void pageTurnLeaf.offsetWidth;
      pageTurnLeaf.classList.add(isForward ? 'is-turning-next' : 'is-turning-prev');
    }

    window.setTimeout(() => {
      outgoingPanel?.classList.remove('is-active', 'is-exiting', 'is-entering-next', 'is-entering-prev');
      incomingPanel.classList.remove('is-entering-next', 'is-entering-prev');
      incomingPanel.classList.add('is-active', isForward ? 'is-entering-next' : 'is-entering-prev');

      currentChapter = nextIndex;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setupRevealObserver(incomingPanel);
      syncChapterSideEffects(nextIndex);
    }, 360);

    window.setTimeout(() => {
      pageTurnLeaf?.classList.remove('is-turning-next', 'is-turning-prev');
      incomingPanel.classList.remove('is-entering-next', 'is-entering-prev');
      isTurningPage = false;
    }, 1020);
  };

  const unlockUpToChapter = (chapterIndex: number) => {
    if (chapterIndex <= maxUnlockedChapter) return;
    const prevMax = maxUnlockedChapter;
    maxUnlockedChapter = Math.min(chapterPanels.length - 1, chapterIndex);

    tabBtns.forEach((tab) => {
      const idx = Number(tab.dataset.chapterTab || 0);
      if (idx > prevMax && idx <= maxUnlockedChapter) {
        const realLabel = tab.dataset.chapterLabel || tab.textContent || '';
        tab.textContent = realLabel;
        tab.classList.remove('is-locked');
        tab.removeAttribute('aria-disabled');
        tab.removeAttribute('title');
        tab.classList.add('is-just-unlocked');
        window.setTimeout(() => tab.classList.remove('is-just-unlocked'), 750);
      }
    });
  };

  const resetLockedTabs = () => {
    maxUnlockedChapter = 0;
    tabBtns.forEach((tab) => {
      const idx = Number(tab.dataset.chapterTab || 0);
      if (idx === 0) {
        tab.textContent = tab.dataset.chapterLabel || 'Sampul';
        tab.classList.remove('is-locked', 'is-just-unlocked', 'is-nudge');
        tab.removeAttribute('aria-disabled');
      } else {
        tab.textContent = '?';
        tab.classList.add('is-locked');
        tab.classList.remove('is-just-unlocked', 'is-nudge');
        tab.setAttribute('aria-disabled', 'true');
        tab.setAttribute('title', 'Buka halaman sebelumnya dulu');
      }
    });
  };

  tabBtns.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetIdx = Number(tab.dataset.chapterTab || 0);
      if (targetIdx > maxUnlockedChapter) {
        tab.classList.remove('is-nudge');
        void tab.offsetWidth;
        tab.classList.add('is-nudge');
        window.setTimeout(() => tab.classList.remove('is-nudge'), 450);
        return;
      }
      setActiveChapter(targetIdx, true);
    });
  });

  goButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetIdx = Number(btn.dataset.goChapter || 0);
      unlockUpToChapter(targetIdx);
      setActiveChapter(targetIdx, true);
    });
  });

  // ---------------------------------------------------------------------------
  // 6. LUXURY SLOW 3D ENVELOPE OPENING SEQUENCE (~3.15s Aesthetic Flow)
  // ---------------------------------------------------------------------------
  const openEnvelope = () => {
    if (isEnvelopeOpened || !envelopeScene || !gateStage || !bookShell) return;
    isEnvelopeOpened = true;
    clearOpenTimers();

    startMusicWithFade();

    gateStage.classList.add('is-opening-stage');
    envelopeScene.classList.add('is-opening');

    openTimers.push(
      window.setTimeout(() => {
        envelopeScene.classList.add('is-card-showcase');
      }, 1850),
    );

    openTimers.push(
      window.setTimeout(() => {
        gateStage.classList.add('is-dismissed');
        bookShell.classList.add('is-revealed');
        vinylDock?.classList.add('is-visible');
        setupRevealObserver(chapterPanels[0] ?? null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 3150),
    );
  };

  envelopeScene?.addEventListener('click', openEnvelope);
  waxSealBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    openEnvelope();
  });
  envelopeScene?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });

  // ---------------------------------------------------------------------------
  // 7. LIVE DAYS TOGETHER COUNTER
  // ---------------------------------------------------------------------------
  const counterEl = document.getElementById('bd-days-counter');
  if (counterEl && counterEl.dataset.anniversary) {
    const start = new Date(`${counterEl.dataset.anniversary}T00:00:00`);
    if (!Number.isNaN(start.getTime())) {
      const now = new Date();
      const diffDays = Math.max(1, Math.floor((now.getTime() - start.getTime()) / 86400000));
      counterEl.textContent = diffDays.toLocaleString('id-ID');
    }
  }

  // ---------------------------------------------------------------------------
  // 8. INTERACTIVE POLAROID CARD DECK (Tap, Buttons, Touch Swipe)
  // ---------------------------------------------------------------------------
  const deckCards = Array.from(document.querySelectorAll<HTMLElement>('[data-deck-card]'));
  const deckCounter = document.getElementById('bd-deck-counter');
  const deckPrevBtn = document.getElementById('bd-deck-prev');
  const deckNextBtn = document.getElementById('bd-deck-next');
  const deckStage = document.getElementById('bd-polaroid-deck');

  let activeCardIndex = 0;
  let isAnimatingDeck = false;

  const getVisibleDeckCards = () =>
    activePkg === 'sweet' ? deckCards.slice(0, 5) : deckCards;

  const renderDeckPositions = () => {
    const visibleCards = getVisibleDeckCards();
    const total = visibleCards.length;
    if (total === 0) return;

    if (activeCardIndex >= total) activeCardIndex = 0;

    deckCards.forEach((card) => {
      card.classList.remove('is-front', 'is-second', 'is-third', 'is-hidden', 'is-leaving');
      card.tabIndex = -1;
    });

    visibleCards.forEach((card, idx) => {
      const offset = (idx - activeCardIndex + total) % total;
      if (offset === 0) {
        card.classList.add('is-front');
        card.tabIndex = 0;
      } else if (offset === 1) {
        card.classList.add('is-second');
      } else if (offset === 2) {
        card.classList.add('is-third');
      } else {
        card.classList.add('is-hidden');
      }
    });

    if (deckCounter) {
      deckCounter.textContent = `${activeCardIndex + 1} / ${total}`;
    }
  };

  const stepDeck = (direction: 1 | -1) => {
    const visibleCards = getVisibleDeckCards();
    const total = visibleCards.length;
    if (total <= 1 || isAnimatingDeck) return;
    isAnimatingDeck = true;

    const currentCard = visibleCards[activeCardIndex];
    if (direction === 1 && currentCard) {
      currentCard.classList.add('is-leaving');
      window.setTimeout(() => {
        activeCardIndex = (activeCardIndex + 1) % total;
        renderDeckPositions();
        isAnimatingDeck = false;
      }, 360);
    } else {
      activeCardIndex = (activeCardIndex - 1 + total) % total;
      renderDeckPositions();
      window.setTimeout(() => {
        isAnimatingDeck = false;
      }, 300);
    }
  };

  deckCards.forEach((card) => {
    card.addEventListener('click', () => {
      if (card.classList.contains('is-front')) stepDeck(1);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        stepDeck(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepDeck(-1);
      }
    });
  });

  deckNextBtn?.addEventListener('click', () => stepDeck(1));
  deckPrevBtn?.addEventListener('click', () => stepDeck(-1));

  let touchStartX = 0;
  deckStage?.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0]?.clientX ?? 0;
  }, { passive: true });
  deckStage?.addEventListener('touchend', (e) => {
    const endX = e.changedTouches[0]?.clientX ?? 0;
    const dx = endX - touchStartX;
    if (Math.abs(dx) > 40) stepDeck(dx < 0 ? 1 : -1);
  }, { passive: true });

  // ---------------------------------------------------------------------------
  // 9. 3D FLIP NOTES
  // ---------------------------------------------------------------------------
  const flipCards = document.querySelectorAll<HTMLElement>('[data-flip-card]');
  flipCards.forEach((card) => {
    const toggle = () => {
      const flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
    };
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 10. MAKE A WISH & BLOW BIRTHDAY CANDLES RITUAL
  // ---------------------------------------------------------------------------
  const wishStage = document.getElementById('bd-wish-stage');
  const candleGroups = Array.from(document.querySelectorAll<SVGGElement>('[data-candle]'));
  const candleStatusEl = document.getElementById('bd-candle-status');
  const blowNextBtn = document.getElementById('bd-blow-next-btn');
  const wishInput = document.getElementById('bd-wish-input') as HTMLTextAreaElement | null;
  const saveWishBtn = document.getElementById('bd-save-wish-btn');
  const wishSavedNote = document.getElementById('bd-wish-saved-note');
  const finalWishEcho = document.getElementById('bd-final-wish-echo');
  const finalWishText = document.getElementById('bd-final-wish-text');
  const waReplyLink = document.getElementById('bd-wa-reply-link') as HTMLAnchorElement | null;

  const updateCandleStatus = () => {
    const blownCount = candleGroups.filter((g) => g.classList.contains('is-blown')).length;
    const total = candleGroups.length;

    if (candleStatusEl) {
      if (blownCount === 0) {
        candleStatusEl.textContent = `Ketuk tiap nyala lilin pelan-pelan (0 / ${total})`;
      } else if (blownCount < total) {
        candleStatusEl.textContent = `${blownCount} dari ${total} lilin padam... pelan-pelan ya`;
      } else {
        candleStatusEl.textContent = 'Semua lilin sudah padam — simpan harapanmu ✨';
      }
    }

    if (blownCount >= total) {
      blowNextBtn?.classList.add('hidden');
      window.setTimeout(() => {
        wishStage?.classList.add('is-all-blown');
      }, 650);
    }
  };

  const blowCandle = (group: SVGGElement | undefined) => {
    if (!group || group.classList.contains('is-blown')) return;
    group.classList.add('is-blown');
    group.setAttribute('aria-disabled', 'true');
    updateCandleStatus();
  };

  candleGroups.forEach((group) => {
    group.addEventListener('click', () => blowCandle(group));
    group.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        blowCandle(group);
      }
    });
  });

  blowNextBtn?.addEventListener('click', () => {
    const nextLit = candleGroups.find((g) => !g.classList.contains('is-blown'));
    blowCandle(nextLit);
  });

  const syncWishToFinale = () => {
    const wish = (wishInput?.value || '').trim();
    if (finalWishEcho && finalWishText) {
      if (wish) {
        finalWishText.textContent = `“${wish}”`;
        finalWishEcho.classList.remove('hidden');
      } else {
        finalWishEcho.classList.add('hidden');
      }
    }
    if (waReplyLink) {
      const waNum = waReplyLink.dataset.waNumber || '';
      const basePrefill = waReplyLink.dataset.waPrefill || '';
      const combined = wish ? `${basePrefill}\n\nHarapanku tahun ini: ${wish}` : basePrefill;
      if (waNum) {
        waReplyLink.href = `https://wa.me/${waNum}?text=${encodeURIComponent(combined)}`;
      }
    }
  };

  saveWishBtn?.addEventListener('click', () => {
    syncWishToFinale();
    if (wishSavedNote) {
      wishSavedNote.style.opacity = '1';
    }
  });
  wishInput?.addEventListener('input', syncWishToFinale);

  // ---------------------------------------------------------------------------
  // 11. FOLDED TRIFOLD LINEN LETTER (Special Slow 3D Unfold & 3D Refold!)
  // ---------------------------------------------------------------------------
  const letterStage = document.getElementById('bd-letter-stage');
  const foldedPacket = document.getElementById('bd-folded-packet');
  const refoldBtn = document.getElementById('bd-refold-letter');
  let isLetterAnimating = false;
  const letterTimers: number[] = [];

  const clearLetterTimers = () => {
    while (letterTimers.length > 0) {
      const id = letterTimers.pop();
      if (id !== undefined) window.clearTimeout(id);
    }
  };

  const resetLetterInstant = () => {
    clearLetterTimers();
    isLetterAnimating = false;
    letterStage?.classList.remove('is-untying', 'is-unfolded', 'is-refolding', 'is-retying');
  };

  const unfoldLetter = () => {
    if (!letterStage || isLetterAnimating || letterStage.classList.contains('is-unfolded')) return;
    isLetterAnimating = true;
    clearLetterTimers();

    // Stage A (0ms): Untie twine, lift dried lavender & brass clip, hinge 3D top/bottom paper flaps open
    letterStage.classList.remove('is-refolding', 'is-retying');
    letterStage.classList.add('is-untying');

    // Stage B (980ms): Unfold full ruled stationery sheet slowly in 3D + poetic staggered ink reveal
    letterTimers.push(
      window.setTimeout(() => {
        letterStage.classList.remove('is-untying');
        letterStage.classList.add('is-unfolded');
      }, 980),
    );

    // Unlock interaction once unfold settles
    letterTimers.push(
      window.setTimeout(() => {
        isLetterAnimating = false;
      }, 2150),
    );
  };

  const refoldLetter = () => {
    if (!letterStage || isLetterAnimating || !letterStage.classList.contains('is-unfolded')) return;
    isLetterAnimating = true;
    clearLetterTimers();

    // Gently glide back up toward the letter head before folding it shut
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Stage C (0ms): Fold ruled cream stationery sheet inward into thirds in 3D with crease shadows
    letterStage.classList.remove('is-unfolded', 'is-untying', 'is-retying');
    letterStage.classList.add('is-refolding');

    // Stage D (880ms): Folded packet returns, 3D flaps fold shut, twine ties back & lavender emblem settles
    letterTimers.push(
      window.setTimeout(() => {
        letterStage.classList.remove('is-refolding');
        letterStage.classList.add('is-retying');
      }, 880),
    );

    // Settle cleanly back to interactive folded packet
    letterTimers.push(
      window.setTimeout(() => {
        letterStage.classList.remove('is-retying');
        isLetterAnimating = false;
      }, 1820),
    );
  };

  foldedPacket?.addEventListener('click', unfoldLetter);
  foldedPacket?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      unfoldLetter();
    }
  });
  refoldBtn?.addEventListener('click', refoldLetter);

  // ---------------------------------------------------------------------------
  // 11B. PACKAGE SWITCHER & CLIENT COMPARISON MODAL
  // ---------------------------------------------------------------------------
  const pkgButtons = document.querySelectorAll<HTMLButtonElement>('[data-pkg-switch]');
  const pkgModal = document.getElementById('bd-pkg-modal');
  const openPkgModalBtn = document.getElementById('bd-open-pkg-modal');
  const closePkgModalBtn = document.getElementById('bd-pkg-modal-close');
  const pkgModalBackdrop = document.getElementById('bd-pkg-modal-backdrop');
  const pkgModalCards = document.querySelectorAll<HTMLElement>('[data-pkg-card]');
  const modalSelectBtns = document.querySelectorAll<HTMLButtonElement>('[data-select-pkg-from-modal]');

  const PKG_TOAST_LABELS: Record<PkgKey, string> = {
    sweet: 'Preview Paket Sweet (Rp 49.000) — 4 babak inti & 6 foto.',
    complete: 'Preview Paket Complete (Rp 79.000) — Full 6 babak, 18 foto, tiup lilin & game kelopak.',
    custom: 'Preview Paket Express & Custom (Rp 139.000) — Full fitur + kilat 3–6 jam & request warna khusus.',
  };

  const syncPackageUI = () => {
    pkgButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.pkgSwitch === activePkg);
    });
    pkgModalCards.forEach((card) => {
      card.classList.toggle('is-current-preview', card.dataset.pkgCard === activePkg);
    });
  };

  const applyPackage = (nextPkg: PkgKey, notify = true) => {
    activePkg = nextPkg;
    document.documentElement.setAttribute('data-bday-pkg', nextPkg);
    syncPackageUI();

    try {
      localStorage.setItem('bd-pkg', nextPkg);
      const url = new URL(window.location.href);
      url.searchParams.set('pkg', nextPkg);
      window.history.replaceState({}, '', url.toString());
    } catch {}

    if (nextPkg === 'sweet') {
      document.documentElement.setAttribute('data-bday-theme', 'warm-vintage');
      syncThemeButtons('warm-vintage');
      stopPetalGame();
      if (currentChapter === 2 || currentChapter === 3) {
        setActiveChapter(1, false);
      }
    } else if (currentChapter === 5 && !surpriseStage?.classList.contains('is-bloomed')) {
      startPetalGame();
    }

    renderDeckPositions();
    if (notify) {
      showPkgToast(PKG_TOAST_LABELS[nextPkg]);
    }
  };

  const openPkgModal = () => {
    if (!pkgModal) return;
    syncPackageUI();
    pkgModal.classList.add('is-open');
    pkgModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closePkgModal = () => {
    if (!pkgModal) return;
    pkgModal.classList.remove('is-open');
    pkgModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  pkgButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.pkgSwitch as PkgKey | undefined;
      if (next) applyPackage(next, true);
    });
  });

  openPkgModalBtn?.addEventListener('click', openPkgModal);
  closePkgModalBtn?.addEventListener('click', closePkgModal);
  pkgModalBackdrop?.addEventListener('click', closePkgModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pkgModal?.classList.contains('is-open')) {
      closePkgModal();
    }
  });

  modalSelectBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.selectPkgFromModal as PkgKey | undefined;
      if (next) {
        applyPackage(next, true);
        closePkgModal();
      }
    });
  });

  // Initial sync on load (respects ?pkg= URL query)
  syncPackageUI();
  renderDeckPositions();

  // ---------------------------------------------------------------------------
  // 12. SMOOTH CINEMATIC REPLAY FROM OPENING ENVELOPE
  // ---------------------------------------------------------------------------
  const replayBtn = document.getElementById('bd-replay-btn');
  let isReplaying = false;

  replayBtn?.addEventListener('click', () => {
    if (isReplaying) return;
    isReplaying = true;
    clearOpenTimers();
    clearLetterTimers();

    // Phase 1 (0ms): Fade audio smoothly down & dissolve scrapbook book + vinyl player gracefully
    if (mediaPlayer && !mediaPlayer.paused) {
      fadeAudioTo(0, 740);
    }
    bookShell?.classList.remove('is-revealed');
    vinylDock?.classList.remove('is-visible');

    // Phase 2 (700ms): Silently reset envelope & all chapters backstage while gate is still hidden (zero snap!)
    openTimers.push(
      window.setTimeout(() => {
        if (mediaPlayer) {
          mediaPlayer.pause();
          mediaPlayer.currentTime = Number(mediaPlayer.dataset.startAt || 0);
          updateMusicUI(false);
        }

        gateStage?.classList.add('bd-no-transition');
        envelopeScene?.classList.add('bd-no-transition');

        isEnvelopeOpened = false;
        isTurningPage = false;

        resetPetalGame();
        resetLockedTabs();
        resetLetterInstant();
        setActiveChapter(0, false);

        // Reset candles & wish ritual
        wishStage?.classList.remove('is-all-blown');
        candleGroups.forEach((g) => {
          g.classList.remove('is-blown');
          g.removeAttribute('aria-disabled');
        });
        blowNextBtn?.classList.remove('hidden');
        updateCandleStatus();
        if (wishSavedNote) wishSavedNote.style.opacity = '0';

        // Reset flip notes & polaroid deck
        flipCards.forEach((card) => {
          card.classList.remove('is-flipped');
          card.setAttribute('aria-pressed', 'false');
        });
        activeCardIndex = 0;
        renderDeckPositions();

        // Reset envelope cleanly while hidden
        envelopeScene?.classList.remove('is-opening', 'is-card-showcase');
        gateStage?.classList.remove('is-opening-stage');
        window.scrollTo({ top: 0 });

        // Force style flush so reset commits invisibly before re-enabling transitions
        if (gateStage) void gateStage.offsetWidth;
        gateStage?.classList.remove('bd-no-transition');
        envelopeScene?.classList.remove('bd-no-transition');
      }, 720),
    );

    // Phase 3 (800ms): Gently float the freshly sealed 3D wax envelope back into view
    openTimers.push(
      window.setTimeout(() => {
        gateStage?.classList.remove('is-dismissed');
      }, 810),
    );

    openTimers.push(
      window.setTimeout(() => {
        isReplaying = false;
      }, 1700),
    );
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBirthdayScrapbook);
} else {
  initBirthdayScrapbook();
}
