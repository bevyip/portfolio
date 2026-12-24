import { useState, useEffect, useRef, useCallback } from "react";
import "./PixelCat.css";

const SPRITE_SHEETS = {
  idle: "/pixel-cat/idle-sheet.png",
  turn: "/pixel-cat/turn-sheet.png",
  run: "/pixel-cat/run-sheet.png",
  licking: "/pixel-cat/licking-sheet.png",
  loaf: "/pixel-cat/loaf-sheet.png",
  sleep: "/pixel-cat/sleep-sheet.png",
  stretch: "/pixel-cat/stretch-sheet.png",
  purr: "/pixel-cat/purr-sheet.png",
  pounce: "/pixel-cat/pounce-sheet.png",
  playing: "/pixel-cat/playing-sheet.png",
};

const ANIMS = {
  idle: { frames: 4, durations: [200, 200, 200, 200], loopStart: 0 },
  turn: { frames: 3, durations: [40, 45, 40], loopStart: 0 },
  run: { frames: 12, durations: Array(12).fill(42), loopStart: 0 }, // 24 FPS
  licking: { frames: 13, durations: Array(13).fill(170), loopStart: 0 },
  loaf: { frames: 4, durations: [850, 520, 620, 480], loopStart: 0 },
  sleep: { frames: 4, durations: [650, 650, 700, 650], loopStart: 0 },
  stretch: { frames: 4, durations: [280, 680, 260, 240], loopStart: 0 },
  purr: { frames: 4, durations: [320, 380, 380, 320], loopStart: 0 },
  pounce: { frames: 4, durations: [230, 310, 180, 220], loopStart: 0 },
  playing: {
    frames: 9,
    durations: [240, 220, 140, 140, 140, 140, 140, 140, 140],
    loopStart: 2,
  },
};

const CAT_FRAME = 64;
/** Shared crop around every 64x64 sprite frame (paws sit at y=43 -> bottom: 19 rests flush on grass; mirror axis stays x=29). */
const CAT_CROP = { top: 12, right: 12, bottom: 19, left: 6 };
const CAT_WIDTH = CAT_FRAME - CAT_CROP.left - CAT_CROP.right; // 46
const CAT_HEIGHT = CAT_FRAME - CAT_CROP.top - CAT_CROP.bottom; // 33

const DESKTOP_CAT_SCALE = 2;
const MOBILE_CAT_SCALE = 1.75;
const MOBILE_CAT_MQL = "(max-width: 767px)";

/** Logical pixels per second (multiplied by scale & dt so 60Hz and 120Hz match). */
const RUN_SPEED = 120;
const RUN_ARRIVAL_THRESHOLD = 4;
const POUNCE_MIN_DIST = 56;
const POUNCE_CHANCE = 0.5;
const POUNCE_LAND_TRANSITION_MS = 120;
const TURN_DEADZONE_PX = 24;
const TURN_COOLDOWN_MS = 120;

/** Unified idle behavior scheduler timings (ms). */
const INITIAL_IDLE_DELAY_MIN = 5500;
const INITIAL_IDLE_DELAY_MAX = 9500;
const IDLE_BEHAVIOR_MIN = 7000;
const IDLE_BEHAVIOR_MAX = 15000;
const LICK_DURATION = 2210;
const PLAY_DURATION = 3400;
const LOAF_SHORT_DURATION = 5200;
const LOAF_BEFORE_SLEEP_DURATION = 4800;
const SLEEP_DURATION = 6500;
const ZZZ_INTERVAL_MS = 950;
const PURR_LOOPS_ON_PET = 2;

const BUBBLE_HOLD_MS = 1400;
const BUBBLE_FADE_MS = 600;
const TYPE_MS = 38;
const INTRO_MESSAGE = "Play with Boba?";
const CURSOR_PING_SIZE = 48; // 2x scale for 3-line cursor.png

const BUSY_STATES = new Set(["licking", "playing", "loaf", "sleep", "stretch"]);
const TIMED_STATE_DEFAULTS = {
  loaf: LOAF_SHORT_DURATION,
  sleep: SLEEP_DURATION,
  licking: LICK_DURATION,
  playing: PLAY_DURATION,
};

