import { useEffect, useRef } from 'react';
import { useSiteLang, useSiteTheme } from '@/lib/usePreferences';

interface Particle {
  // Target assembled coordinates
  tx: number;
  ty: number;
  // Current physics state
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  // Appearance
  color: string;
  baseSize: number;
  arm: number; // 0 = warm infrared, 1 = visible optical, 2 = short-wave spectral
  // Autonomous & vortex dynamics
  orbitAngle: number;
  orbitRadius: number;
  orbitSpeed: number;
  springK: number;
  phase: number;
  swirlSign: number;
  isEdgeAccent: boolean;
}

interface AmbientMote {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  color: string;
  phase: number;
}

interface SpectralArc {
  arm: number;
  color: string;
  startAngle: number;
  endAngle: number;
  phaseOffset: number;
}

type CyclePhase = 'assembling' | 'assembled' | 'dispersing';

const AMBIENT_COLORS = ['#FF5526', '#FF9F1C', '#18B86A', '#0EA5E9', '#3B6BF5', '#6E46EB'];

// Autonomous breathing rhythm (seconds)
const ASSEMBLING_MIN_SEC = 2.0;
const ASSEMBLED_HOLD_SEC = 5.4;
const AUTO_DISPERSE_SEC = 3.1;
const TOUCH_BURST_SEC = 2.6;

