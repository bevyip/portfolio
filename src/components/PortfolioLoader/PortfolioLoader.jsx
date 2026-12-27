import React, { useEffect, useRef, useState } from "react";
import { useLoader } from "../../context/LoaderContext";
import "./PortfolioLoader.css";

const IS_DEV = import.meta.env.DEV;

const LOADER_ASSETS = {
  idle: "/pixel-cat/idle-sheet.png",
  run: "/pixel-cat/run-sheet.png",
  pounce: "/pixel-cat/pounce-sheet.png",
  bat: "/pixel-cat/bat-sheet.png",
  poke: "/pixel-cat/poke-sheet.png",
  skid: "/pixel-cat/skid-sheet.png",
  wiggle: "/pixel-cat/wiggle-sheet.png",
  yarn: "/pixel-cat/yarn-ball-sheet.png",
  yarnTile: "/pixel-cat/yarn-string-tile.png",
  grassPlain: "/pixel-cat/grass-plain.png",
  grassSprout: "/pixel-cat/grass-sprout.png",
  grassPlants: "/pixel-cat/grass-plants.png",
};

// Must match PixelCat.jsx grass pattern & tile dimensions pixel-for-pixel!
const GRASS_PAT = [
  "plain",
  "plain",
  "plain",
  "sprout",
  "plain",
  "plain",
  "plants",
  "plain",
  "plain",
  "sprout",
  "plain",
  "plants",
];
const GRASS_META = {
  plain: { key: "grassPlain", w: 24, h: 6 },
  sprout: { key: "grassSprout", w: 23, h: 13 },
  plants: { key: "grassPlants", w: 49, h: 11 },
};
const GRASS_CYCLE_W = GRASS_PAT.reduce((sum, k) => sum + GRASS_META[k].w, 0);

const easeOutQuad = (t) => 1 - Math.pow(1 - t, 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;

function drawCat(ctx, imgs, sheetKey, frameIdx, centerX, groundY, scale) {
  const img = imgs[sheetKey];
  if (!img) return;
  ctx.imageSmoothingEnabled = false;
  const drawSize = 64 * scale;
  const dx = Math.round(centerX - drawSize / 2);
  const dy = Math.round(groundY - 44 * scale);
  ctx.drawImage(img, frameIdx * 64, 0, 64, 64, dx, dy, drawSize, drawSize);
}

function drawCatBox(ctx, imgs, sheetKey, frameIdx, left, top, size) {
  const img = imgs[sheetKey];
  if (!img) return;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    img,
    frameIdx * 64,
    0,
    64,
    64,
    Math.round(left),
    Math.round(top),
    size,
    size,
  );
}

function drawYarnBall(ctx, imgs, frameIdx, centerX, groundY, scale) {
  const img = imgs.yarn;
  if (!img) return;
  ctx.imageSmoothingEnabled = false;
  const sz = 16 * scale;
  const dx = Math.round(centerX - sz / 2);
  const dy = Math.round(groundY - sz);
  ctx.drawImage(img, frameIdx * 16, 0, 16, 16, dx, dy, sz, sz);
}

function drawPixelYarnString(ctx, imgs, endX, groundY, scale, alpha) {
  const tile = imgs.yarnTile;
  if (!tile || endX <= 0 || alpha <= 0.01) return;
  const tw = 64 * scale;
  const th = 8 * scale;
  const y = Math.round(groundY - th);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = false;
  ctx.beginPath();
  ctx.rect(0, y - 4, Math.max(0, Math.round(endX)), th + 8);
  ctx.clip();
  for (let x = 0; x < endX; x += tw) {
    ctx.drawImage(tile, 0, 0, 64, 8, Math.round(x), y, tw, th);
  }
  ctx.restore();
}

function drawContactSpark(ctx, x, y, p, gentle = false) {
  if (p <= 0 || p >= 1) return;
  ctx.save();
  ctx.fillStyle = `rgba(158, 59, 101, ${(1 - p) * (gentle ? 0.75 : 1)})`;
  const r = gentle ? 3 + p * 7 : 4 + p * 12;
  const pts = gentle
    ? [
        [0.6, -0.7],
        [0.85, 0.25],
      ]
    : [
        [-0.7, -0.7],
        [0.9, -0.35],
        [0.7, 0.55],
      ];
  pts.forEach(([cx, cy]) => {
    ctx.fillRect(Math.round(x + cx * r), Math.round(y + cy * r), 3, 3);
  });
  ctx.restore();
}

function drawSkidDust(ctx, x, groundY, p) {
  if (p <= 0 || p >= 1) return;
  ctx.save();
  // Two crisp staggered waves of soft berry-pink & light-pink friction sparks kicking up in front of Boba's braking paws!
  const particles = [
    // [startX, startY, vx, vy, size, delay, rgb]
    [12, -3, 18, -14, 4, 0.0, "213, 113, 155"],
    [20, -6, 26, -18, 4, 0.04, "158, 59, 101"],
    [6, -5, 12, -10, 4, 0.1, "213, 113, 155"],
    [16, -2, 22, -12, 4, 0.22, "158, 59, 101"],
    [10, -4, 15, -16, 2, 0.28, "213, 113, 155"],
  ];
  particles.forEach(([ox, oy, vx, vy, sz, delay, rgb]) => {
    const localP = (p - delay) / (1 - delay);
    if (localP <= 0 || localP >= 1) return;
    const ease = 1 - Math.pow(1 - localP, 2);
    const alpha = Math.sin(localP * Math.PI) * 0.92;
    ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
    const px = Math.round((x + ox + ease * vx) / 2) * 2;
    const py = Math.round((groundY + oy + ease * vy + localP * localP * 6) / 2) * 2;
    ctx.fillRect(px, py, sz, sz);
  });
  ctx.restore();
}

