(() => {
  "use strict";

  // --- DOM References ---
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const hudLevel = document.getElementById("hudLevel");
  const hudTarget = document.getElementById("hudTarget");
  const hudDial = document.getElementById("hudDial");
  const hudDialPill = document.getElementById("hudDialPill");
  const hudStability = document.getElementById("hudStability");
  const hudStabilityBar = document.getElementById("hudStabilityBar");
  const hudCargo = document.getElementById("hudCargo");
  const hudFog = document.getElementById("hudFog");
  const hudFogBar = document.getElementById("hudFogBar");
  const hudTimer = document.getElementById("hudTimer");
  const pauseBtn = document.getElementById("pauseBtn");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const resumeBtn = document.getElementById("resumeBtn");
  const pauseRestartBtn = document.getElementById("pauseRestartBtn");
  const pauseMenuBtn = document.getElementById("pauseMenuBtn");

  const menuOverlay = document.getElementById("menuOverlay");
  const levelOverlay = document.getElementById("levelOverlay");
  const howToPlayOverlay = document.getElementById("howToPlayOverlay");
  const creditsOverlay = document.getElementById("creditsOverlay");
  const clearOverlay = document.getElementById("clearOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const victoryOverlay = document.getElementById("victoryOverlay");

  const levelSelectBtn = document.getElementById("levelSelectBtn");
  const howToPlayBtn = document.getElementById("howToPlayBtn");
  const menuSoundBtn = document.getElementById("menuSoundBtn");
  const creditsBtn = document.getElementById("creditsBtn");
  const levelBackBtn = document.getElementById("levelBackBtn");
  const howBackBtn = document.getElementById("howBackBtn");
  const creditsBackBtn = document.getElementById("creditsBackBtn");
  const levelCards = document.querySelectorAll(".level-card");

  const clearTitle = document.getElementById("clearTitle");
  const clearStats = document.getElementById("clearStats");
  const failReason = document.getElementById("failReason");
  const victoryStats = document.getElementById("victoryStats");

  const startBtn = document.getElementById("startBtn");
  const nextBtn = document.getElementById("nextBtn");
  const clearRetryBtn = document.getElementById("clearRetryBtn");
  const clearMenuBtn = document.getElementById("clearMenuBtn");
  const retryBtn = document.getElementById("retryBtn");
  const failMenuBtn = document.getElementById("failMenuBtn");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const restartBtn = document.getElementById("restartBtn");
  const soundToggle = document.getElementById("soundToggle");

  const tiltLeftBtn = document.getElementById("tiltLeftBtn");
  const tiltRightBtn = document.getElementById("tiltRightBtn");
  const brakeBtn = document.getElementById("brakeBtn");
  const dialSlider = document.getElementById("dialSlider");

  // --- Constants ---
  const W = canvas.width;
  const H = canvas.height;
  const MAX_DIAL_ANGLE = 35; // degrees
  const MAX_CARGO_SLIDE = 28; // px before cargo falls off platform
  const DIAL_PANEL = { x: 165, y: 155, r: 108 }; // On-canvas basalt inclinometer center

  // --- Game States ---
  const STATE = {
    MENU: "MENU",
    PLAYING: "PLAYING",
    LEVEL_CLEAR: "LEVEL_CLEAR",
    GAME_OVER: "GAME_OVER",
    VICTORY: "VICTORY"
  };

  // --- Level Definitions (switchback waypoints in canvas space) ---
  const LEVELS = [
    {
      name: "Basalt Training Chamber",
      baseSpeed: 48,
      tolerance: 13, // forgiving training tolerance
      fogDensity: 0.14,
      points: [
        { x: 325, y: 155 },
        { x: 650, y: 210 },
        { x: 935, y: 265 },
        { x: 520, y: 390 },
        { x: 965, y: 495 }
      ],
      vents: [
        { x: 740, y: 590, targetX: 740, targetY: 420, cycle: 6.5, offset: 0.0, strength: 10 }
      ]
    },
    {
      name: "Magma Descent",
      baseSpeed: 68,
      tolerance: 7.5,
      fogDensity: 0.52,
      points: [
        { x: 320, y: 115 },
        { x: 860, y: 195 },
        { x: 400, y: 275 },
        { x: 945, y: 345 },
        { x: 430, y: 445 },
        { x: 985, y: 525 }
      ],
      vents: [
        { x: 525, y: 590, targetX: 525, targetY: 265, cycle: 4.3, offset: 0.2, strength: 21 },
        { x: 700, y: 590, targetX: 700, targetY: 325, cycle: 4.0, offset: 1.6, strength: 22 },
        { x: 860, y: 590, targetX: 860, targetY: 445, cycle: 4.6, offset: 2.8, strength: 20 }
      ]
    },
    {
      name: "Obsidian Gorge",
      baseSpeed: 74,
      tolerance: 7.2,
      fogDensity: 0.48,
      points: [
        { x: 320, y: 110 },
        { x: 940, y: 175 },
        { x: 390, y: 265 },
        { x: 930, y: 340 },
        { x: 380, y: 430 },
        { x: 990, y: 525 }
      ],
      vents: [
        { x: 510, y: 590, targetX: 510, targetY: 260, cycle: 4.2, offset: 0.2, strength: 22 },
        { x: 710, y: 590, targetX: 710, targetY: 330, cycle: 3.9, offset: 1.8, strength: 20 },
        { x: 880, y: 590, targetX: 880, targetY: 450, cycle: 4.6, offset: 3.0, strength: 21 }
      ]
    },
    {
      name: "Pyroclast Core",
      baseSpeed: 84,
      tolerance: 6.2,
      fogDensity: 0.56,
      points: [
        { x: 315, y: 105 },
        { x: 970, y: 165 },
        { x: 360, y: 245 },
        { x: 960, y: 320 },
        { x: 350, y: 405 },
        { x: 960, y: 475 },
        { x: 640, y: 540 }
      ],
      vents: [
        { x: 470, y: 590, targetX: 470, targetY: 230, cycle: 3.8, offset: 0.0, strength: 24 },
        { x: 660, y: 590, targetX: 660, targetY: 315, cycle: 3.5, offset: 1.4, strength: 25 },
        { x: 845, y: 590, targetX: 845, targetY: 440, cycle: 4.1, offset: 2.6, strength: 24 }
      ]
    }
  ];

  // --- Audio (Web Audio API) ---
  let audioCtx = null;
  let soundEnabled = true;
  let ambienceGain = null;
  let lastClickTime = 0;
  let lastBubbleTime = 0;
  let lastEruptSound = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    if (!ambienceGain) {
      // Jungle-free deep volcanic cavern ambience (low filtered rumble)
      const osc = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      ambienceGain = audioCtx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 42;
      osc2.type = "triangle";
      osc2.frequency.value = 58;
      filter.type = "lowpass";
      filter.frequency.value = 110;
      ambienceGain.gain.value = soundEnabled ? 0.03 : 0.0;
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(ambienceGain);
      ambienceGain.connect(audioCtx.destination);
      osc.start();
      osc2.start();
    }
    return true;
  }

  function updateAmbience() {
    if (ambienceGain && audioCtx) {
      ambienceGain.gain.setTargetAtTime(soundEnabled ? 0.03 : 0.0, audioCtx.currentTime, 0.12);
    }
  }

  function playTone(freq, duration, type = "triangle", gainPeak = 0.08, endFreq = null) {
    if (!soundEnabled) return;
    if (!ensureAudio()) return;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), audioCtx.currentTime + duration);
    }
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(gainPeak, audioCtx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration + 0.02);
  }

  // --- Progress Persistence (localStorage) ---
  const STORAGE_KEY = "magma_inclinometer_progress_v1";
  let unlockedMax = 0; // highest unlocked level index (0-based)
  let clearedLevels = new Set();

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (typeof data.unlockedMax === "number") {
        unlockedMax = clamp(data.unlockedMax, 0, LEVELS.length - 1);
      }
      if (Array.isArray(data.cleared)) {
        clearedLevels = new Set(data.cleared);
      }
    } catch (_) {}
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ unlockedMax, cleared: Array.from(clearedLevels) })
      );
    } catch (_) {}
  }

  function updateLevelSelectUI() {
    levelCards.forEach((card) => {
      const idx = parseInt(card.dataset.level, 10) || 0;
      const locked = idx > unlockedMax;
      const cleared = clearedLevels.has(idx);
      card.classList.toggle("locked", locked);
      card.classList.toggle("cleared", cleared);
      card.disabled = locked;

      let badge = card.querySelector(".level-status");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "level-status";
        card.appendChild(badge);
      }
      badge.textContent = locked ? "LOCKED" : cleared ? "CLEARED • REPLAY" : "UNLOCKED";
    });
  }

  // --- Input State ---
  const keys = { left: false, right: false, brake: false };

  // --- Simulation State ---
  let gameState = STATE.MENU;
  let levelIndex = 0;
  let elapsed = 0;
  let totalTime = 0;

  let pathSegments = [];
  let pathTotalLen = 0;
  let distanceAlongPath = 0;

  let dialAngle = 0;      // Player-controlled inclinometer angle (deg)
  let targetAngle = 0;    // Current track slope angle mapped to dial (deg)
  let plumbAngle = 0;     // Hanging plumb-bob swing angle (deg)
  let plumbVel = 0;

  let platformTilt = 0;   // Effective tilt error (deg)
  let cargoSlide = 0;     // Cargo lateral offset on platform (px)
  let stability = 100;    // 0..100
  let tremor = 0;         // Screen shake intensity

  let embers = [];
  let fogClouds = [];
  let ventBursts = [];
  let cargoFall = null;   // Falling cargo animation state on loss

  // --- Helpers ---
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function buildPath(points) {
    pathSegments = [];
    pathTotalLen = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy);
      const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      // Fold steep switchback direction into a readable inclinometer target (-30..30 deg)
      let slopeDeg = Math.atan2(dy, Math.abs(dx) || 1) * (180 / Math.PI);
      if (dx < 0) slopeDeg = -slopeDeg;
      slopeDeg = clamp(slopeDeg * 1.15, -30, 30);

      pathSegments.push({
        a, b, dx, dy, len,
        startDist: pathTotalLen,
        endDist: pathTotalLen + len,
        rawDeg,
        slopeDeg
      });
      pathTotalLen += len;
    }
  }

  function samplePath(dist) {
    const d = clamp(dist, 0, pathTotalLen);
    for (const seg of pathSegments) {
      if (d <= seg.endDist) {
        const t = seg.len > 0 ? (d - seg.startDist) / seg.len : 0;
        return {
          x: seg.a.x + seg.dx * t,
          y: seg.a.y + seg.dy * t,
          rawDeg: seg.rawDeg,
          slopeDeg: seg.slopeDeg
        };
      }
    }
    const last = pathSegments[pathSegments.length - 1];
    return { x: last.b.x, y: last.b.y, rawDeg: last.rawDeg, slopeDeg: last.slopeDeg };
  }

  function seedAtmosphere(fogDensity) {
    embers = Array.from({ length: 45 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1 + Math.random() * 2.4,
      vy: 18 + Math.random() * 44,
      vx: -12 + Math.random() * 24,
      alpha: 0.25 + Math.random() * 0.65
    }));

    const fogCount = Math.round(5 + fogDensity * 8);
    fogClouds = Array.from({ length: fogCount }, () => ({
      x: Math.random() * (W + 300) - 150,
      y: 70 + Math.random() * (H - 180),
      rx: 90 + Math.random() * 140,
      ry: 28 + Math.random() * 36,
      vx: 10 + Math.random() * 20,
      alpha: 0.08 + Math.random() * fogDensity * 0.22
    }));

    ventBursts = [];
  }

  function showOverlay(which) {
    menuOverlay.classList.toggle("visible", which === STATE.MENU);
    levelOverlay.classList.toggle("visible", which === "LEVEL_SELECT");
    howToPlayOverlay.classList.toggle("visible", which === "HOW_TO_PLAY");
    creditsOverlay.classList.toggle("visible", which === "CREDITS");
    pauseOverlay.classList.toggle("visible", which === "PAUSED");
    clearOverlay.classList.toggle("visible", which === STATE.LEVEL_CLEAR);
    gameOverOverlay.classList.toggle("visible", which === STATE.GAME_OVER);
    victoryOverlay.classList.toggle("visible", which === STATE.VICTORY);
  }

  function syncSoundUI() {
    soundToggle.innerHTML = soundEnabled ? "&#128266;" : "&#128263;";
    if (menuSoundBtn) {
      menuSoundBtn.textContent = soundEnabled ? "SOUND: ON" : "SOUND: OFF";
    }
    updateAmbience();
  }

  function loadLevel(idx, keepState = false) {
    levelIndex = idx;
    const lvl = LEVELS[levelIndex];
    buildPath(lvl.points);
    distanceAlongPath = 0;
    const startSample = samplePath(0);
    targetAngle = startSample.slopeDeg;
    dialAngle = startSample.slopeDeg;
    plumbAngle = 0;
    plumbVel = 0;
    platformTilt = 0;
    cargoSlide = 0;
    stability = 100;
    tremor = 0;
    elapsed = 0;
    cargoFall = null;
    ventBursts = [];
    keys.left = false;
    keys.right = false;
    keys.brake = false;
    brakeBtn.classList.remove("active");
    tiltLeftBtn.classList.remove("active");
    tiltRightBtn.classList.remove("active");
    dialSlider.value = dialAngle.toFixed(1);
    seedAtmosphere(lvl.fogDensity);
    if (!keepState) {
      gameState = STATE.PLAYING;
      showOverlay(null);
    }
    updateHUD();
  }

  function getCurrentFogVisibility() {
    const lvl = LEVELS[levelIndex];
    // Fog slowly rolls in and out during play
    const wave = 0.5 + 0.5 * Math.sin(elapsed * 0.45 + levelIndex);
    const dynamicDensity = clamp(lvl.fogDensity * (0.65 + wave * 0.65), 0.1, 0.85);
    return clamp(1 - dynamicDensity * 0.72, 0.25, 1);
  }

  function updateHUD() {
    const lvl = LEVELS[levelIndex];
    const err = Math.abs(dialAngle - targetAngle);
    const aligned = err <= lvl.tolerance * 0.5;
    const danger = err > lvl.tolerance;

    hudLevel.textContent = `${levelIndex + 1} / ${LEVELS.length}`;
    hudTarget.textContent = `${Math.round(targetAngle)}°`;
    hudDial.textContent = `${Math.round(dialAngle)}°`;
    hudDialPill.classList.toggle("aligned", aligned);
    hudDialPill.classList.toggle("warning", danger);

    const stabPct = Math.round(stability);
    hudStability.textContent = `${stabPct}%`;
    hudStabilityBar.style.width = `${stabPct}%`;
    const stabColor = stabPct > 60 ? "#45d1b6" : stabPct > 30 ? "#ffae34" : "#e03a28";
    hudStability.style.color = stabColor;
    hudStabilityBar.style.backgroundColor = stabColor;

    const slideRatio = Math.abs(cargoSlide) / MAX_CARGO_SLIDE;
    hudCargo.classList.remove("cargo-safe", "cargo-shifting", "cargo-critical");
    if (slideRatio > 0.6 || stabPct < 35) {
      hudCargo.textContent = "CRITICAL";
      hudCargo.classList.add("cargo-critical");
    } else if (slideRatio > 0.25 || danger) {
      hudCargo.textContent = "SHIFTING";
      hudCargo.classList.add("cargo-shifting");
    } else {
      hudCargo.textContent = "SAFE";
      hudCargo.classList.add("cargo-safe");
    }

    const visPct = Math.round(getCurrentFogVisibility() * 100);
    hudFog.textContent = `${visPct}%`;
    hudFogBar.style.width = `${visPct}%`;

    hudTimer.textContent = `${elapsed.toFixed(1)}s`;
  }

  function computeScore() {
    const stabPoints = Math.round(stability * 10);
    const timeBonus = Math.max(0, Math.round(600 - elapsed * 12));
    return stabPoints + timeBonus + (levelIndex + 1) * 150;
  }

  function triggerGameOver(reason) {
    if (gameState !== STATE.PLAYING) return;
    gameState = STATE.GAME_OVER;
    const pos = samplePath(distanceAlongPath);
    cargoFall = {
      x: pos.x + cargoSlide,
      y: pos.y - 22,
      vx: Math.sign(cargoSlide || 1) * 55,
      vy: -40,
      rot: 0
    };
    const score = Math.round((distanceAlongPath / (pathTotalLen || 1)) * 500);
    failReason.textContent = `${reason} • Time: ${elapsed.toFixed(1)}s • Score: ${score}`;
    showOverlay(STATE.GAME_OVER);
    playTone(170, 0.45, "sawtooth", 0.12, 48);
  }

  function triggerLevelClear() {
    totalTime += elapsed;
    const score = computeScore();
    clearedLevels.add(levelIndex);
    if (levelIndex + 1 < LEVELS.length && levelIndex + 1 > unlockedMax) {
      unlockedMax = levelIndex + 1;
    }
    saveProgress();
    updateLevelSelectUI();

    if (levelIndex >= LEVELS.length - 1) {
      gameState = STATE.VICTORY;
      victoryStats.textContent = `All ${LEVELS.length} volcanic switchbacks cleared in ${totalTime.toFixed(1)}s! • Final Score: ${score}`;
      showOverlay(STATE.VICTORY);
      playTone(523, 0.18, "triangle", 0.1);
      setTimeout(() => playTone(659, 0.18, "triangle", 0.1), 150);
      setTimeout(() => playTone(784, 0.35, "triangle", 0.11), 300);
    } else {
      gameState = STATE.LEVEL_CLEAR;
      clearTitle.textContent = `${LEVELS[levelIndex].name} Cleared`;
      clearStats.textContent = `Time: ${elapsed.toFixed(1)}s • Score: ${score} • Stability: ${Math.round(stability)}%`;
      showOverlay(STATE.LEVEL_CLEAR);
      playTone(440, 0.15, "triangle", 0.09);
      setTimeout(() => playTone(660, 0.25, "triangle", 0.09), 140);
    }
  }

  // --- Vent State ---
  function getVentStatus(vent, time) {
    const phase = ((time + vent.offset) % vent.cycle) / vent.cycle;
    // 0..0.55 idle, 0.55..0.75 telegraph, 0.75..1.0 erupting
    if (phase < 0.55) return { mode: "idle", intensity: 0 };
    if (phase < 0.75) return { mode: "warn", intensity: (phase - 0.55) / 0.2 };
    const t = (phase - 0.75) / 0.25;
    return { mode: "erupt", intensity: Math.sin(t * Math.PI) };
  }

  // --- Update Loop ---
  function update(dt) {
    const lvl = LEVELS[levelIndex];
    elapsed += dt;
    tremor = Math.max(0, tremor - dt * 16);

    // Update embers & fog always for living scene
    for (const e of embers) {
      e.y -= e.vy * dt;
      e.x += e.vx * dt;
      if (e.y < -10) {
        e.y = H + 10;
        e.x = Math.random() * W;
      }
    }
    for (const f of fogClouds) {
      f.x += f.vx * dt;
      if (f.x - f.rx > W + 120) f.x = -f.rx - 80;
    }

    // Update vent burst particles
    for (let i = ventBursts.length - 1; i >= 0; i--) {
      const p = ventBursts[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) ventBursts.splice(i, 1);
    }

    if (cargoFall) {
      cargoFall.vy += 420 * dt;
      cargoFall.x += cargoFall.vx * dt;
      cargoFall.y += cargoFall.vy * dt;
      cargoFall.rot += 3.2 * dt;
    }

    if (gameState !== STATE.PLAYING) return;

    // 1. Player dial input
    const dialSpeed = 48; // deg/s
    if (keys.left) dialAngle -= dialSpeed * dt;
    if (keys.right) dialAngle += dialSpeed * dt;
    dialAngle = clamp(dialAngle, -MAX_DIAL_ANGLE, MAX_DIAL_ANGLE);
    if (keys.left || keys.right) {
      dialSlider.value = dialAngle.toFixed(1);
      if (elapsed - lastClickTime > 0.14) {
        playTone(190, 0.03, "square", 0.025, 130);
        lastClickTime = elapsed;
      }
    }

    // Subtle lava bubbling ambience pops
    if (elapsed - lastBubbleTime > 1.8) {
      if (Math.random() < 0.35) {
        playTone(95 + Math.random() * 60, 0.09, "sine", 0.025, 175 + Math.random() * 80);
      }
      lastBubbleTime = elapsed;
    }

    // 2. Cart movement along switchbacks (must match target angle to advance safely)
    const preSample = samplePath(distanceAlongPath);
    targetAngle = preSample.slopeDeg;
    const isAligned = Math.abs(dialAngle - targetAngle) <= lvl.tolerance;
    const alignFactor = isAligned ? 1.0 : 0.14;
    const speedMult = keys.brake ? 0.15 : alignFactor;
    distanceAlongPath += lvl.baseSpeed * speedMult * dt;
    if (distanceAlongPath >= pathTotalLen) {
      distanceAlongPath = pathTotalLen;
      triggerLevelClear();
      return;
    }

    const pos = samplePath(distanceAlongPath);
    targetAngle = pos.slopeDeg;

    // 3. Lava vent interference
    let ventPush = 0;
    for (const v of lvl.vents) {
      const st = getVentStatus(v, elapsed);
      if (st.mode === "erupt") {
        if (elapsed - lastEruptSound > 0.9) {
          playTone(72, 0.28, "sawtooth", 0.045, 42);
          lastEruptSound = elapsed;
        }
        // Spawn lava droplets
        if (Math.random() < 0.75) {
          ventBursts.push({
            x: v.x + (Math.random() - 0.5) * 18,
            y: v.y,
            vx: (Math.random() - 0.5) * 34,
            vy: -240 - Math.random() * 140,
            r: 2.5 + Math.random() * 4,
            life: 0.75 + Math.random() * 0.45
          });
        }
        const distToCart = Math.abs(pos.x - v.x);
        if (distToCart < 68 && pos.y > v.targetY - 60) {
          const proximity = 1 - distToCart / 68;
          ventPush += v.strength * st.intensity * proximity * (Math.sin(elapsed * 18) > 0 ? 1 : -1);
          tremor = Math.max(tremor, 5 * st.intensity);
        }
      }
    }

    // 4. Platform tilt & realistic gravity pendulum physics
    const angleError = dialAngle - targetAngle;
    platformTilt = angleError + ventPush * 0.45;

    // Real nonlinear pendulum: α = -(g/L)*sin(θ - θ_eq) - friction*ω
    const gravity = 28.0; // g/L effective angular acceleration factor
    const pivotFriction = 2.6; // viscous + pivot damping
    const eqRad = (clamp(platformTilt * 1.15, -45, 45) * Math.PI) / 180;
    const pRad = (plumbAngle * Math.PI) / 180;
    const angularAccel = -gravity * Math.sin(pRad - eqRad) - pivotFriction * (plumbVel * Math.PI / 180);
    plumbVel += (angularAccel * 180 / Math.PI) * dt;
    plumbAngle += plumbVel * dt;
    plumbAngle = clamp(plumbAngle, -52, 52);

    // 5. Cargo slide & stability
    const absError = Math.abs(platformTilt);
    if (absError > lvl.tolerance) {
      const excess = absError - lvl.tolerance;
      cargoSlide += Math.sign(platformTilt) * excess * 1.45 * dt;
      stability = Math.max(0, stability - excess * 2.2 * dt);
    } else {
      // Gently re-center cargo when balanced
      cargoSlide *= Math.pow(0.18, dt);
      stability = Math.min(100, stability + 9 * dt);
    }

    // 6. Collision detection: cart vs lava river
    const lavaSurfaceY = H - 30;
    if (pos.y >= lavaSurfaceY) {
      triggerGameOver("The mining cart plunged directly into the molten lava.");
      return;
    }

    // 7. Collision detection: cart vs active erupting volcanic vents
    for (const v of lvl.vents) {
      const st = getVentStatus(v, elapsed);
      if (st.mode === "erupt" && st.intensity > 0.35) {
        const ventHalfW = 14 + st.intensity * 14;
        const inVentX = Math.abs(pos.x - v.x) < ventHalfW + 22;
        const inVentY = pos.y >= v.targetY - 30 && pos.y <= lavaSurfaceY;
        if (inVentX && inVentY) {
          stability = Math.max(0, stability - 18 * st.intensity * dt);
        }
      }
    }

    if (Math.abs(cargoSlide) >= MAX_CARGO_SLIDE || stability <= 0) {
      cargoSlide = clamp(cargoSlide, -MAX_CARGO_SLIDE, MAX_CARGO_SLIDE);
      triggerGameOver(
        absError > lvl.tolerance
          ? "The platform tilted past its safe angle and the cargo slid off."
          : "Lava vent tremors shook the cargo loose."
      );
    }

    updateHUD();
  }

  // --- Rendering ---
  function drawBackground() {
    // Deep volcanic cavern sky/interior gradient
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#090607");
    grad.addColorStop(0.28, "#140d0c");
    grad.addColorStop(0.62, "#21120e");
    grad.addColorStop(0.88, "#3a160b");
    grad.addColorStop(1, "#5c1d09");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Warm subterranean magma glow radiating from the lower chamber
    const glow = ctx.createRadialGradient(W * 0.56, H + 40, 60, W * 0.56, H - 60, 560);
    glow.addColorStop(0, "rgba(255, 118, 28, 0.34)");
    glow.addColorStop(0.5, "rgba(180, 48, 16, 0.14)");
    glow.addColorStop(1, "rgba(20, 8, 6, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Distant volcanic cave wall silhouettes & underground lava tube arches
    ctx.fillStyle = "#160e0d";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 210);
    ctx.quadraticCurveTo(180, 120, 360, 195);
    ctx.quadraticCurveTo(560, 265, 760, 170);
    ctx.quadraticCurveTo(960, 85, W, 190);
    ctx.lineTo(W, 0);
    ctx.closePath();
    ctx.fill();

    // Recessed lava tube tunnel arches in the midground
    const tubes = [
      { x: 430, y: 270, rx: 110, ry: 75 },
      { x: 870, y: 250, rx: 125, ry: 85 }
    ];
    for (const t of tubes) {
      const tg = ctx.createRadialGradient(t.x, t.y + 15, 12, t.x, t.y, t.rx);
      tg.addColorStop(0, "rgba(255, 130, 32, 0.22)");
      tg.addColorStop(0.55, "rgba(70, 26, 14, 0.35)");
      tg.addColorStop(1, "rgba(15, 9, 8, 0.92)");
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.ellipse(t.x, t.y, t.rx, t.ry, 0, Math.PI, 0, false);
      ctx.lineTo(t.x + t.rx, t.y + 90);
      ctx.lineTo(t.x - t.rx, t.y + 90);
      ctx.closePath();
      ctx.fill();
    }

    // Detailed columnar basalt rock formations on the cave floor/sides
    const pillars = [
      [18, 120, 36], [56, 150, 32], [92, 95, 28],
      [995, 145, 38], [1036, 190, 34], [1074, 120, 42],
      [350, 75, 26], [378, 55, 24], [735, 82, 28], [765, 58, 24]
    ];
    for (const [px, ph, pw] of pillars) {
      const py = H - 24 - ph;
      ctx.fillStyle = "#19110f";
      ctx.fillRect(px, py, pw, ph + 24);
      ctx.fillStyle = "#261a17";
      ctx.fillRect(px, py, pw * 0.38, ph + 24);
      // Warm rim-light facing the lava
      ctx.strokeStyle = "rgba(255, 150, 50, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px, py, pw, ph + 24);
    }

    // Jagged basalt cave ceiling with hanging stalactites
    const stalactites = [
      [35, 62], [82, 42], [130, 84], [195, 48], [260, 96], [330, 54],
      [410, 78], [485, 44], [555, 92], [635, 58], [710, 102], [790, 52],
      [865, 86], [935, 46], [1005, 88], [1075, 58]
    ];
    ctx.fillStyle = "#0e0908";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 38);
    for (let i = stalactites.length - 1; i >= 0; i--) {
      const [sx, sy] = stalactites[i];
      ctx.lineTo(sx + 24, 24);
      ctx.lineTo(sx, sy);
      ctx.lineTo(sx - 24, 24);
    }
    ctx.lineTo(0, 36);
    ctx.closePath();
    ctx.fill();

    // Faint magma rim-light along stalactite tips
    ctx.strokeStyle = "rgba(255, 110, 36, 0.22)";
    ctx.lineWidth = 1.5;
    for (const [sx, sy] of stalactites) {
      ctx.beginPath();
      ctx.moveTo(sx - 12, 34);
      ctx.lineTo(sx, sy);
      ctx.lineTo(sx + 12, 34);
      ctx.stroke();
    }

    // Glowing magma fissures along the dark rock walls
    ctx.strokeStyle = "rgba(255, 105, 28, 0.26)";
    ctx.lineWidth = 2;
    const fissures = [
      [[88, 300], [116, 355], [98, 420], [128, 485]],
      [[1020, 250], [992, 315], [1032, 380], [1002, 460]],
      [[310, 460], [342, 505], [325, 555]]
    ];
    for (const f of fissures) {
      ctx.beginPath();
      ctx.moveTo(f[0][0], f[0][1]);
      for (let i = 1; i < f.length; i++) ctx.lineTo(f[i][0], f[i][1]);
      ctx.stroke();
    }

    // Subtle basalt rock strata lines
    ctx.strokeStyle = "rgba(255, 160, 90, 0.045)";
    ctx.lineWidth = 2;
    for (let y = 95; y < H - 40; y += 82) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= W; x += 140) {
        ctx.lineTo(x, y + Math.sin(x * 0.01 + y) * 14);
      }
      ctx.stroke();
    }

    // Atmospheric orange-yellow lava glow cast onto the cave chamber
    const lavaY = H - 30;
    const chamberGlow = ctx.createLinearGradient(0, lavaY - 90, 0, lavaY + 8);
    chamberGlow.addColorStop(0, "rgba(255, 190, 60, 0)");
    chamberGlow.addColorStop(1, "rgba(255, 120, 28, 0.28)");
    ctx.fillStyle = chamberGlow;
    ctx.fillRect(0, lavaY - 90, W, 98);

    // Molten orange and red lava flowing beneath the basalt platform
    const lavaGrad = ctx.createLinearGradient(0, lavaY - 10, 0, H);
    lavaGrad.addColorStop(0, "#ffe066");
    lavaGrad.addColorStop(0.28, "#ff7b1c");
    lavaGrad.addColorStop(0.65, "#d92d14");
    lavaGrad.addColorStop(1, "#6b1106");
    ctx.fillStyle = lavaGrad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const wave = Math.sin(x * 0.025 + elapsed * 2.4) * 5 + Math.cos(x * 0.06 - elapsed * 1.6) * 2;
      ctx.lineTo(x, lavaY + wave);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Floating embers & volcanic ash particles
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      if (i % 3 === 0) {
        ctx.fillStyle = `rgba(90, 72, 66, ${e.alpha * 0.7})`;
        ctx.fillRect(e.x, e.y, e.r * 1.4, e.r * 0.8);
      } else {
        ctx.fillStyle = `rgba(255, 195, 75, ${e.alpha})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawVents() {
    const lvl = LEVELS[levelIndex];
    for (const v of lvl.vents) {
      const st = getVentStatus(v, elapsed);

      // Vent chimney cone
      ctx.fillStyle = "#261814";
      ctx.beginPath();
      ctx.moveTo(v.x - 28, H - 18);
      ctx.lineTo(v.x - 14, H - 46);
      ctx.lineTo(v.x + 14, H - 46);
      ctx.lineTo(v.x + 28, H - 18);
      ctx.closePath();
      ctx.fill();

      if (st.mode === "warn") {
        // Rising warning smoke plume before eruption
        for (let s = 0; s < 3; s++) {
          const puffT = ((elapsed * 1.4 + s * 0.33) % 1);
          const puffY = H - 52 - puffT * (H - 52 - v.targetY) * 0.65;
          const puffX = v.x + Math.sin(elapsed * 4 + s * 2.1) * 14;
          const puffR = 10 + puffT * 20;
          ctx.fillStyle = `rgba(120, 96, 86, ${(1 - puffT) * (0.28 + st.intensity * 0.3)})`;
          ctx.beginPath();
          ctx.arc(puffX, puffY, puffR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Telegraph glow
        ctx.fillStyle = `rgba(255, 174, 52, ${0.25 + st.intensity * 0.55})`;
        ctx.beginPath();
        ctx.arc(v.x, H - 46, 12 + st.intensity * 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(255, 110, 30, ${0.25 + st.intensity * 0.45})`;
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(v.x, H - 46);
        ctx.lineTo(v.x, v.targetY - 25);
        ctx.stroke();
        ctx.setLineDash([]);

        // Subtle danger label near vent rim
        ctx.fillStyle = `rgba(255, 210, 120, ${0.45 + st.intensity * 0.5})`;
        ctx.font = "800 10px 'Segoe UI', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("VENT", v.x, H - 62);
      } else if (st.mode === "erupt") {
        const g = ctx.createLinearGradient(v.x, H - 46, v.x, v.targetY - 40);
        g.addColorStop(0, "rgba(255, 190, 60, 0.85)");
        g.addColorStop(0.55, "rgba(255, 80, 20, 0.55)");
        g.addColorStop(1, "rgba(255, 80, 20, 0.0)");
        ctx.fillStyle = g;
        const halfW = 12 + st.intensity * 18;
        ctx.beginPath();
        ctx.moveTo(v.x - halfW, H - 46);
        ctx.lineTo(v.x - halfW * 1.4, v.targetY - 40);
        ctx.lineTo(v.x + halfW * 1.4, v.targetY - 40);
        ctx.lineTo(v.x + halfW, H - 46);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Vent droplet particles
    for (const p of ventBursts) {
      ctx.fillStyle = `rgba(255, 180, 60, ${Math.max(0, p.life)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSwitchbackPath() {
    const pts = LEVELS[levelIndex].points;
    if (pts.length < 2) return;

    // Steep rocky support columns under switchback waypoints
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      ctx.fillStyle = "#1a110f";
      ctx.fillRect(p.x - 10, p.y + 6, 20, H - p.y - 26);
      ctx.strokeStyle = "rgba(255, 128, 42, 0.2)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x - 10, p.y + 6, 20, H - p.y - 26);
    }

    // Basalt ledge shadow
    ctx.strokeStyle = "#110b09";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y + 8);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 8);
    ctx.stroke();

    // Basalt rail base
    ctx.strokeStyle = "#4d3931";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    // Glowing guide center line
    ctx.strokeStyle = "rgba(255, 162, 68, 0.55)";
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Start anchor
    ctx.fillStyle = "#ffae34";
    ctx.beginPath();
    ctx.arc(pts[0].x, pts[0].y, 9, 0, Math.PI * 2);
    ctx.fill();

    // Goal beacon
    const end = pts[pts.length - 1];
    ctx.fillStyle = "rgba(69, 209, 182, 0.28)";
    ctx.beginPath();
    ctx.arc(end.x, end.y, 18 + Math.sin(elapsed * 4) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#45d1b6";
    ctx.beginPath();
    ctx.arc(end.x, end.y, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCart() {
    const pos = samplePath(distanceAlongPath);
    const visualTiltRad = (platformTilt * Math.PI) / 180;

    ctx.save();
    ctx.translate(pos.x, pos.y - 10);
    ctx.rotate(visualTiltRad);

    // Mining cart wheels with spokes
    for (const wx of [-22, 22]) {
      ctx.fillStyle = "#1f1714";
      ctx.strokeStyle = "#9c7e70";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(wx, 6, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#ffae34";
      ctx.lineWidth = 1.2;
      const spoke = distanceAlongPath * 0.14;
      ctx.beginPath();
      ctx.moveTo(wx + Math.cos(spoke) * 5, 6 + Math.sin(spoke) * 5);
      ctx.lineTo(wx - Math.cos(spoke) * 5, 6 - Math.sin(spoke) * 5);
      ctx.stroke();
    }

    // Iron & basalt mining cart chassis
    ctx.fillStyle = "#3a2b25";
    ctx.strokeStyle = Math.abs(platformTilt) > LEVELS[levelIndex].tolerance ? "#e03a28" : "#ffae34";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-36, -6);
    ctx.lineTo(36, -6);
    ctx.lineTo(30, 5);
    ctx.lineTo(-30, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Side rails / rivets
    ctx.fillStyle = "#8a6d60";
    for (const rx of [-24, 0, 24]) {
      ctx.beginPath();
      ctx.arc(rx, -1, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cargo crate (slides when tilted excessively)
    if (!cargoFall) {
      ctx.fillStyle = "#d9922b";
      ctx.strokeStyle = "#291810";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cargoSlide - 14, -31, 28, 25, 4);
      ctx.fill();
      ctx.stroke();

      // Strapping & glowing volcanic core inside cargo
      ctx.fillStyle = "#5c3b1e";
      ctx.fillRect(cargoSlide - 14, -22, 28, 4);
      ctx.fillStyle = "#ffe08a";
      ctx.fillRect(cargoSlide - 7, -15, 14, 5);
    }

    ctx.restore();

    // Angle prompt above cart when player needs to align to advance
    if (gameState === STATE.PLAYING && Math.abs(dialAngle - targetAngle) > LEVELS[levelIndex].tolerance) {
      ctx.save();
      ctx.fillStyle = "rgba(18, 12, 10, 0.85)";
      ctx.strokeStyle = "#ffae34";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(pos.x - 56, pos.y - 68, 112, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe08a";
      ctx.font = "700 10px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`ALIGN ${Math.round(targetAngle)}°`, pos.x, pos.y - 53);
      ctx.restore();
    }

    // Falling cargo animation into the lava river below
    if (cargoFall) {
      ctx.save();
      ctx.translate(cargoFall.x, cargoFall.y);
      ctx.rotate(cargoFall.rot);
      ctx.fillStyle = "#d9922b";
      ctx.strokeStyle = "#291810";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-14, -12, 28, 25, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe08a";
      ctx.fillRect(-7, -3, 14, 5);
      ctx.restore();

      // Lava splash ring when cargo hits the molten river
      if (cargoFall.y >= H - 34) {
        ctx.fillStyle = "rgba(255, 224, 102, 0.75)";
        ctx.beginPath();
        ctx.ellipse(cargoFall.x, H - 28, 26, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawInclinometer() {
    const { x, y, r } = DIAL_PANEL;

    ctx.save();
    ctx.translate(x, y);

    // Rotating basalt housing & degree ring
    ctx.save();
    ctx.rotate((dialAngle * Math.PI) / 180);

    ctx.fillStyle = "rgba(22, 16, 14, 0.92)";
    ctx.strokeStyle = Math.abs(platformTilt) > LEVELS[levelIndex].tolerance ? "#e03a28" : "#ff8c3a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, r + 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Carved basalt rim notches so rotation is visually obvious
    ctx.strokeStyle = "rgba(255, 174, 52, 0.35)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r + 5), Math.sin(a) * (r + 5));
      ctx.lineTo(Math.cos(a) * (r + 14), Math.sin(a) * (r + 14));
      ctx.stroke();
    }

    // Degree arc ticks (-35 to +35) rotating with the housing
    for (let deg = -35; deg <= 35; deg += 5) {
      const a = ((deg + 90) * Math.PI) / 180;
      const major = deg % 15 === 0;
      const r1 = r - (major ? 14 : 8);
      const r2 = r;
      ctx.strokeStyle = major ? "#e8d8cc" : "rgba(232, 216, 204, 0.4)";
      ctx.lineWidth = major ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.stroke();
    }

    ctx.restore();

    // Title label
    ctx.fillStyle = "#b39f92";
    ctx.font = "700 10px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BASALT INCLINOMETER", 0, -r + 22);
    ctx.fillStyle = "#ffae34";
    ctx.font = "700 11px 'Segoe UI', sans-serif";
    ctx.fillText(`CUR ${Math.round(dialAngle)}°  |  TGT ${Math.round(targetAngle)}°`, 0, -r + 38);

    // Target safe zone arc
    const tol = LEVELS[levelIndex].tolerance;
    const tStart = ((targetAngle - tol + 90) * Math.PI) / 180;
    const tEnd = ((targetAngle + tol + 90) * Math.PI) / 180;
    ctx.strokeStyle = "rgba(69, 209, 182, 0.7)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, r - 20, tStart, tEnd);
    ctx.stroke();

    // Target pointer triangle
    const tRad = ((targetAngle + 90) * Math.PI) / 180;
    ctx.fillStyle = "#45d1b6";
    ctx.beginPath();
    ctx.arc(Math.cos(tRad) * (r - 20), Math.sin(tRad) * (r - 20), 6, 0, Math.PI * 2);
    ctx.fill();

    // Player dial indicator line
    const dRad = ((dialAngle + 90) * Math.PI) / 180;
    ctx.strokeStyle = "#ffae34";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(dRad) * (r - 6), Math.sin(dRad) * (r - 6));
    ctx.stroke();

    // Hanging plumb-bob
    const pRad = ((plumbAngle + 90) * Math.PI) / 180;
    const bobDist = r - 26;
    const bx = Math.cos(pRad) * bobDist;
    const by = Math.sin(pRad) * bobDist;

    ctx.strokeStyle = "#f5d08a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(bx, by);
    ctx.stroke();

    ctx.fillStyle = Math.abs(platformTilt) > tol ? "#e03a28" : "#ff6b1a";
    ctx.strokeStyle = "#18100c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pivot pin
    ctx.fillStyle = "#f4ece6";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    // Bottom readout + STABLE / UNSTABLE / CRITICAL badge
    const absTilt = Math.abs(platformTilt);
    const statusLabel = absTilt <= tol * 0.65 ? "STABLE" : absTilt <= tol ? "UNSTABLE" : "CRITICAL";
    const statusColor = statusLabel === "STABLE" ? "#45d1b6" : statusLabel === "UNSTABLE" ? "#ffae34" : "#e03a28";

    ctx.fillStyle = "#f4ece6";
    ctx.font = "700 12px 'Segoe UI', sans-serif";
    ctx.fillText(`ERR ${Math.round(platformTilt)}°  •  ω ${Math.round(plumbVel)}°/s`, 0, r + 30);

    ctx.fillStyle = statusColor;
    ctx.font = "800 11px 'Segoe UI', sans-serif";
    ctx.fillText(statusLabel, 0, r + 45);

    ctx.restore();

    // Stability bar under dial
    const barW = 190;
    const barH = 10;
    const barX = x - barW / 2;
    const barY = y + r + 56;
    ctx.fillStyle = "rgba(15, 11, 10, 0.85)";
    ctx.strokeStyle = "#4d3931";
    ctx.lineWidth = 1.5;
    ctx.fillRect(barX, barY, barW, barH);
    ctx.strokeRect(barX, barY, barW, barH);

    const fillW = (stability / 100) * barW;
    ctx.fillStyle = stability > 60 ? "#45d1b6" : stability > 30 ? "#ffae34" : "#e03a28";
    ctx.fillRect(barX, barY, fillW, barH);
  }

  function drawFog() {
    const vis = getCurrentFogVisibility();
    const boost = 1.45 - vis * 0.75;
    for (const f of fogClouds) {
      const g = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.rx);
      g.addColorStop(0, `rgba(180, 155, 140, ${Math.min(0.65, f.alpha * boost)})`);
      g.addColorStop(1, "rgba(180, 155, 140, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTutorialBanner() {
    if (levelIndex !== 0 || gameState !== STATE.PLAYING) return;
    const progress = pathTotalLen > 0 ? distanceAlongPath / pathTotalLen : 0;
    let stepText = "STEP 1: Use A/D, Arrow keys, or drag the dial to match the teal TARGET zone.";
    if (progress > 0.32 && progress <= 0.68) {
      stepText = "STEP 2: Keep the hanging plumb-bob steady as the switchback slope changes.";
    } else if (progress > 0.68) {
      stepText = "STEP 3: Hold SPACE to brake near vents and deliver the cargo to the beacon!";
    }

    ctx.save();
    ctx.fillStyle = "rgba(18, 12, 10, 0.88)";
    ctx.strokeStyle = "rgba(69, 209, 182, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(330, 18, 740, 34, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f4ece6";
    ctx.font = "700 12px 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(stepText, 700, 40);
    ctx.restore();
  }

  function render() {
    ctx.save();
    if (tremor > 0.2) {
      ctx.translate((Math.random() - 0.5) * tremor, (Math.random() - 0.5) * tremor);
    }

    drawBackground();
    drawVents();
    drawSwitchbackPath();
    drawCart();
    drawFog();
    drawInclinometer();
    drawTutorialBanner();

    ctx.restore();
  }

  // --- Main Loop ---
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // --- Events ---
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
    if (e.key === " " || e.key === "w" || e.key === "W") {
      if (gameState === STATE.PLAYING) e.preventDefault();
      keys.brake = true;
      brakeBtn.classList.add("active");
    }
    if ((e.key === "r" || e.key === "R") && gameState !== STATE.MENU) {
      loadLevel(levelIndex);
    }
    if ((e.key === "p" || e.key === "P" || e.key === "Escape") && (gameState === STATE.PLAYING || gameState === "PAUSED")) {
      togglePause();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
    if (e.key === " " || e.key === "w" || e.key === "W") {
      keys.brake = false;
      brakeBtn.classList.remove("active");
    }
  });

  function bindHoldButton(btn, keyName) {
    const down = () => {
      keys[keyName] = true;
      btn.classList.add("active");
    };
    const up = () => {
      keys[keyName] = false;
      btn.classList.remove("active");
    };
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointerleave", up);
    btn.addEventListener("pointercancel", up);
  }

  bindHoldButton(tiltLeftBtn, "left");
  bindHoldButton(tiltRightBtn, "right");
  bindHoldButton(brakeBtn, "brake");

  dialSlider.addEventListener("input", () => {
    dialAngle = clamp(parseFloat(dialSlider.value) || 0, -MAX_DIAL_ANGLE, MAX_DIAL_ANGLE);
  });

  // Direct mouse / touch drag control on the canvas basalt inclinometer
  let draggingDial = false;
  function updateDialFromPointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const cx = (clientX - rect.left) * scaleX;
    const cy = (clientY - rect.top) * scaleY;
    const dx = cx - DIAL_PANEL.x;
    const dy = cy - DIAL_PANEL.y;
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
    dialAngle = clamp(deg, -MAX_DIAL_ANGLE, MAX_DIAL_ANGLE);
    dialSlider.value = dialAngle.toFixed(1);
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (gameState !== STATE.PLAYING) return;
    const rect = canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * (W / rect.width);
    const cy = (e.clientY - rect.top) * (H / rect.height);
    if (Math.hypot(cx - DIAL_PANEL.x, cy - DIAL_PANEL.y) <= DIAL_PANEL.r + 36) {
      draggingDial = true;
      canvas.setPointerCapture(e.pointerId);
      updateDialFromPointer(e.clientX, e.clientY);
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (draggingDial && gameState === STATE.PLAYING) {
      updateDialFromPointer(e.clientX, e.clientY);
    }
  });

  canvas.addEventListener("pointerup", () => { draggingDial = false; });
  canvas.addEventListener("pointercancel", () => { draggingDial = false; });

  startBtn.addEventListener("click", () => {
    totalTime = 0;
    loadLevel(0);
    playTone(320, 0.14, "triangle", 0.08, 480);
  });

  nextBtn.addEventListener("click", () => loadLevel(levelIndex + 1));
  clearRetryBtn.addEventListener("click", () => loadLevel(levelIndex));
  clearMenuBtn.addEventListener("click", () => {
    gameState = STATE.MENU;
    loadLevel(0, true);
    showOverlay(STATE.MENU);
  });
  retryBtn.addEventListener("click", () => loadLevel(levelIndex));
  failMenuBtn.addEventListener("click", () => {
    gameState = STATE.MENU;
    loadLevel(0, true);
    showOverlay(STATE.MENU);
  });
  playAgainBtn.addEventListener("click", () => {
    totalTime = 0;
    loadLevel(0);
  });
  restartBtn.addEventListener("click", () => {
    if (gameState !== STATE.MENU) loadLevel(levelIndex);
  });

  function togglePause() {
    if (gameState === STATE.PLAYING) {
      gameState = "PAUSED";
      showOverlay("PAUSED");
    } else if (gameState === "PAUSED") {
      gameState = STATE.PLAYING;
      showOverlay(null);
    }
  }

  pauseBtn.addEventListener("click", togglePause);
  resumeBtn.addEventListener("click", togglePause);
  pauseRestartBtn.addEventListener("click", () => loadLevel(levelIndex));
  pauseMenuBtn.addEventListener("click", () => {
    gameState = STATE.MENU;
    loadLevel(0, true);
    showOverlay(STATE.MENU);
  });

  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    syncSoundUI();
    if (soundEnabled) playTone(440, 0.08, "triangle", 0.06);
  });

  menuSoundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    syncSoundUI();
    if (soundEnabled) playTone(440, 0.08, "triangle", 0.06);
  });

  levelSelectBtn.addEventListener("click", () => {
    updateLevelSelectUI();
    showOverlay("LEVEL_SELECT");
  });
  howToPlayBtn.addEventListener("click", () => showOverlay("HOW_TO_PLAY"));
  creditsBtn.addEventListener("click", () => showOverlay("CREDITS"));
  levelBackBtn.addEventListener("click", () => showOverlay(STATE.MENU));
  howBackBtn.addEventListener("click", () => showOverlay(STATE.MENU));
  creditsBackBtn.addEventListener("click", () => showOverlay(STATE.MENU));

  levelCards.forEach((card) => {
    card.addEventListener("click", () => {
      const idx = parseInt(card.dataset.level, 10) || 0;
      if (idx > unlockedMax) return;
      totalTime = 0;
      loadLevel(idx);
      playTone(320, 0.14, "triangle", 0.08, 480);
    });
  });

  loadProgress();
  updateLevelSelectUI();
  syncSoundUI();

  // Boot initial preview behind menu
  loadLevel(0, true);
  showOverlay(STATE.MENU);
  requestAnimationFrame(loop);
})();