export default function LogoFusionStage() {
  const lang = useSiteLang();
  const theme = useSiteTheme();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);

  const themeRef = useRef<'light' | 'dark'>(theme);
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  // Automatically pick the highest-contrast studio source per theme:
  // Chrome prism gives sculpted dark-bevel + rainbow contrast on pure white;
  // Blown dichroic optical glass glows cleanly on deep obsidian dark mode.
  const logoSrc = theme === 'dark' ? '/logo-glass.webp' : '/logo-chrome.webp';

  const particlesRef = useRef<Particle[]>([]);
  const motesRef = useRef<AmbientMote[]>([]);
  const arcsRef = useRef<SpectralArc[]>([]);

  // Interaction & autonomous cycle state (zero React re-renders per frame)
  const pointerRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    insideCanvas: boolean;
    hoveringLogo: boolean;
  }>({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    insideCanvas: false,
    hoveringLogo: false,
  });

  const cycleRef = useRef<{
    phase: CyclePhase;
    timer: number;
    touchDisperseUntil: number;
    disperseBlend: number; // 0 = assembled, 1 = fully dispersed
  }>({
    phase: 'assembling',
    timer: 0,
    touchDisperseUntil: 0,
    disperseBlend: 1,
  });

  // Trigger an instant outward + curl scatter impulse centered at (ox, oy)
  const applyScatterBurst = (ox: number, oy: number, strength = 1) => {
    const pts = particlesRef.current;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const dx = p.x - ox;
      const dy = p.y - oy;
      const dist = Math.hypot(dx, dy) + 12;
      const nx = dx / dist;
      const ny = dy / dist;
      // Stronger ripple close to cursor, gentle radial launch across the full emblem
      const proximity = Math.max(0.28, 1 - dist / 460);
      const kick = (140 + Math.random() * 190) * proximity * strength;
      const curl = (65 + Math.random() * 90) * p.swirlSign * proximity * strength;
      p.vx += nx * kick - ny * curl;
      p.vy += ny * kick + nx * curl;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let alive = true;
    let rafId = 0;

    // Seed delicate ambient orbiting photon motes
    const motes: AmbientMote[] = [];
    for (let i = 0; i < 24; i++) {
      motes.push({
        angle: (Math.PI * 2 * i) / 24 + Math.random() * 0.35,
        radius: 0.34 + Math.random() * 0.11,
        speed: (0.12 + Math.random() * 0.2) * (i % 2 === 0 ? 1 : -1),
        size: 1.25 + Math.random() * 1.85,
        color: AMBIENT_COLORS[i % AMBIENT_COLORS.length],
        phase: Math.random() * Math.PI * 2,
      });
    }
    motesRef.current = motes;

    arcsRef.current = [
      { arm: 0, color: '#FF5424', startAngle: -2.9, endAngle: -1.2, phaseOffset: 0 },
      { arm: 0, color: '#FFA41B', startAngle: -2.2, endAngle: -0.6, phaseOffset: 0.16 },
      { arm: 1, color: '#18B86A', startAngle: -0.8, endAngle: 0.9, phaseOffset: 0.28 },
      { arm: 1, color: '#0EB5C9', startAngle: 0.15, endAngle: 1.75, phaseOffset: 0.4 },
      { arm: 2, color: '#336CF2', startAngle: 0.95, endAngle: 2.55, phaseOffset: 0.52 },
      { arm: 2, color: '#6E46EB', startAngle: 1.8, endAngle: 3.35, phaseOffset: 0.64 },
    ];

    const sampleFromImage = (img: HTMLImageElement, w: number, h: number, preservePos: boolean) => {
      const sampleRes = 220;
      const off = document.createElement('canvas');
      off.width = sampleRes;
      off.height = sampleRes;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      octx.clearRect(0, 0, sampleRes, sampleRes);
      octx.drawImage(img, 0, 0, sampleRes, sampleRes);
      const data = octx.getImageData(0, 0, sampleRes, sampleRes).data;

      const minDim = Math.min(w, h);
      const logoBox = Math.min(w * 0.72, h * 0.76, 390);
      const offsetX = (w - logoBox) / 2;
      const offsetY = (h - logoBox) / 2;
      const cx = w / 2;
      const cy = h / 2;
      // Keep dispersed orbital vortex comfortably inside canvas with generous margin
      const maxR = minDim * 0.42;

      const prevPts = preservePos ? particlesRef.current : [];
      const pts: Particle[] = [];
      const step = 4; // ~900–1,050 distinct, airy luminous particles

      let k = 0;
      for (let py = 0; py < sampleRes; py += step) {
        for (let px = 0; px < sampleRes; px += step) {
          const idx = (py * sampleRes + px) * 4;
          const a = data[idx + 3];
          if (a < 135) continue;

          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];

          // Slight saturation / clarity lift so sparser particles sparkle vividly
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC > 0 ? (maxC - minC) / maxC : 0;

          let arm = 1;
          if (r > 170 && b < 135) arm = 0; // Warm infrared / flame embers
          else if (b > 145) arm = 2; // Short-wave blue-violet
          else arm = 1; // Visible emerald-cyan

          // Airy organic dispersion around home anchor so assembled logo breathes openly
          const edgeLooseness = a < 220 ? 1.55 : 1.0;
          const jitterSpread = 4.8 * edgeLooseness;
          const jx = (Math.random() - 0.5) * jitterSpread;
          const jy = (Math.random() - 0.5) * jitterSpread;
          const tx = offsetX + (px / sampleRes) * logoBox + jx;
          const ty = offsetY + (py / sampleRes) * logoBox + jy;

          const armBaseAngle = arm === 0 ? -2.35 : arm === 1 ? -0.35 : 1.35;
          const orbitAngle = armBaseAngle + (Math.random() - 0.5) * 1.7;
          const orbitRadius = maxR * (0.46 + Math.random() * 0.5);
          const sx = cx + Math.cos(orbitAngle) * orbitRadius;
          const sy = cy + Math.sin(orbitAngle) * orbitRadius;

          // Inherit previous particle positions on resize/theme-switch for seamless continuity
          const reuse = prevPts.length > 0 ? prevPts[k % prevPts.length] : null;
          const startX = prefersReduced ? tx : reuse ? reuse.x : sx;
          const startY = prefersReduced ? ty : reuse ? reuse.y : sy;

          // Clean, distinct optical beads with breathing gaps between neighbors (~7px pitch)
          const baseSize = 1.45 + (a / 255) * 0.65 + sat * 0.4 + Math.random() * 0.55;

          pts.push({
            tx,
            ty,
            x: startX,
            y: startY,
            px: startX,
            py: startY,
            vx: reuse ? reuse.vx * 0.5 : 0,
            vy: reuse ? reuse.vy * 0.5 : 0,
            color: `rgb(${r},${g},${b})`,
            baseSize,
            arm,
            orbitAngle,
            orbitRadius,
            orbitSpeed: (0.42 + Math.random() * 0.55) * (arm === 1 ? -1 : 1),
            springK: 15 + Math.random() * 11,
            phase: Math.random() * Math.PI * 2,
            swirlSign: arm === 1 ? -1 : 1,
            isEdgeAccent: sat > 0.42,
          });
          k++;
        }
      }
      particlesRef.current = pts;
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = logoSrc;

    let hasInitialized = false;
    const setupSize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(260, Math.floor(rect.width));
      const h = Math.max(260, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (img.complete && img.naturalWidth > 0) {
        sampleFromImage(img, w, h, hasInitialized);
        hasInitialized = true;
      }
    };

    img.onload = () => {
      if (!alive) return;
      const hadParticles = particlesRef.current.length > 0;
      setupSize();
      if (prefersReduced) {
        cycleRef.current = {
          phase: 'assembled',
          timer: 0,
          touchDisperseUntil: 0,
          disperseBlend: 0,
        };
      } else if (!hadParticles) {
        cycleRef.current = {
          phase: 'assembling',
          timer: 0,
          touchDisperseUntil: 0,
          disperseBlend: 1,
        };
      }
    };

    const ro = new ResizeObserver(setupSize);
    ro.observe(canvas);
    setupSize();

    const ctx = canvas.getContext('2d');
    let lastTime = performance.now();

    const frame = (now: number) => {
      if (!alive) return;
      rafId = requestAnimationFrame(frame);
      if (!ctx) return;

      const dt = Math.min((now - lastTime) / 1000, 0.045);
      lastTime = now;
      const tSec = now * 0.001;

      const w = canvas.clientWidth || 560;
      const h = canvas.clientHeight || 520;
      const cx = w / 2;
      const cy = h / 2;
      const minDim = Math.min(w, h);
      const isDark = themeRef.current === 'dark';
      const ptr = pointerRef.current;
      const cyc = cycleRef.current;
      const pts = particlesRef.current;

      ctx.clearRect(0, 0, w, h);

      // Determine whether particles should currently be dispersed or assembling
      const touchDispersing = now < cyc.touchDisperseUntil;
      const userControlling = ptr.hoveringLogo || touchDispersing;

      if (!prefersReduced) {
        if (userControlling) {
          // Pause autonomous cycle while user interacts directly
          cyc.phase = 'dispersing';
          cyc.timer = 0;
        } else {
          // Gentle autonomous breathing cycle: assemble -> admire -> disperse -> repeat
          cyc.timer += dt;
          if (cyc.phase === 'assembling') {
            if (cyc.timer >= ASSEMBLING_MIN_SEC) {
              cyc.phase = 'assembled';
              cyc.timer = 0;
            }
          } else if (cyc.phase === 'assembled') {
            if (cyc.timer >= ASSEMBLED_HOLD_SEC) {
              cyc.phase = 'dispersing';
              cyc.timer = 0;
              // Soft organic outward push as autonomous dispersion begins
              applyScatterBurst(cx, cy, 0.42);
            }
          } else if (cyc.phase === 'dispersing') {
            if (cyc.timer >= AUTO_DISPERSE_SEC) {
              cyc.phase = 'assembling';
              cyc.timer = 0;
            }
          }
        }
      }

      const isDispersedTarget = !prefersReduced && (userControlling || cyc.phase === 'dispersing');
      const targetBlend = isDispersedTarget ? 1 : 0;
      cyc.disperseBlend += (targetBlend - cyc.disperseBlend) * Math.min(1, dt * 3.8);
      const blend = cyc.disperseBlend;

      // Sync soft background spectral aura intensity without React re-renders
      if (auraRef.current) {
        const baseAura = isDark ? 0.28 : 0.16;
        const auraOp = baseAura * (1 - blend * 0.45);
        auraRef.current.style.opacity = auraOp.toFixed(3);
      }

      // 1. Delicate flowing spectral orbital arcs (visible softly only while dispersed/transitioning)
      if (!prefersReduced && blend > 0.05) {
        const arcAlpha = blend * (isDark ? 0.34 : 0.24);
        for (let i = 0; i < arcsRef.current.length; i++) {
          const arc = arcsRef.current[i];
          const rad =
            minDim * (0.39 - (1 - blend) * 0.12 + Math.sin(tSec * 1.3 + arc.phaseOffset * 6) * 0.016);
          const rot = tSec * (0.62 + arc.arm * 0.22) + (1 - blend) * 2.2;
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, Math.max(24, rad), arc.startAngle + rot, arc.endAngle + rot);
          ctx.strokeStyle = arc.color;
          ctx.globalAlpha = arcAlpha;
          ctx.lineWidth = 1.75;
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.restore();
        }
      }

      // 2. Living particle physics & rendering (~950 airy luminous particles at rock-solid 60fps)
      const levitateY = !prefersReduced ? Math.sin(tSec * 1.35) * 4.5 * (1 - blend) : 0;
      const damp = Math.exp(-4.9 * dt);
      const disperseDamp = Math.exp(-3.1 * dt);

      // Gentle cursor parallax tilt offset when assembled and pointer is nearby
      const parallaxX =
        ptr.insideCanvas && !isDispersedTarget ? ((ptr.x - cx) / Math.max(1, w)) * 10 : 0;
      const parallaxY =
        ptr.insideCanvas && !isDispersedTarget ? ((ptr.y - cy) / Math.max(1, h)) * 10 : 0;

      // Subtle traveling specular shimmer wave across the assembled emblem
      const waveAngle = tSec * 1.1;
      const waveDirX = Math.cos(waveAngle);
      const waveDirY = Math.sin(waveAngle);

      ctx.save();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.px = p.x;
        p.py = p.y;

        if (!prefersReduced) {
          if (isDispersedTarget) {
            // Smooth multi-spectral orbital vortex
            p.orbitAngle += dt * p.orbitSpeed;
            const targetVx = cx + Math.cos(p.orbitAngle) * p.orbitRadius;
            const targetVy = cy + Math.sin(p.orbitAngle) * p.orbitRadius;

            p.vx += (targetVx - p.x) * 4.2 * dt;
            p.vy += (targetVy - p.y) * 4.2 * dt;

            // Active cursor stirring: repels and swirls particles like glowing silk in water
            if (ptr.hoveringLogo) {
              const dx = p.x - ptr.x;
              const dy = p.y - ptr.y;
              const distSq = dx * dx + dy * dy;
              const fieldR = 160;
              if (distSq < fieldR * fieldR && distSq > 1) {
                const dist = Math.sqrt(distSq);
                const falloff = (fieldR - dist) / fieldR;
                const push = falloff * falloff * 1350 * dt;
                const nx = dx / dist;
                const ny = dy / dist;
                // Radial part + tangential swirl + gentle pointer wake
                p.vx += nx * push - ny * push * 0.45 * p.swirlSign + ptr.vx * falloff * 0.14;
                p.vy += ny * push + nx * push * 0.45 * p.swirlSign + ptr.vy * falloff * 0.14;
              }
            }

            p.vx *= disperseDamp;
            p.vy *= disperseDamp;
            p.x += p.vx * dt;
            p.y += p.vy * dt;

            // Soft radial containment so cursor pushes never clip particles off-canvas
            const rx = p.x - cx;
            const ry = p.y - cy;
            const rDist = Math.hypot(rx, ry);
            const hardBound = minDim * 0.465;
            if (rDist > hardBound) {
              const pullBack = (rDist - hardBound) * 8 * dt;
              p.vx -= (rx / rDist) * pullBack * 12;
              p.vy -= (ry / rDist) * pullBack * 12;
              p.x = cx + (rx / rDist) * hardBound;
              p.y = cy + (ry / rDist) * hardBound;
            }
          } else {
            // Magnetic helical re-aggregation into exact 3D emblem sculpture
            const homeX = p.tx + parallaxX;
            const homeY = p.ty + levitateY + parallaxY;
            const dx = homeX - p.x;
            const dy = homeY - p.y;
            const dist = Math.hypot(dx, dy);

            // Spring pull + curved helical swirl torque while far from home
            const swirlFactor = Math.min(1, dist / 140) * 0.38 * p.swirlSign;
            const ax = (dx - dy * swirlFactor) * p.springK;
            const ay = (dy + dx * swirlFactor) * p.springK;

            p.vx = (p.vx + ax * dt) * damp;
            p.vy = (p.vy + ay * dt) * damp;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
          }
        }

        // Airy living micro-drift when settled so particles hover loosely like suspended photons
        const driftAmp = !prefersReduced && blend < 0.4 ? 2.15 * (1 - blend) : 0;
        const drawX = p.x + (driftAmp ? Math.cos(tSec * 1.45 + p.phase) * driftAmp : 0);
        const drawY = p.y + (driftAmp ? Math.sin(tSec * 1.2 + p.phase * 1.37) * driftAmp : 0);

        // Traveling optical glint subtle size pulse across the formed emblem
        const proj = ((p.tx - cx) * waveDirX + (p.ty - cy) * waveDirY) / (minDim * 0.4);
        const glint = p.isEdgeAccent ? Math.max(0, Math.sin(proj * 2.2 - tSec * 1.8)) * 0.22 : 0;

        const radius = p.baseSize * (1 - blend * 0.14 + glint * (1 - blend));
        const speed = Math.hypot(p.x - p.px, p.y - p.py);

        // Luminous kinetic streak when particles burst or swirl quickly
        if (speed > 1.75) {
          ctx.globalAlpha = Math.min(0.65, 0.2 + speed * 0.045);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = radius * 1.15;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(drawX, drawY);
          ctx.stroke();
        }

        // Core optical particle
        const particleAlpha =
          blend > 0.15
            ? 0.72 + 0.25 * Math.sin(tSec * 2.6 + p.phase)
            : 0.9 + 0.1 * Math.sin(tSec * 1.9 + p.phase);
        ctx.globalAlpha = particleAlpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. Delicate ambient orbiting spectral photon motes (living aura around assembled emblem)
      if (!prefersReduced) {
        const moteVis = 1 - blend * 0.65;
        if (moteVis > 0.05) {
          ctx.save();
          for (let i = 0; i < motesRef.current.length; i++) {
            const m = motesRef.current[i];
            m.angle += dt * m.speed;
            const rPx = minDim * m.radius;
            const mx = cx + Math.cos(m.angle) * rPx * 1.04;
            const my = cy + Math.sin(m.angle) * rPx * 0.94 + Math.sin(tSec * 1.7 + m.phase) * 4;
            const twinkle = 0.26 + 0.44 * (0.5 + 0.5 * Math.sin(tSec * 2.1 + m.phase));
            ctx.globalAlpha = twinkle * moteVis * (isDark ? 0.92 : 0.68);
            ctx.fillStyle = m.color;
            ctx.beginPath();
            ctx.arc(mx, my, m.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // Decay stored pointer velocity smoothly
      ptr.vx *= 0.82;
      ptr.vy *= 0.82;
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [logoSrc]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const ptr = pointerRef.current;

    ptr.vx = px - ptr.x;
    ptr.vy = py - ptr.y;
    ptr.x = px;
    ptr.y = py;
    ptr.insideCanvas = true;

    // Only hover-scatter for mouse/pen pointers (touch uses tap burst)
    if (e.pointerType === 'touch') return;

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const minDim = Math.min(rect.width, rect.height);
    const dist = Math.hypot(px - cx, py - cy);

    // Gentle hysteresis so edge hovering never flickers
    const enterR = minDim * 0.42;
    const leaveR = minDim * 0.47;

    if (!ptr.hoveringLogo && dist <= enterR) {
      ptr.hoveringLogo = true;
      applyScatterBurst(px, py, 1.0);
    } else if (ptr.hoveringLogo && dist > leaveR) {
      ptr.hoveringLogo = false;
      cycleRef.current.phase = 'assembling';
      cycleRef.current.timer = 0;
    }
  };

  const handlePointerLeave = () => {
    const ptr = pointerRef.current;
    const wasHovering = ptr.hoveringLogo;
    ptr.insideCanvas = false;
    ptr.hoveringLogo = false;
    ptr.vx = 0;
    ptr.vy = 0;
    if (wasHovering) {
      // Immediately magnetically re-aggregate & grant a fresh assembled admiration window
      cycleRef.current.phase = 'assembling';
      cycleRef.current.timer = 0;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    // Intuitive tap/click burst — especially welcoming on mobile touchscreens
    applyScatterBurst(px, py, 1.15);
    if (e.pointerType === 'touch') {
      cycleRef.current.touchDisperseUntil = performance.now() + TOUCH_BURST_SEC * 1000;
      cycleRef.current.phase = 'dispersing';
      cycleRef.current.timer = 0;
    }
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      className="relative flex h-[380px] w-full select-none items-center justify-center sm:h-[470px] lg:h-[540px]"
      role="img"
      aria-label={
        lang === 'zh'
          ? '微纳光学结构检测团队（光热辐射计量 Team）动态粒子光学徽标'
          : 'Micro-Nano Optical Structure Inspection Team interactive particle emblem'
      }
    >
      {/* Ultra-soft conic optical aura behind the living particle sculpture */}
      <div
        ref={auraRef}
        className="pointer-events-none absolute h-[300px] w-[300px] rounded-full blur-3xl transition-opacity duration-700 sm:h-[340px] sm:w-[340px]"
        style={{
          background:
            'conic-gradient(from 210deg at 50% 50%, rgba(255,84,36,0.22), rgba(255,176,20,0.18), rgba(20,184,116,0.22), rgba(47,111,237,0.24), rgba(110,70,235,0.2), rgba(255,84,36,0.22))',
          opacity: theme === 'dark' ? 0.28 : 0.16,
        }}
        aria-hidden="true"
      />

      {/* Frameless 2x Retina particle canvas — pure intuitive hover & breathing physics */}
      <canvas
        ref={canvasRef}
        className="relative z-10 h-full w-full cursor-pointer"
      />
    </div>
  );
}