function drawGrassSkidDust(ctx, x, groundY, p) {
  if (p <= 0 || p >= 1) return;
  ctx.save();
  // Crisp staggered waves of grass-green & soft-gray friction flecks kicking up in front of Boba's braking paws!
  const particles = [
    [10, -3, 20, -16, 4, 0.0, "141, 185, 52"],
    [18, -6, 28, -22, 4, 0.04, "130, 154, 77"],
    [6, -5, 14, -12, 4, 0.1, "141, 185, 52"],
    [15, -2, 24, -14, 4, 0.22, "133, 161, 73"],
    [10, -4, 16, -18, 2, 0.28, "152, 152, 152"],
  ];
  particles.forEach(([ox, oy, vx, vy, sz, delay, rgb]) => {
    const localP = (p - delay) / (1 - delay);
    if (localP <= 0 || localP >= 1) return;
    const ease = 1 - Math.pow(1 - localP, 2);
    const alpha = Math.sin(localP * Math.PI) * 0.94;
    ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
    const px = Math.round((x + ox + ease * vx) / 2) * 2;
    const py =
      Math.round((groundY + oy + ease * vy + localP * localP * 8) / 2) * 2;
    ctx.fillRect(px, py, sz, sz);
  });
  ctx.restore();
}

function drawGrassRunPuffs(
  ctx,
  runElapsed,
  runDur,
  startLeft,
  endLeft,
  catSize,
  groundY,
  bandLeft,
) {
  // Lively bursts of pixel grass-green & soft gray flecks kicking up behind Boba's hind paws!
  const stepMs = 110;
  const puffLife = 440;
  const maxSpawn = runDur - 40;
  ctx.save();
  for (let spawnT = 60; spawnT < maxSpawn; spawnT += stepMs) {
    const age = runElapsed - spawnT;
    if (age < 0 || age >= puffLife) continue;
    const p = age / puffLife;
    const uAtSpawn = clamp01(spawnT / runDur);
    const pawX = lerp(startLeft, endLeft, uAtSpawn) + catSize * 0.28;
    if (pawX < bandLeft + 4) continue;

    // 5 crisp pixel-snapped flecks (mostly bright & olive grass greens + 1 soft gray speck)
    const flecks = [
      [-6, -4, -22, -20, 4, 0.0, "141, 185, 52"],
      [-12, -6, -32, -26, 4, 0.04, "130, 154, 77"],
      [-2, -5, -16, -24, 4, 0.08, "141, 185, 52"],
      [-16, -3, -28, -14, 4, 0.14, "133, 161, 73"],
      [-8, -2, -18, -16, 2, 0.18, "152, 152, 152"],
    ];
    flecks.forEach(([ox, oy, vx, vy, sz, delay, rgb]) => {
      const lp = (p - delay) / (1 - delay);
      if (lp <= 0 || lp >= 1) return;
      const ease = 1 - Math.pow(1 - lp, 2);
      const alpha = Math.sin(lp * Math.PI) * 0.96;
      ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      const px = Math.round((pawX + ox + ease * vx) / 2) * 2;
      const py =
        Math.round((groundY + oy + ease * vy + lp * lp * 12) / 2) * 2;
      ctx.fillRect(px, py, sz, sz);
    });
  }
  ctx.restore();
}

function drawFullGrassTiles(
  ctx,
  imgs,
  bandLeft,
  bandRight,
  anchorX,
  groundY,
  scale,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(
    bandLeft,
    groundY - 22 * scale,
    Math.max(0, bandRight - bandLeft),
    26 * scale,
  );
  ctx.clip();

  ctx.imageSmoothingEnabled = false;
  const cyclePx = GRASS_CYCLE_W * scale;
  let startX = anchorX;
  while (startX > bandLeft) startX -= cyclePx;
  let x = startX;
  while (x < bandRight + 40) {
    for (let i = 0; i < GRASS_PAT.length; i += 1) {
      const meta = GRASS_META[GRASS_PAT[i]];
      const im = imgs[meta.key];
      const dw = meta.w * scale;
      const dh = meta.h * scale;
      if (im && x + dw >= bandLeft - 2 && x <= bandRight + 2) {
        ctx.drawImage(im, x, groundY - dh, dw, dh);
      }
      x += dw;
    }
  }
  ctx.restore();
}