const GRASS_TILES = {
  plain: { src: "/pixel-cat/grass-plain.png", w: 24, h: 6 },
  sprout: { src: "/pixel-cat/grass-sprout.png", w: 23, h: 13 },
  plants: { src: "/pixel-cat/grass-plants.png", w: 49, h: 11 },
};

const GRASS_PATTERN = [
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

const GENERAL_REFUSE_MESSAGES = [
  "Boba doesn't seem to want to play right now...",
  "Boba does what he wants.",
  "I think Boba needs more love to play...",
  "meow",
  "Nothing happened...",
  "Boba ignored you.",
  "Boba is in his own world right now.",
];

const REFUSE_MESSAGES_BY_STATE = {
  sleep: [
    "shhh... Boba is napping.",
    "Boba is dreaming of treats...",
    "zZz... Boba ignored you.",
    "Boba is fast asleep.",
  ],
  loaf: [
    "Boba is busy being a loaf.",
    "Too cozy to move right now...",
    ...GENERAL_REFUSE_MESSAGES,
  ],
  playing: [
    "Boba is locked in on the yarn!",
    "Too busy batting yarn...",
    ...GENERAL_REFUSE_MESSAGES,
  ],
  licking: [
    "Boba is mid-bath right now...",
    "Clean paws first.",
    ...GENERAL_REFUSE_MESSAGES,
  ],
  stretch: [
    "Biiig stretch first...",
    ...GENERAL_REFUSE_MESSAGES,
  ],
};

const LOVE_MESSAGES = [
  "Boba loves to be pet!",
  "prrrrrrr....",
  "Boba is very happy!",
  "Boba purrs softly...",
  'Boba says "meow I love you!"',
  "Boba's tail goes swish swish!",
];

const SLEEP_LOVE_MESSAGES = [
  "Boba purrs in his sleep...",
  "zZz... prrrrrrr...",
  "Boba is having sweet dreams...",
];

const LOAF_LOVE_MESSAGES = [
  "Boba is a very happy loaf!",
  "Boba purrs softly...",
  "prrrrrrr....",
  "Boba loves to be pet!",
];

/** Scale grows the sprite from its bottom-center, so the visual box hangs past `left`. */
function getCatBounds(containerWidth, scale) {
  const inset = ((scale - 1) * CAT_WIDTH) / 2;
  const edgePad = Math.min(12, Math.max(0, containerWidth * 0.03));
  const minX = inset + edgePad;
  const maxX = Math.max(minX, containerWidth - CAT_WIDTH - inset - edgePad);
  return { minX, maxX };
}

function PixelCatBubble({
  text,
  id,
  durationMs,
  persistent,
  onTypingComplete,
}) {
  const [charIndex, setCharIndex] = useState(0);
  const typeIntervalRef = useRef(null);
  const onTypingCompleteRef = useRef(onTypingComplete);

  onTypingCompleteRef.current = onTypingComplete;

  useEffect(() => {
    setCharIndex(0);
    let i = 0;
    typeIntervalRef.current = window.setInterval(() => {
      i += 1;
      setCharIndex(i);
      if (i >= text.length && typeIntervalRef.current) {
        window.clearInterval(typeIntervalRef.current);
        typeIntervalRef.current = null;
        onTypingCompleteRef.current?.();
      }
    }, TYPE_MS);

    return () => {
      if (typeIntervalRef.current) {
        window.clearInterval(typeIntervalRef.current);
        typeIntervalRef.current = null;
      }
    };
  }, [text, id]);

  return (
    <p
      className={`pixel-cat-bubble${persistent ? " pixel-cat-bubble--persistent" : ""}`}
      style={persistent ? undefined : { animationDuration: `${durationMs}ms` }}
      aria-hidden="true"
    >
      {text.slice(0, charIndex)}
    </p>
  );
}

export default function PixelCat({ deferIntroBubble = false }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef({});
  const imagesReadyRef = useRef(false);

  const [catPos, setCatPos] = useState(0);
  const [state, setState] = useState("idle");
  const [facingLeft, setFacingLeft] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState([]);
  const [floatingZzz, setFloatingZzz] = useState([]);
  const [cursorPings, setCursorPings] = useState([]);
  const [bubbleMessage, setBubbleMessage] = useState(null);
  const [showIntroBubble, setShowIntroBubble] = useState(true);
  const [catScale, setCatScale] = useState(DESKTOP_CAT_SCALE);

  const targetXRef = useRef(null);
  const pendingRunAfterPounceRef = useRef(false);
  const purrLoopsLeftRef = useRef(0);
  const oneShotNextRef = useRef(null);
  const turnTargetFacingRef = useRef(null);
  const lastTurnEndRef = useRef(0);

  const mousePosRef = useRef({ x: -9999, y: -9999 });
  const containerRectRef = useRef({ left: 0, top: 0, width: 0 });
  const catPosRef = useRef(catPos);
  const posRatioRef = useRef(0.5);
  const stateRef = useRef(state);
  const facingLeftRef = useRef(facingLeft);
  const frameIdxRef = useRef(0);
  const lastFrameTickRef = useRef(0);
  const prevRafRef = useRef(0);
  const lastZzzRef = useRef(0);
  const lastIdleFacingRef = useRef(null);
  const initialPositionSetRef = useRef(false);

  const nextIdleTriggerAtRef = useRef(null);
  const stateEndsAtRef = useRef(null);
  const nextTimedStateRef = useRef(null);
  const hasRunInitialIdleRef = useRef(false);

  const bubbleTimerRef = useRef(null);
  const bubbleMessageRef = useRef(null);
  const bubbleTypingCompleteRef = useRef(true);
  const showIntroBubbleRef = useRef(true);
  const deferIntroBubbleRef = useRef(deferIntroBubble);
  deferIntroBubbleRef.current = deferIntroBubble;
  const fxIdRef = useRef(0);

  const catMetricsRef = useRef({
    scale: DESKTOP_CAT_SCALE,
  });

  catPosRef.current = catPos;
  stateRef.current = state;
  facingLeftRef.current = facingLeft;
  bubbleMessageRef.current = bubbleMessage;
  showIntroBubbleRef.current = showIntroBubble;

  const nextFxId = () => {
    fxIdRef.current += 1;
    return fxIdRef.current;
  };

  const clearBehaviorTimers = useCallback(() => {
    nextIdleTriggerAtRef.current = null;
    stateEndsAtRef.current = null;
    nextTimedStateRef.current = null;
  }, []);

  const enterState = useCallback((nextState, startFrame = 0) => {
    stateRef.current = nextState;
    frameIdxRef.current = startFrame;
    lastFrameTickRef.current = performance.now();
    setState(nextState);
  }, []);

  const dismissIntroBubble = useCallback(() => {
    if (!showIntroBubbleRef.current) return false;
    showIntroBubbleRef.current = false;
    setShowIntroBubble(false);
    return true;
  }, []);

  const updatePosWithRatio = useCallback((nextX, width, scale) => {
    const { minX, maxX } = getCatBounds(width, scale);
    const clamped = Math.max(minX, Math.min(maxX, nextX));
    const span = maxX - minX;
    posRatioRef.current = span > 0 ? (clamped - minX) / span : 0.5;
    catPosRef.current = clamped;
    setCatPos(clamped);
    return clamped;
  }, []);

  const updateRect = useCallback(() => {
    if (!containerRef.current) return;
    const r = containerRef.current.getBoundingClientRect();
    containerRectRef.current = { left: r.left, top: r.top, width: r.width };
  }, []);

  const reclampToContainer = useCallback(() => {
    updateRect();
    const { width } = containerRectRef.current;
    if (width <= 0) return;
    const { scale } = catMetricsRef.current;
    const { minX, maxX } = getCatBounds(width, scale);

    if (!initialPositionSetRef.current) {
      const center = (minX + maxX) / 2;
      posRatioRef.current = 0.5;
      catPosRef.current = center;
      setCatPos(center);
      initialPositionSetRef.current = true;
      return;
    }

    const mapped = minX + posRatioRef.current * (maxX - minX);
    catPosRef.current = mapped;
    setCatPos(mapped);

    if (targetXRef.current != null) {
      targetXRef.current = Math.max(minX, Math.min(maxX, targetXRef.current));
    }
  }, [updateRect]);

  // Preload all 9 sprite sheets once
  useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(SPRITE_SHEETS);
    let loaded = 0;

    entries.forEach(([key, src]) => {
      const img = new Image();
      img.onload = () => {
        if (cancelled) return;
        imagesRef.current[key] = img;
        loaded += 1;
        if (loaded === entries.length) {
          imagesReadyRef.current = true;
        }
      };
      img.src = src;
      imagesRef.current[key] = img;
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Responsive scale sync (desktop 2x, mobile 1.75x) + smooth re-clamp
  const syncCatMetrics = useCallback(() => {
    const scale = window.matchMedia(MOBILE_CAT_MQL).matches
      ? MOBILE_CAT_SCALE
      : DESKTOP_CAT_SCALE;
    catMetricsRef.current = { scale };
    setCatScale(scale);
    reclampToContainer();
  }, [reclampToContainer]);

  useEffect(() => {
    syncCatMetrics();
    const mql = window.matchMedia(MOBILE_CAT_MQL);
    const handleChange = () => syncCatMetrics();
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, [syncCatMetrics]);

  // Observe container resize & scroll (keeps containerRectRef fresh without reading layout in RAF)
  useEffect(() => {
    reclampToContainer();
    const ro = new ResizeObserver(() => reclampToContainer());
    if (containerRef.current) ro.observe(containerRef.current);

    const handleScrollOrResize = () => updateRect();
    window.addEventListener("scroll", handleScrollOrResize, { passive: true });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", handleScrollOrResize);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [reclampToContainer, updateRect]);

  // Unified RAF-driven idle behavior scheduler (self-healing across HMR and turns; clicking never resets sleep)
  const scheduleNextIdleBehavior = useCallback(() => {
    stateEndsAtRef.current = null;
    nextTimedStateRef.current = null;
    const min = hasRunInitialIdleRef.current
      ? IDLE_BEHAVIOR_MIN
      : INITIAL_IDLE_DELAY_MIN;
    const max = hasRunInitialIdleRef.current
      ? IDLE_BEHAVIOR_MAX
      : INITIAL_IDLE_DELAY_MAX;
    const delay = min + Math.random() * (max - min);
    hasRunInitialIdleRef.current = true;
    nextIdleTriggerAtRef.current = performance.now() + delay;
  }, []);

  const triggerRandomIdleBehavior = useCallback(
    (now) => {
      nextIdleTriggerAtRef.current = null;
      const roll = Math.random();
      if (roll < 0.3) {
        // Cozy nap cycle: animated loaf -> curled sleep (+ zZz) -> wake-up stretch -> idle
        enterState("loaf");
        stateEndsAtRef.current = now + LOAF_BEFORE_SLEEP_DURATION;
        nextTimedStateRef.current = "sleep";
      } else if (roll < 0.55) {
        // Grooming / paw-licking
        enterState("licking");
        stateEndsAtRef.current = now + LICK_DURATION;
        nextTimedStateRef.current = "idle";
      } else if (roll < 0.8) {
        // Yarn play
        enterState("playing");
        stateEndsAtRef.current = now + PLAY_DURATION;
        nextTimedStateRef.current = "idle";
      } else if (roll < 0.92) {
        // Short loaf
        enterState("loaf");
        stateEndsAtRef.current = now + LOAF_SHORT_DURATION;
        nextTimedStateRef.current = "idle";
      } else {
        // Standalone stretch
        oneShotNextRef.current = "idle";
        enterState("stretch");
      }
    },
    [enterState],
  );

  useEffect(() => {
    if (stateRef.current === "idle" && nextIdleTriggerAtRef.current == null) {
      scheduleNextIdleBehavior();
    }
  }, [scheduleNextIdleBehavior]);

  // Track cursor for idle head-turning
  useEffect(() => {
    const handleMouseMove = (e) => {
      mousePosRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const spawnZzz = useCallback(() => {
    const id = nextFxId();
    const { scale } = catMetricsRef.current;
    const catCenterX = catPosRef.current + CAT_WIDTH / 2;
    const xOffset = (facingLeftRef.current ? -10 : 10) * scale;
    const char = Math.random() > 0.5 ? "z" : "Z";
    setFloatingZzz((prev) => [...prev, { id, x: catCenterX + xOffset, char }]);
    setTimeout(() => {
      setFloatingZzz((prev) => prev.filter((z) => z.id !== id));
    }, 1700);
  }, []);

  // Main dt-normalized animation & movement loop
  useEffect(() => {
    const nowInit = performance.now();
    prevRafRef.current = nowInit;
    lastFrameTickRef.current = nowInit;

    const loop = (now) => {
      const dtSec = Math.min(0.05, Math.max(0, (now - prevRafRef.current) / 1000));
      prevRafRef.current = now;

      const curState = stateRef.current;
      const rect = containerRectRef.current;
      const { scale } = catMetricsRef.current;
      const targetX = targetXRef.current;

      // While first-visit loader is active, keep Boba parked cleanly in idle (facing right)
      // so handoff lands on live idle instead of a mid-nap or mid-lick state!
      if (deferIntroBubbleRef.current) {
        if (stateRef.current !== "idle") {
          enterState("idle", 0);
        }
        facingLeftRef.current = false;
        nextIdleTriggerAtRef.current = null;
        stateEndsAtRef.current = null;
        nextTimedStateRef.current = null;
      } else if (curState in TIMED_STATE_DEFAULTS) {
        if (stateEndsAtRef.current == null) {
          stateEndsAtRef.current = now + TIMED_STATE_DEFAULTS[curState];
          nextTimedStateRef.current = curState === "sleep" ? "stretch" : "idle";
        } else if (now >= stateEndsAtRef.current) {
          const next = nextTimedStateRef.current || "idle";
          stateEndsAtRef.current = null;
          nextTimedStateRef.current = null;
          if (next === "sleep") {
            enterState("sleep");
            stateEndsAtRef.current = now + SLEEP_DURATION;
            nextTimedStateRef.current = "stretch";
            lastZzzRef.current = now - 400;
          } else if (next === "stretch") {
            oneShotNextRef.current = "idle";
            enterState("stretch");
          } else {
            enterState("idle");
            scheduleNextIdleBehavior();
          }
        }
      } else if (curState === "idle" && targetX == null) {
        if (nextIdleTriggerAtRef.current == null) {
          scheduleNextIdleBehavior();
        } else if (now >= nextIdleTriggerAtRef.current) {
          triggerRandomIdleBehavior(now);
        }
      }

      const activeMoveState = stateRef.current;

      // 1. Horizontal movement (dt-normalized constant speed)
      if (targetX != null) {
        const current = catPosRef.current;
        const dx = targetX - current;
        const dist = Math.abs(dx);
        const dir = Math.sign(dx);

        if (activeMoveState === "run") {
          const step = RUN_SPEED * scale * dtSec;
          if (dist <= Math.max(RUN_ARRIVAL_THRESHOLD, step)) {
            updatePosWithRatio(targetX, rect.width, scale);
            targetXRef.current = null;
            enterState("idle");
            scheduleNextIdleBehavior();
          } else {
            updatePosWithRatio(current + dir * step, rect.width, scale);
            facingLeftRef.current = dx < 0;
            setFacingLeft(dx < 0);
          }
        } else if (activeMoveState === "pounce") {
          if (frameIdxRef.current === 2) {
            const step = RUN_SPEED * scale * dtSec;
            updatePosWithRatio(current + dir * Math.min(dist, step), rect.width, scale);
          } else if (
            frameIdxRef.current === 3 &&
            pendingRunAfterPounceRef.current
          ) {
            const step = RUN_SPEED * 0.85 * scale * dtSec;
            updatePosWithRatio(current + dir * Math.min(dist, step), rect.width, scale);
          }
        }
      } else if (activeMoveState === "idle") {
        const hasMouse = mousePosRef.current.x > -9000;
        if (hasMouse && now - lastTurnEndRef.current >= TURN_COOLDOWN_MS) {
          const catCenterX = catPosRef.current + CAT_WIDTH / 2;
          const mouseLocalX = mousePosRef.current.x - rect.left;
          const dxMouse = mouseLocalX - catCenterX;
          if (facingLeftRef.current && dxMouse > TURN_DEADZONE_PX) {
            // Smooth 3-frame turnaround: Left -> Front -> Right
            turnTargetFacingRef.current = false;
            enterState("turn", 0);
          } else if (!facingLeftRef.current && dxMouse < -TURN_DEADZONE_PX) {
            // Smooth 3-frame turnaround: Right -> Front -> Left
            turnTargetFacingRef.current = true;
            enterState("turn", 0);
          }
        }
      }

      // 2. Advance sprite sheet frame
      const activeStateNow = stateRef.current;
      const activeAnim = ANIMS[activeStateNow];
      let dur = activeAnim.durations[frameIdxRef.current] ?? 200;
      if (
        activeStateNow === "pounce" &&
        frameIdxRef.current === 3 &&
        pendingRunAfterPounceRef.current
      ) {
        dur = POUNCE_LAND_TRANSITION_MS;
      }

      if (now - lastFrameTickRef.current >= dur) {
        lastFrameTickRef.current = now;
        frameIdxRef.current += 1;

        if (frameIdxRef.current >= activeAnim.frames) {
          if (activeStateNow === "pounce" && pendingRunAfterPounceRef.current) {
            pendingRunAfterPounceRef.current = false;
            if (
              targetXRef.current != null &&
              Math.abs(targetXRef.current - catPosRef.current) > RUN_ARRIVAL_THRESHOLD
            ) {
              // Enter 12-frame gallop on coiled frame index 1 for zero pose pop
              enterState("run", 1);
            } else {
              targetXRef.current = null;
              enterState("idle");
              scheduleNextIdleBehavior();
            }
          } else if (activeStateNow === "turn") {
            if (turnTargetFacingRef.current != null) {
              const nextFacing = turnTargetFacingRef.current;
              turnTargetFacingRef.current = null;
              facingLeftRef.current = nextFacing;
              lastIdleFacingRef.current = nextFacing;
              setFacingLeft(nextFacing);
            }
            lastTurnEndRef.current = now;
            enterState("idle", 0);
          } else if (activeStateNow === "stretch" && oneShotNextRef.current) {
            const next = oneShotNextRef.current;
            oneShotNextRef.current = null;
            enterState(next);
            if (next === "idle") scheduleNextIdleBehavior();
          } else if (activeStateNow === "purr") {
            purrLoopsLeftRef.current -= 1;
            if (purrLoopsLeftRef.current <= 0) {
              enterState("idle");
              scheduleNextIdleBehavior();
            } else {
              frameIdxRef.current = 0;
            }
          } else {
            frameIdxRef.current = activeAnim.loopStart;
          }
        }
      }

      // 3. Sleep zZz particles
      if (
        stateRef.current === "sleep" &&
        now - lastZzzRef.current >= ZZZ_INTERVAL_MS
      ) {
        lastZzzRef.current = now;
        spawnZzz();
      }

      // 4. Draw crisp 64x64 frame onto canvas (flip synchronously here so state+facing never desync by 1 frame!)
      const canvas = canvasRef.current;
      const sheet = imagesRef.current[stateRef.current];
      if (canvas && sheet && sheet.complete && sheet.naturalWidth > 0) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.imageSmoothingEnabled = false;
          ctx.clearRect(0, 0, CAT_FRAME, CAT_FRAME);
          const fi = Math.min(
            frameIdxRef.current,
            ANIMS[stateRef.current].frames - 1,
          );
          ctx.save();
          if (facingLeftRef.current) {
            // Mirror around crop horizontal center (CAT_CROP.left + CAT_WIDTH / 2 = 29 -> 2*29 = 58)
            const mirrorAxis2 = (CAT_CROP.left + CAT_WIDTH / 2) * 2;
            ctx.translate(mirrorAxis2, 0);
            ctx.scale(-1, 1);
          }
          ctx.drawImage(
            sheet,
            fi * CAT_FRAME,
            0,
            CAT_FRAME,
            CAT_FRAME,
            0,
            0,
            CAT_FRAME,
            CAT_FRAME,
          );
          ctx.restore();
        }
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    const animFrameRef = { current: requestAnimationFrame(loop) };
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [
    enterState,
    scheduleNextIdleBehavior,
    spawnZzz,
    triggerRandomIdleBehavior,
    updatePosWithRatio,
  ]);

  const handleBubbleTypingComplete = useCallback(() => {
    bubbleTypingCompleteRef.current = true;
  }, []);

  const showBubble = useCallback((messages) => {
    if (showIntroBubbleRef.current) return;
    if (bubbleMessageRef.current && !bubbleTypingCompleteRef.current) {
      return;
    }

    const text = messages[Math.floor(Math.random() * messages.length)];
    const id = nextFxId();
    const durationMs = text.length * TYPE_MS + BUBBLE_HOLD_MS + BUBBLE_FADE_MS;
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    bubbleTypingCompleteRef.current = false;
    setBubbleMessage({ text, id, durationMs });
    bubbleTimerRef.current = setTimeout(() => {
      setBubbleMessage(null);
      bubbleTypingCompleteRef.current = true;
      bubbleTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  const showCursorAtTap = useCallback(
    (clientX, clientY) => {
      updateRect();
      const rect = containerRectRef.current;
      const localX = clientX - rect.left;
      const localY = clientY - (rect.top ?? 0);
      const catCenterX = catPosRef.current + CAT_WIDTH / 2;
      const tapIsRightOfCat = localX > catCenterX;
      const id = nextFxId();
      setCursorPings((prev) => [
        ...prev,
        { id, x: localX, y: localY, flip: tapIsRightOfCat },
      ]);
      setTimeout(() => {
        setCursorPings((p) => p.filter((c) => c.id !== id));
      }, 800);
    },
    [updateRect],
  );

  const spawnHeart = useCallback(() => {
    const catCenterX = catPosRef.current + CAT_WIDTH / 2;
    const id = nextFxId();
    setFloatingHearts((prev) => [...prev, { id, x: catCenterX }]);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== id));
    }, 1100);
  }, []);

  const handlePetClick = useCallback(
    (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      dismissIntroBubble();
      spawnHeart();

      const cur = stateRef.current;

      // Option A: stay cozy when loafing or sleeping
      if (cur === "sleep") {
        showBubble(SLEEP_LOVE_MESSAGES);
        return;
      }
      if (cur === "loaf") {
        showBubble(LOAF_LOVE_MESSAGES);
        return;
      }

      showBubble(LOVE_MESSAGES);

      // Trigger Sitting Purr when idle, turning, running, or already purring
      if (cur === "idle" || cur === "turn" || cur === "run" || cur === "purr") {
        clearBehaviorTimers();
        targetXRef.current = null;
        pendingRunAfterPounceRef.current = false;
        oneShotNextRef.current = null;
        turnTargetFacingRef.current = null;
        purrLoopsLeftRef.current = PURR_LOOPS_ON_PET;
        if (cur !== "purr") {
          enterState("purr");
        }
      }
    },
    [clearBehaviorTimers, dismissIntroBubble, enterState, showBubble, spawnHeart],
  );

  const handleSceneTap = useCallback(
    (clientX, clientY, targetEl) => {
      dismissIntroBubble();

      const isPetTap =
        targetEl && targetEl.closest && targetEl.closest(".pixel-cat-sprite");
      if (isPetTap) {
        handlePetClick();
        return;
      }

      showCursorAtTap(clientX, clientY);

      const cur = stateRef.current;
      if (BUSY_STATES.has(cur)) {
        const pool = REFUSE_MESSAGES_BY_STATE[cur] || GENERAL_REFUSE_MESSAGES;
        showBubble(pool);
        return;
      }

      updateRect();
      const rect = containerRectRef.current;
      const localX = clientX - rect.left;
      const { scale } = catMetricsRef.current;
      const { minX, maxX } = getCatBounds(rect.width, scale);
      const catLeft = localX - CAT_WIDTH / 2;
      const clamped = Math.max(minX, Math.min(maxX, catLeft));

      clearBehaviorTimers();
      purrLoopsLeftRef.current = 0;
      oneShotNextRef.current = null;
      turnTargetFacingRef.current = null;
      targetXRef.current = clamped;
      const nextFaceLeft = clamped < catPosRef.current;
      facingLeftRef.current = nextFaceLeft;
      setFacingLeft(nextFaceLeft);

      // If already mid-pounce or mid-run, smoothly retarget without restarting pounce
      if (cur === "pounce") {
        pendingRunAfterPounceRef.current = true;
        return;
      }
      if (cur === "run") {
        return;
      }

      const dist = Math.abs(clamped - catPosRef.current);
      if (dist > POUNCE_MIN_DIST && Math.random() < POUNCE_CHANCE) {
        pendingRunAfterPounceRef.current = true;
        enterState("pounce");
      } else {
        pendingRunAfterPounceRef.current = false;
        enterState("run");
      }
    },
    [
      clearBehaviorTimers,
      dismissIntroBubble,
      enterState,
      handlePetClick,
      showBubble,
      showCursorAtTap,
      updateRect,
    ],
  );

  const handlePointerUp = (e) => {
    // Ignore non-primary mouse buttons (e.g. right click)
    if (e.pointerType === "mouse" && e.button !== 0) return;
    handleSceneTap(e.clientX, e.clientY, e.target);
  };

  return (
    <div
      ref={containerRef}
      className="pixel-cat-scene"
      onPointerUp={handlePointerUp}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          updateRect();
          const r = containerRectRef.current;
          const randX = r.left + r.width * (0.2 + Math.random() * 0.6);
          const midY = (r.top ?? 0) + 90;
          handleSceneTap(randX, midY, null);
        }
      }}
      aria-label="Pixel cat Boba: tap anywhere to move Boba, tap Boba to pet"
    >
      {!deferIntroBubble && showIntroBubble && (
        <PixelCatBubble
          key="intro"
          id="intro"
          text={INTRO_MESSAGE}
          persistent
        />
      )}

      {!showIntroBubble && bubbleMessage && (
        <PixelCatBubble
          key={bubbleMessage.id}
          id={bubbleMessage.id}
          text={bubbleMessage.text}
          durationMs={bubbleMessage.durationMs}
          onTypingComplete={handleBubbleTypingComplete}
        />
      )}

      {floatingHearts.map((h) => (
        <img
          key={h.id}
          src="/pixel-cat/pixel-heart.png"
          alt=""
          className="pixel-cat-floating-heart"
          style={{
            left: h.x,
            width: 24,
            height: 24,
          }}
          draggable={false}
        />
      ))}

      {floatingZzz.map((z) => (
        <span
          key={z.id}
          className="pixel-cat-zzz"
          style={{ left: z.x }}
          aria-hidden="true"
        >
          {z.char}
        </span>
      ))}

      {cursorPings.map((c) => (
        <img
          key={c.id}
          src="/pixel-cat/cursor.png"
          alt=""
          className={`pixel-cat-cursor-ping${c.flip ? " pixel-cat-cursor-ping-flip" : ""}`}
          style={{
            left: c.x - CURSOR_PING_SIZE / 2,
            top: c.y - CURSOR_PING_SIZE / 2,
            width: CURSOR_PING_SIZE,
            height: CURSOR_PING_SIZE,
          }}
          draggable={false}
        />
      ))}

      <div className="pixel-cat-ground" aria-hidden="true">
        {GRASS_PATTERN.concat(GRASS_PATTERN, GRASS_PATTERN).map((kind, index) => {
          const tile = GRASS_TILES[kind];
          return (
            <img
              key={`${kind}-${index}`}
              src={tile.src}
              alt=""
              width={tile.w}
              height={tile.h}
              style={{
                width: tile.w * catScale,
                height: tile.h * catScale,
              }}
              draggable={false}
            />
          );
        })}
      </div>

      <div
        className="pixel-cat-sprite"
        style={{
          left: catPos,
          width: CAT_WIDTH,
          height: CAT_HEIGHT,
          transform: `scale(${catScale})`,
        }}
      >
        <canvas
          ref={canvasRef}
          width={CAT_FRAME}
          height={CAT_FRAME}
          className="pixel-cat-sprite-img"
          style={{
            width: CAT_FRAME,
            height: CAT_FRAME,
            left: -CAT_CROP.left,
            top: -CAT_CROP.top,
          }}
          aria-label={`Boba the pixel cat (${state})`}
        />
      </div>
    </div>
  );
}