function drawStageEdgeFades(
  ctx,
  bandLeft,
  bandRight,
  maskTop,
  maskBottom,
  fadeW,
) {
  const maskH = Math.max(0, maskBottom - maskTop);
  ctx.save();
  const leftGrad = ctx.createLinearGradient(bandLeft, 0, bandLeft + fadeW, 0);
  leftGrad.addColorStop(0, "rgba(250, 250, 250, 1)");
  leftGrad.addColorStop(1, "rgba(250, 250, 250, 0)");
  ctx.fillStyle = leftGrad;
  ctx.fillRect(bandLeft - 1, maskTop, fadeW + 2, maskH);

  const rightGrad = ctx.createLinearGradient(
    bandRight - fadeW,
    0,
    bandRight,
    0,
  );
  rightGrad.addColorStop(0, "rgba(250, 250, 250, 0)");
  rightGrad.addColorStop(1, "rgba(250, 250, 250, 1)");
  ctx.fillStyle = rightGrad;
  ctx.fillRect(bandRight - fadeW - 1, maskTop, fadeW + 2, maskH);
  ctx.restore();
}

function computeTimeline(w, scale) {
  // Scale speed proportionally on wider desktop monitors so run-in/chase feel just as crisp as the preview
  const widthFactor = Math.max(1, Math.min(1.8, w / 680));
  const runPxPerMs = (225 * scale * widthFactor) / 1000;

  const centerX = w * 0.45;
  const nudge1X = centerX + 5 * scale;
  const nudgedX = centerX + 19 * scale;
  const pokeStopX = centerX - 22 * scale;
  const batStopX = nudgedX - 21 * scale;
  const runInStart = -32 * scale;
  // Start skidding MUCH earlier (~20% of viewport width!) with exact velocity-matched friction deceleration!
  const skidDist = Math.min(
    Math.max(110, Math.round(pokeStopX - runInStart - 60)),
    Math.max(140, Math.round(w * 0.21)),
  );
  const skidStartX = Math.max(runInStart + 40, pokeStopX - skidDist);
  const runInDur = Math.max(
    360,
    Math.round((skidStartX - runInStart) / runPxPerMs),
  );
  // Exact easeOutQuad velocity continuity: v0 = 2 * skidDist / skidDur => skidDur = 2 * skidDist / runPxPerMs
  const skidDur = Math.max(460, Math.min(720, Math.round((2 * skidDist) / runPxPerMs)));
  const skidPauseEnd = skidDur + 380; // Single clean pause right after the skid stops (in skid f0)
  const skidRecoverEnd = skidPauseEnd + 130; // Fluid uninterrupted shift through normal all-fours (idle f0, no pause!)
  const skidTransEnd = skidRecoverEnd + 130; // Fluid uninterrupted fold through half-crouch (skid f1) directly into crouch!

  // Beat 1: Calm striped yarn roll-in (Boba starts running in just before the ball settles into center)
  const T_ROLL_END = 1300;
  const T_RUN_IN_START = 950;

  // Beat 2: Long early skid -> pause -> fluid upright+half-crouch fold -> 0.8s crouch -> Poke 1 -> shift & 0.55s crouch -> Poke 2 -> calm skip -> brief pause -> Paw-Bat
  const T_POKE_START = T_RUN_IN_START + runInDur;
  const T_POKE1_CONTACT = T_POKE_START + skidTransEnd + 800;
  const T_POKE2_CONTACT = T_POKE_START + skidTransEnd + 2250;
  const POKE_DUR = skidTransEnd + 3710;

  const T_BAT_START = T_POKE_START + POKE_DUR;
  const T_BAT_CONTACT = T_BAT_START + 200;
  const T_BAT_END = T_BAT_START + 580;

  // Beat 3: Reaction beat (+420ms) -> crouch (520ms) -> 2 slower wiggles (L, R @ 200ms/frame = 800ms) -> 220ms slight coiled freeze -> run off
  const T_POUNCE_START = T_BAT_END + 420;
  const CROUCH_DUR = 520;
  const WIGGLE_DUR = 800;
  const WIGGLE_HOLD_DUR = 220;
  const T_POUNCE_END =
    T_POUNCE_START + CROUCH_DUR + WIGGLE_DUR + WIGGLE_HOLD_DUR;
  const chaseEndX = w + 42 * scale;
  const chaseDur = Math.round((chaseEndX - batStopX) / runPxPerMs);
  const T_CHASE_END = T_POUNCE_END + chaseDur;
  const T_IRIS_START = T_CHASE_END - 20;

  // Beat 4a-4b inside lens layer: full-width grass fade -> Boba runs across -> post-arrival slow soft lens focus -> exact handoff!
  const T_GRASS_IN = 320;
  const T_RUN_START = 320;
  const T_RUN_END = 1670;
  const T_LENS_START = 1750;
  const T_LENS_END = 3080;

  return {
    scale,
    runPxPerMs,
    centerX,
    nudge1X,
    nudgedX,
    skidStartX,
    skidDur,
    skidPauseEnd,
    skidRecoverEnd,
    skidTransEnd,
    pokeStopX,
    batStopX,
    runInStart,
    chaseEndX,
    T_ROLL_END,
    T_RUN_IN_START,
    T_POKE_START,
    T_POKE1_CONTACT,
    T_POKE2_CONTACT,
    POKE_DUR,
    T_BAT_START,
    T_BAT_CONTACT,
    T_BAT_END,
    T_POUNCE_START,
    CROUCH_DUR,
    WIGGLE_DUR,
    WIGGLE_HOLD_DUR,
    T_POUNCE_END,
    T_CHASE_END,
    T_IRIS_START,
    T_GRASS_IN,
    T_RUN_START,
    T_RUN_END,
    T_LENS_START,
    T_LENS_END,
  };
}

export default function PortfolioLoader() {
  const {
    introPhase,
    isLoaderActive,
    replayCount,
    setIntroPhase,
    skipIntro,
    replayIntro,
  } = useLoader();
  const loaderLayerRef = useRef(null);
  const loaderCanvasRef = useRef(null);
  const irisLayerRef = useRef(null);
  const irisCanvasRef = useRef(null);
  const scrubberRef = useRef(null);
  const timeLabelRef = useRef(null);
  const devPlaybackRef = useRef({
    paused: false,
    seekElapsed: null,
    totalDur: 10000,
  });
  const [devPaused, setDevPaused] = useState(false);

  // Escape key skips the loader immediately
  useEffect(() => {
    if (!isLoaderActive) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") skipIntro();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isLoaderActive, skipIntro]);

  useEffect(() => {
    if (!isLoaderActive) return undefined;

    let cancelled = false;
    let rafId = 0;
    let phaseSwitchedToLens = false;
    let handoffFired = false;

    const imgs = {};
    const entries = Object.entries(LOADER_ASSETS);
    let loadedCount = 0;

    const sizeCanvases = () => {
      // Integer DPR + integer 2x sprite scale guarantees every 1px border renders with identical thickness!
      const dpr = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
      const w = window.innerWidth;
      const h = window.innerHeight;
      [loaderCanvasRef.current, irisCanvasRef.current].forEach((c) => {
        if (!c) return;
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
        const ctx = c.getContext("2d");
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      });
    };

    sizeCanvases();
    window.addEventListener("resize", sizeCanvases);

    const startLoop = () => {
      if (cancelled) return;
      let elapsed = 0;
      let lastNow = performance.now();
      devPlaybackRef.current.paused = false;
      devPlaybackRef.current.seekElapsed = null;
      setDevPaused(false);

      const render = (now) => {
        if (cancelled) return;
        const dt = Math.min(50, Math.max(0, now - lastNow));
        lastNow = now;
        if (IS_DEV && devPlaybackRef.current.seekElapsed !== null) {
          elapsed = Math.max(0, devPlaybackRef.current.seekElapsed);
          devPlaybackRef.current.seekElapsed = null;
          handoffFired = false;
        } else if (!IS_DEV || !devPlaybackRef.current.paused) {
          elapsed += dt;
        }

        const w = window.innerWidth;
        const h = window.innerHeight;
        const isMobile = w <= 767;
        // Strict integer scale (2x) so every 1px pixel-art border stays razor-sharp & consistent across all frames!
        const loaderScale = 2;
        const tl = computeTimeline(w, loaderScale);

        const loaderLayer = loaderLayerRef.current;
        const loaderCanvas = loaderCanvasRef.current;
        const irisLayer = irisLayerRef.current;
        const irisCanvas = irisCanvasRef.current;
        if (!loaderLayer || !loaderCanvas || !irisLayer || !irisCanvas) {
          rafId = requestAnimationFrame(render);
          return;
        }

        const lctx = loaderCanvas.getContext("2d");
        const ictx = irisCanvas.getContext("2d");
        const groundY = Math.round(h * 0.54);
        const {
          scale,
          centerX,
          nudge1X,
          nudgedX,
          skidStartX,
          pokeStopX,
          batStopX,
          runInStart,
        } = tl;

        // ===== 1. LOADER LAYER (Beats 1-3 on blank #fafafa) =====
        const loaderOpacity =
          elapsed < tl.T_IRIS_START
            ? 1
            : Math.max(
                0,
                1 - easeOutCubic(clamp01((elapsed - tl.T_IRIS_START) / 240)),
              );
        loaderLayer.style.opacity = loaderOpacity.toFixed(3);
        loaderLayer.style.visibility =
          loaderOpacity <= 0.005 ? "hidden" : "visible";

        if (loaderOpacity > 0.005 && lctx) {
          lctx.clearRect(0, 0, w, h);

          // Yarn ball: calm roll -> Poke 1 tiny nudge -> Poke 2 roll -> full bat offscreen right
          let yarnX = centerX;
          let yarnVisible = true;
          const nudge1Dur = 320;
          const nudge2Dur = 520;
          const kickDur = 960;
          const pxPerEighth = 4.3 * scale;

          if (elapsed < tl.T_ROLL_END) {
            const u = easeOutQuad(elapsed / tl.T_ROLL_END);
            yarnX = lerp(-16 * scale, centerX, u);
          } else if (elapsed < tl.T_POKE1_CONTACT) {
            yarnX = centerX;
          } else if (elapsed < tl.T_POKE1_CONTACT + nudge1Dur) {
            const u = easeOutQuart(
              clamp01((elapsed - tl.T_POKE1_CONTACT) / nudge1Dur),
            );
            yarnX = lerp(centerX, nudge1X, u);
          } else if (elapsed < tl.T_POKE2_CONTACT) {
            yarnX = nudge1X;
          } else if (elapsed < tl.T_POKE2_CONTACT + nudge2Dur) {
            const u = easeOutQuart(
              clamp01((elapsed - tl.T_POKE2_CONTACT) / nudge2Dur),
            );
            yarnX = lerp(nudge1X, nudgedX, u);
          } else if (elapsed < tl.T_BAT_CONTACT) {
            yarnX = nudgedX;
          } else if (elapsed < tl.T_BAT_CONTACT + kickDur) {
            const u = easeOutCubic(
              clamp01((elapsed - tl.T_BAT_CONTACT) / kickDur),
            );
            yarnX = lerp(nudgedX, w + 32 * scale, u);
          } else {
            yarnVisible = false;
            yarnX = w + 32 * scale;
          }
          const yarnFrame =
            Math.floor(Math.max(0, yarnX + 16 * scale) / pxPerEighth) % 8;

          // Unspooling pixel yarn string connected seamlessly underneath the ball
          const stringEndX = Math.min(w, yarnX + 1 * scale);
          drawPixelYarnString(lctx, imgs, stringEndX, groundY, scale, loaderOpacity);

          let bobaX = runInStart;
          const bobaY = groundY;
          let bobaState = "run";
          let bobaFrame = 0;
          let bobaVisible = false;

          if (elapsed >= tl.T_RUN_IN_START && elapsed < tl.T_POKE_START) {
            bobaVisible = true;
            const dtRun = elapsed - tl.T_RUN_IN_START;
            bobaX = Math.min(skidStartX, runInStart + dtRun * tl.runPxPerMs);
            bobaState = "run";
            bobaFrame = Math.floor(dtRun / 46) % 12;
          } else if (elapsed >= tl.T_POKE_START && elapsed < tl.T_BAT_START) {
            bobaVisible = true;
            const kt = elapsed - tl.T_POKE_START;
            const poke2X = pokeStopX + 5 * scale;
            const afterSkid = kt - tl.skidTransEnd;
            if (kt < tl.skidPauseEnd) {
              bobaState = "skid";
              bobaFrame = 0;
              const skidU = easeOutQuad(clamp01(kt / tl.skidDur));
              bobaX = lerp(skidStartX, pokeStopX, skidU);
            } else if (kt < tl.skidRecoverEnd) {
              // Recovers cleanly onto normal upright all-fours before folding into the crouch!
              bobaState = "idle";
              bobaFrame = 0;
              bobaX = pokeStopX;
            } else if (kt < tl.skidTransEnd) {
              // Smooth 1-frame midpoint transition from upright into low crouch!
              bobaState = "skid";
              bobaFrame = 1;
              bobaX = pokeStopX;
            } else if (afterSkid < 800) {
              bobaState = "poke";
              bobaFrame = 0;
              bobaX = pokeStopX;
            } else if (afterSkid < 1100) {
              bobaState = "poke";
              bobaFrame = 1;
              bobaX = pokeStopX;
            } else if (afterSkid < 1700) {
              bobaState = "poke";
              bobaFrame = 0;
              const inchU = easeOutCubic(clamp01((afterSkid - 1420) / 280));
              bobaX = lerp(pokeStopX, poke2X, inchU);
            } else if (afterSkid < 2250) {
              bobaState = "poke";
              bobaFrame = 0;
              bobaX = poke2X;
            } else if (afterSkid < 2570) {
              bobaState = "poke";
              bobaFrame = 1;
              bobaX = poke2X;
            } else if (afterSkid < 2890) {
              bobaState = "poke";
              bobaFrame = 0;
              bobaX = poke2X;
            } else if (afterSkid < 3530) {
              const stepU = easeInOutCubic(clamp01((afterSkid - 2890) / 640));
              bobaState = stepU > 0.08 && stepU < 0.92 ? "run" : "idle";
              bobaFrame =
                bobaState === "run"
                  ? Math.floor((afterSkid - 2890) / 84) % 12
                  : 0;
              bobaX = lerp(poke2X, batStopX, stepU);
            } else {
              bobaState = "idle";
              bobaFrame = 0;
              bobaX = batStopX;
            }
          } else if (elapsed >= tl.T_BAT_START && elapsed < tl.T_BAT_END) {
            bobaVisible = true;
            bobaX = batStopX + 3 * scale;
            bobaState = "bat";
            const bt = elapsed - tl.T_BAT_START;
            bobaFrame = bt < 200 ? 0 : bt < 410 ? 1 : 2;
          } else if (elapsed >= tl.T_BAT_END && elapsed < tl.T_POUNCE_START) {
            bobaVisible = true;
            bobaX = batStopX;
            bobaState = "idle";
            bobaFrame = 0;
          } else if (
            elapsed >= tl.T_POUNCE_START &&
            elapsed < tl.T_POUNCE_END
          ) {
            bobaVisible = true;
            const pt = elapsed - tl.T_POUNCE_START;
            if (pt < tl.CROUCH_DUR) {
              bobaState = "pounce";
              bobaFrame = 0;
              bobaX = batStopX;
            } else if (pt < tl.CROUCH_DUR + tl.WIGGLE_DUR) {
              bobaState = "wiggle";
              bobaX = batStopX;
              const wt = pt - tl.CROUCH_DUR;
              bobaFrame = Math.floor(wt / 200) % 4;
            } else {
              bobaState = "wiggle";
              bobaFrame = 1;
              bobaX = batStopX;
            }
          } else if (
            elapsed >= tl.T_POUNCE_END &&
            elapsed < tl.T_CHASE_END + 140
          ) {
            bobaVisible = true;
            bobaState = "run";
            const dtChase = elapsed - tl.T_POUNCE_END;
            bobaX = batStopX + dtChase * tl.runPxPerMs;
            bobaFrame = (2 + Math.floor(dtChase / 46)) % 12;
          }

          if (yarnVisible) {
            drawYarnBall(lctx, imgs, yarnFrame, yarnX, groundY, scale);
          }
          if (bobaVisible) {
            drawCat(lctx, imgs, bobaState, bobaFrame, bobaX, bobaY, scale);
          }
          if (
            elapsed >= tl.T_POKE_START &&
            elapsed < tl.T_POKE_START + tl.skidDur
          ) {
            drawSkidDust(
              lctx,
              bobaX + 8 * scale,
              groundY,
              (elapsed - tl.T_POKE_START) / tl.skidDur,
            );
          }
          if (
            elapsed >= tl.T_POKE1_CONTACT &&
            elapsed < tl.T_POKE1_CONTACT + 200
          ) {
            drawContactSpark(
              lctx,
              centerX - 2,
              groundY - 5 * scale,
              (elapsed - tl.T_POKE1_CONTACT) / 200,
              true,
            );
          }
          if (
            elapsed >= tl.T_POKE2_CONTACT &&
            elapsed < tl.T_POKE2_CONTACT + 220
          ) {
            drawContactSpark(
              lctx,
              nudge1X - 2,
              groundY - 5 * scale,
              (elapsed - tl.T_POKE2_CONTACT) / 220,
              true,
            );
          }
          if (
            elapsed >= tl.T_BAT_CONTACT &&
            elapsed < tl.T_BAT_CONTACT + 280
          ) {
            drawContactSpark(
              lctx,
              nudgedX + 2,
              groundY - 6 * scale,
              (elapsed - tl.T_BAT_CONTACT) / 280,
              false,
            );
          }
        }

        // ===== 2. BEAT 4a-4b: FULL-WIDTH GRASS RUN-IN -> GRASS SKID -> IDLE -> POST-ARRIVAL SOFT LENS REVEAL =====
        const rt = Math.max(0, elapsed - tl.T_IRIS_START);
        const grassRunDur = isMobile ? 680 : 880;
        const grassSkidDur = 580;
        const grassSkidHold = 100;
        const tGrassSkidStart = tl.T_RUN_START + grassRunDur;
        const tGrassSkidEnd = tGrassSkidStart + grassSkidDur;
        const tGrassIdleStart = tGrassSkidEnd + grassSkidHold;
        const tLensStart = tGrassSkidEnd;
        const tLensEnd = tLensStart + 950;
        // On mobile single-column, the grass already spans the full grid width (no circular lens shrink),
        // so hand off smoothly right after Boba settles into idle instead of waiting out the desktop lens duration.
        const handoffAt = isMobile ? tGrassIdleStart + 260 : tLensEnd;
        const totalDur = tl.T_IRIS_START + handoffAt;

        if (IS_DEV) {
          devPlaybackRef.current.totalDur = totalDur;
          if (scrubberRef.current) {
            scrubberRef.current.max = String(Math.round(totalDur));
            scrubberRef.current.value = String(
              Math.min(Math.round(totalDur), Math.round(elapsed)),
            );
          }
          if (timeLabelRef.current) {
            timeLabelRef.current.textContent = `${(elapsed / 1000).toFixed(2)}s / ${(totalDur / 1000).toFixed(2)}s`;
          }
        }

        if (rt > 0 && !phaseSwitchedToLens) {
          phaseSwitchedToLens = true;
          setIntroPhase("lens");
        } else if (rt <= 0 && phaseSwitchedToLens) {
          phaseSwitchedToLens = false;
          irisLayer.style.visibility = "hidden";
          setIntroPhase("loader");
        }

        if (rt > 0 && rt < handoffAt && ictx) {
          irisLayer.style.visibility = "visible";
          ictx.clearRect(0, 0, w, h);

          // Measure live PixelCat component elements directly for 100% pixel-locked handoff!
          const stageEl = document.querySelector(".home-landing-cat .pixel-cat-scene");
          const groundEl = document.querySelector(".home-landing-cat .pixel-cat-ground");
          const catCanvasEl = document.querySelector(".home-landing-cat .pixel-cat-sprite-img");
          const gridEl = document.querySelector(".home-landing-grid");
          const canvasRect = irisCanvas.getBoundingClientRect();

          const homeScale = isMobile ? 1.75 : 2;
          const homeCatSize = 64 * homeScale;
          const fadeW = 36; // matches .pixel-cat-ground 2.25rem mask-image!

          if (stageEl && groundEl && catCanvasEl) {
            const stageRect = stageEl.getBoundingClientRect();
            const groundRect = groundEl.getBoundingClientRect();
            const catRect = catCanvasEl.getBoundingClientRect();
            const gridRect = gridEl ? gridEl.getBoundingClientRect() : stageRect;

            const targetStageLeft = stageRect.left - canvasRect.left;
            const targetStageRight = stageRect.right - canvasRect.left;
            const targetStageW = stageRect.width || 240;
            const targetGroundY = groundRect.bottom - canvasRect.top;
            const bandLeft = Math.min(
              targetStageLeft,
              gridRect.left - canvasRect.left,
            );
            const targetCatBoxLeft = catRect.left - canvasRect.left;
            const targetCatBoxTop = catRect.top - canvasRect.top;

            // Paint solid #fafafa backdrop behind Beat 4 so page content beneath stays completely hidden until handoff!
            ictx.fillStyle = "#fafafa";
            ictx.fillRect(0, 0, w, h);

            const grassAlpha = easeOutCubic(clamp01(rt / tl.T_GRASS_IN));
            // Clip Beat 4 (Boba, grass, and kick-up flecks) strictly to [bandLeft, targetStageRight] so Boba
            // emerges cleanly through the feathered left edge of the grass instead of appearing in the outer
            // page margin and getting sliced by the edge fade!
            ictx.save();
            ictx.beginPath();
            ictx.rect(
              bandLeft,
              0,
              Math.max(0, targetStageRight - bandLeft),
              h,
            );
            ictx.clip();
            ictx.globalAlpha = grassAlpha;

            const runStartLeft = bandLeft - homeCatSize * 0.72;
            const totalRunDist = Math.max(40, targetCatBoxLeft - runStartLeft);
            // Exact C1 velocity continuity between linear run and easeOutCubic skid:
            // (total - skidDist) / grassRunDur === 3 * skidDist / grassSkidDur
            const grassSkidFrac =
              grassSkidDur / (grassSkidDur + 3 * grassRunDur);
            const skidStartLeft =
              targetCatBoxLeft - totalRunDist * grassSkidFrac;
            const runElapsed = rt - tl.T_RUN_START;
            let curBoxLeft = targetCatBoxLeft;

            if (rt >= tl.T_RUN_START) {
              if (rt < tGrassSkidStart) {
                const runU = clamp01(runElapsed / grassRunDur);
                curBoxLeft = lerp(runStartLeft, skidStartLeft, runU);
                const fi = Math.floor(runElapsed / 46) % 12;
                drawCatBox(
                  ictx,
                  imgs,
                  "run",
                  fi,
                  curBoxLeft,
                  targetCatBoxTop,
                  homeCatSize,
                );
              } else if (rt < tGrassIdleStart) {
                const skidU = easeOutCubic(
                  clamp01((rt - tGrassSkidStart) / grassSkidDur),
                );
                curBoxLeft = lerp(skidStartLeft, targetCatBoxLeft, skidU);
                drawCatBox(
                  ictx,
                  imgs,
                  "skid",
                  0,
                  curBoxLeft,
                  targetCatBoxTop,
                  homeCatSize,
                );
              } else {
                const fi = Math.floor((rt - tGrassIdleStart) / 200) % 4;
                drawCatBox(
                  ictx,
                  imgs,
                  "idle",
                  fi,
                  targetCatBoxLeft,
                  targetCatBoxTop,
                  homeCatSize,
                );
              }
            }

            drawFullGrassTiles(
              ictx,
              imgs,
              bandLeft,
              targetStageRight,
              targetStageLeft,
              targetGroundY,
              homeScale,
            );

            // Draw kicked-up green grass flecks IN FRONT of the grass blades so they pop cleanly!
            if (rt >= tl.T_RUN_START) {
              drawGrassRunPuffs(
                ictx,
                runElapsed,
                grassRunDur,
                runStartLeft,
                skidStartLeft,
                homeCatSize,
                targetGroundY,
                bandLeft,
              );
            }
            // Grass-green & gray braking flecks in front of Boba's paws during the grass skid!
            if (rt >= tGrassSkidStart && rt < tGrassSkidEnd) {
              drawGrassSkidDust(
                ictx,
                curBoxLeft + homeCatSize * 0.5 + 8 * homeScale,
                targetGroundY,
                (rt - tGrassSkidStart) / grassSkidDur,
              );
            }
            ictx.restore();

            // Full-height soft #fafafa edge fades at [bandLeft .. bandLeft+fadeW] and [targetStageRight-fadeW .. targetStageRight]
            // drawn at full opacity outside the grassAlpha group so Boba & grass smoothly feather into the page padding!
            const maskTop = Math.min(
              targetCatBoxTop,
              targetGroundY - 24 * homeScale,
            ) - 16;
            const maskBottom = targetGroundY + 16;
            drawStageEdgeFades(
              ictx,
              bandLeft,
              targetStageRight,
              maskTop,
              maskBottom,
              fadeW,
            );

            // Post-arrival soft-blurry circular lens closing from bandLeft onto targetStageLeft (ZERO right-edge shrinkage!)
            if (rt >= tLensStart && !isMobile) {
              const rawLens = clamp01(
                (rt - tLensStart) / (tLensEnd - tLensStart),
              );
              const lensP = easeOutCubic(rawLens);
              const maskAppear = easeOutCubic(
                clamp01((rt - tLensStart) / 120),
              );

              const endCX = targetStageLeft + targetStageW * 0.6;
              const endCY = targetGroundY - 8 * homeScale;
              const endOuterR = endCX - targetStageLeft;
              const endInnerR = Math.max(40, endOuterR - fadeW);

              // Anchor the starting radius right at bandLeft so shrinking is visible immediately at tLensStart
              const startOuterR = Math.max(endOuterR, endCX - bandLeft);
              const startInnerR = Math.max(endInnerR, startOuterR - fadeW);

              const innerR = lerp(startInnerR, endInnerR, lensP);
              const outerR = lerp(startOuterR, endOuterR, lensP);
              const curCX = endCX;

              ictx.save();
              const grad = ictx.createRadialGradient(
                curCX,
                endCY,
                innerR,
                curCX,
                endCY,
                outerR,
              );
              grad.addColorStop(0.0, "rgba(250, 250, 250, 0)");
              grad.addColorStop(
                0.5,
                `rgba(250, 250, 250, ${(0.5 * maskAppear).toFixed(3)})`,
              );
              grad.addColorStop(
                1.0,
                `rgba(250, 250, 250, ${(1.0 * maskAppear).toFixed(3)})`,
              );
              ictx.fillStyle = grad;
              ictx.fillRect(0, 0, w, h);
              ictx.restore();
            }
          }
        } else if (rt >= handoffAt && !handoffFired) {
          handoffFired = true;
          setIntroPhase("reveal");
          return;
        }

        rafId = requestAnimationFrame(render);
      };

      rafId = requestAnimationFrame(render);
    };

    entries.forEach(([key, src]) => {
      const im = new Image();
      im.onload = () => {
        loadedCount += 1;
        if (loadedCount === entries.length) startLoop();
      };
      im.onerror = () => {
        loadedCount += 1;
        if (loadedCount === entries.length) startLoop();
      };
      im.src = src;
      imgs[key] = im;
    });

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", sizeCanvases);
    };
  }, [isLoaderActive, replayCount, setIntroPhase]);

  const handleDevReplay = () => {
    if (isLoaderActive) {
      devPlaybackRef.current.paused = false;
      devPlaybackRef.current.seekElapsed = 0;
      setDevPaused(false);
    } else {
      replayIntro();
    }
  };

  const handleDevTogglePause = () => {
    const next = !devPlaybackRef.current.paused;
    devPlaybackRef.current.paused = next;
    setDevPaused(next);
  };

  const handleDevScrub = (e) => {
    devPlaybackRef.current.seekElapsed = Number(e.target.value);
  };

  if (!isLoaderActive) {
    if (!IS_DEV) return null;
    return (
      <button
        type="button"
        className="portfolio-loader-dev-replay"
        onClick={handleDevReplay}
      >
        ↻ Replay intro
      </button>
    );
  }

  return (
    <div
      className="portfolio-loader-root"
      role="status"
      aria-label="Loading Beverly Yip portfolio"
      data-phase={introPhase}
    >
      <div
        ref={irisLayerRef}
        className="portfolio-loader-layer portfolio-loader-layer--lens"
        style={{ visibility: "hidden" }}
      >
        <canvas ref={irisCanvasRef} className="portfolio-loader-canvas" />
      </div>

      <div
        ref={loaderLayerRef}
        className="portfolio-loader-layer portfolio-loader-layer--blank"
      >
        <canvas ref={loaderCanvasRef} className="portfolio-loader-canvas" />
      </div>

      {IS_DEV ? (
        <div
          className="portfolio-loader-dev-bar"
          aria-label="Dev intro timeline controls"
        >
          <button
            type="button"
            className="portfolio-loader-dev-btn"
            onClick={handleDevReplay}
            title="Replay from start"
          >
            ↻ Replay
          </button>
          <button
            type="button"
            className="portfolio-loader-dev-btn"
            onClick={handleDevTogglePause}
            title={devPaused ? "Resume" : "Pause"}
          >
            {devPaused ? "▶ Play" : "⏸ Pause"}
          </button>
          <input
            ref={scrubberRef}
            type="range"
            className="portfolio-loader-dev-scrubber"
            min={0}
            max={10000}
            defaultValue={0}
            step={10}
            onChange={handleDevScrub}
            aria-label="Scrub intro timeline"
          />
          <span ref={timeLabelRef} className="portfolio-loader-dev-time">
            0.00s / 0.00s
          </span>
        </div>
      ) : null}

      <button
        type="button"
        className="portfolio-loader-skip"
        onClick={skipIntro}
        aria-label="Skip intro animation"
      >
        skip
      </button>
    </div>
  );
}
