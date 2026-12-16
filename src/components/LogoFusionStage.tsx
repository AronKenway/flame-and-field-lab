import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, Wind, RefreshCw } from 'lucide-react';
import { useSiteLang, useSiteTheme } from '@/lib/usePreferences';

type StageState = 'fusing' | 'formed' | 'dispersed';
type LogoFinish = 'chrome' | 'glass';

interface SampledParticle {
  tx: number; // target x in canvas coords
  ty: number; // target y in canvas coords
  sx: number; // start swirl x
  sy: number; // start swirl y
  x: number;
  y: number;
  px: number;
  py: number;
  r: number;
  g: number;
  b: number;
  size: number;
  arm: number; // 0 = warm infrared, 1 = visible optical, 2 = spectral blue-violet
  delay: number;
  orbitAngle: number;
  orbitRadius: number;
  orbitSpeed: number;
}

interface AmbientMote {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  color: string;
  phase: number;
  zDepth: number;
}

interface SpectralRibbon {
  arm: number;
  color: string;
  startAngle: number;
  endAngle: number;
  phaseOffset: number;
}

const AMBIENT_COLORS = ['#FF5526', '#FF9F1C', '#18B86A', '#0EA5E9', '#3B6BF5', '#6E46EB'];

export default function LogoFusionStage() {
  const lang = useSiteLang();
  const theme = useSiteTheme();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);

  const [stageState, setStageState] = useState<StageState>('fusing');
  const [finish, setFinish] = useState<LogoFinish>('chrome');
  const [imgLoaded, setImgLoaded] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50, active: false });

  const logoSrc = finish === 'chrome' ? '/logo-chrome.webp' : '/logo-glass.webp';

  // Animation engine refs (zero React re-renders per frame)
  const stateRef = useRef<StageState>('fusing');
  const themeRef = useRef<'light' | 'dark'>(theme);
  const progressRef = useRef<number>(0); // 0 = dispersed swirling elements, 1 = fused emblem
  const flashRef = useRef<number>(0);
  const particlesRef = useRef<SampledParticle[]>([]);
  const motesRef = useRef<AmbientMote[]>([]);
  const ribbonsRef = useRef<SpectralRibbon[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const logoOpacityRef = useRef<number>(0);
  const logoWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const rebuildScatterOrigins = useCallback((w: number, h: number) => {
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(w, h) * 0.43;
    for (const p of particlesRef.current) {
      // Group particles into 3 thematic optical-thermal streams by hue
      const armBaseAngle =
        p.arm === 0 ? -2.35 : p.arm === 1 ? -0.35 : 1.35; // warm top-left, visible right-top, cool bottom
      const spread = (Math.random() - 0.5) * 1.45;
      const dist = maxR * (0.54 + Math.random() * 0.44);
      p.orbitAngle = armBaseAngle + spread;
      p.orbitRadius = dist;
      p.sx = cx + Math.cos(p.orbitAngle) * dist;
      p.sy = cy + Math.sin(p.orbitAngle) * dist;
      if (stateRef.current === 'fusing') {
        p.x = p.sx;
        p.y = p.sy;
        p.px = p.sx;
        p.py = p.sy;
      }
    }
  }, []);

  const replayFusion = useCallback(() => {
    const canvas = canvasRef.current;
    stateRef.current = 'fusing';
    setStageState('fusing');
    progressRef.current = 0;
    flashRef.current = 0;
    logoOpacityRef.current = 0;
    if (logoWrapRef.current) {
      logoWrapRef.current.style.opacity = '0';
      logoWrapRef.current.style.transform = 'scale(0.94)';
    }
    if (canvas) {
      rebuildScatterOrigins(canvas.clientWidth || 520, canvas.clientHeight || 480);
    }
  }, [rebuildScatterOrigins]);

  const toggleDisperse = useCallback(() => {
    if (stateRef.current === 'dispersed') {
      stateRef.current = 'fusing';
      setStageState('fusing');
      progressRef.current = 0.05;
      flashRef.current = 0;
    } else {
      const canvas = canvasRef.current;
      if (canvas) {
        rebuildScatterOrigins(canvas.clientWidth || 520, canvas.clientHeight || 480);
      }
      stateRef.current = 'dispersed';
      setStageState('dispersed');
    }
  }, [rebuildScatterOrigins]);

  // Sample particles directly from the studio-rendered transparent logo artwork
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
    for (let i = 0; i < 26; i++) {
      motes.push({
        angle: (Math.PI * 2 * i) / 26 + Math.random() * 0.4,
        radius: 0.31 + Math.random() * 0.16,
        speed: (0.14 + Math.random() * 0.22) * (i % 2 === 0 ? 1 : -1),
        size: 1.4 + Math.random() * 2.1,
        color: AMBIENT_COLORS[i % AMBIENT_COLORS.length],
        phase: Math.random() * Math.PI * 2,
        zDepth: 0.4 + Math.random() * 0.6,
      });
    }
    motesRef.current = motes;

    ribbonsRef.current = [
      { arm: 0, color: '#FF5424', startAngle: -2.9, endAngle: -1.1, phaseOffset: 0 },
      { arm: 0, color: '#FFA41B', startAngle: -2.3, endAngle: -0.6, phaseOffset: 0.15 },
      { arm: 1, color: '#18B86A', startAngle: -0.9, endAngle: 0.9, phaseOffset: 0.25 },
      { arm: 1, color: '#0EB5C9', startAngle: 0.1, endAngle: 1.7, phaseOffset: 0.35 },
      { arm: 2, color: '#336CF2', startAngle: 0.9, endAngle: 2.6, phaseOffset: 0.45 },
      { arm: 2, color: '#6E46EB', startAngle: 1.8, endAngle: 3.4, phaseOffset: 0.55 },
    ];

    const sampleFromImage = (img: HTMLImageElement, w: number, h: number) => {
      const sampleRes = 180;
      const off = document.createElement('canvas');
      off.width = sampleRes;
      off.height = sampleRes;
      const octx = off.getContext('2d', { willReadFrequently: true });
      if (!octx) return;

      octx.clearRect(0, 0, sampleRes, sampleRes);
      octx.drawImage(img, 0, 0, sampleRes, sampleRes);
      const data = octx.getImageData(0, 0, sampleRes, sampleRes).data;

      // Match the exact display box of the centered logo image
      const logoBox = Math.min(w * 0.66, h * 0.68, 330);
      const offsetX = (w - logoBox) / 2;
      const offsetY = (h - logoBox) / 2;
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.min(w, h) * 0.43;

      const pts: SampledParticle[] = [];
      const step = 3; // ~1,600–2,200 crisp particles
      for (let py = 0; py < sampleRes; py += step) {
        for (let px = 0; px < sampleRes; px += step) {
          const idx = (py * sampleRes + px) * 4;
          const a = data[idx + 3];
          if (a < 110) continue;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];

          // Classify optical-thermal element stream by dominant spectral band
          let arm = 1;
          if (r > 180 && b < 130) arm = 0; // Warm thermal / infrared orange-gold
          else if (b > 150) arm = 2; // Cool short-wave blue-violet
          else arm = 1; // Visible emerald-cyan

          const tx = offsetX + (px / sampleRes) * logoBox;
          const ty = offsetY + (py / sampleRes) * logoBox;

          const armBaseAngle = arm === 0 ? -2.35 : arm === 1 ? -0.35 : 1.35;
          const orbitAngle = armBaseAngle + (Math.random() - 0.5) * 1.6;
          const orbitRadius = maxR * (0.54 + Math.random() * 0.44);
          const sx = cx + Math.cos(orbitAngle) * orbitRadius;
          const sy = cy + Math.sin(orbitAngle) * orbitRadius;

          // Center N particles slightly lead, outer spectral ring seals smoothly behind
          const distFromCenter = Math.hypot(tx - cx, ty - cy) / (logoBox * 0.5);
          const delay = Math.min(0.28, distFromCenter * 0.16 + Math.random() * 0.1);

          pts.push({
            tx,
            ty,
            sx,
            sy,
            x: prefersReduced ? tx : sx,
            y: prefersReduced ? ty : sy,
            px: prefersReduced ? tx : sx,
            py: prefersReduced ? ty : sy,
            r,
            g,
            b,
            size: 1.55 + Math.random() * 1.45,
            arm,
            delay,
            orbitAngle,
            orbitRadius,
            orbitSpeed: (0.45 + Math.random() * 0.55) * (arm === 1 ? -1 : 1),
          });
        }
      }
      particlesRef.current = pts;
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = logoSrc;
    logoImgRef.current = img;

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
        sampleFromImage(img, w, h);
      }
    };

    img.onload = () => {
      if (!alive) return;
      setImgLoaded(true);
      setupSize();
      if (prefersReduced) {
        stateRef.current = 'formed';
        setStageState('formed');
        progressRef.current = 1;
        logoOpacityRef.current = 1;
        if (logoWrapRef.current) {
          logoWrapRef.current.style.opacity = '1';
          logoWrapRef.current.style.transform = 'scale(1)';
        }
      } else {
        stateRef.current = 'fusing';
        setStageState('fusing');
        progressRef.current = 0;
        logoOpacityRef.current = 0;
      }
    };

    const ro = new ResizeObserver(setupSize);
    ro.observe(canvas);
    setupSize();

    const ctx = canvas.getContext('2d');
    let lastTime = performance.now();

    const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

    const frame = (now: number) => {
      if (!alive) return;
      rafId = requestAnimationFrame(frame);
      if (!ctx) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const tSec = now * 0.001;

      const w = canvas.clientWidth || 520;
      const h = canvas.clientHeight || 480;
      const cx = w / 2;
      const cy = h / 2;
      const minDim = Math.min(w, h);
      const isDark = themeRef.current === 'dark';

      ctx.clearRect(0, 0, w, h);

      // Update state progress smoothly
      if (stateRef.current === 'fusing') {
        progressRef.current = Math.min(1, progressRef.current + dt * 0.56);
        if (progressRef.current >= 0.72) {
          const fadeT = Math.min(1, (progressRef.current - 0.72) / 0.28);
          logoOpacityRef.current = fadeT * fadeT * (3 - 2 * fadeT);
          flashRef.current = Math.sin(fadeT * Math.PI);
        } else {
          logoOpacityRef.current = 0;
        }
        if (progressRef.current >= 1) {
          stateRef.current = 'formed';
          setStageState('formed');
          logoOpacityRef.current = 1;
          flashRef.current = 0;
        }
      } else if (stateRef.current === 'dispersed') {
        progressRef.current = Math.max(0, progressRef.current - dt * 1.4);
        logoOpacityRef.current = Math.max(0, logoOpacityRef.current - dt * 3.5);
        flashRef.current = Math.max(0, flashRef.current - dt * 2.5);
      } else {
        logoOpacityRef.current = 1;
        flashRef.current = Math.max(0, flashRef.current - dt * 2.2);
      }

      // Sync sculpted studio emblem DOM opacity & subtle breathing scale without React re-renders
      if (logoWrapRef.current) {
        const op = logoOpacityRef.current;
        logoWrapRef.current.style.opacity = op.toFixed(3);
        const sc = 0.94 + op * 0.06;
        const bob = stateRef.current === 'formed' && !prefersReduced ? Math.sin(tSec * 1.5) * 5 : 0;
        logoWrapRef.current.style.transform = `translate3d(0, ${bob.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      }

      // 1. Subtle expanding optical interference ring + spectral ribbons during fusion / disperse
      const activeMotion = stateRef.current !== 'formed';
      if (activeMotion && !prefersReduced) {
        const p = progressRef.current;
        const ringAlpha = (1 - Math.abs(p - 0.55) * 1.6) * (isDark ? 0.26 : 0.16);
        if (ringAlpha > 0.01) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, minDim * (0.2 + p * 0.22), 0, Math.PI * 2);
          ctx.strokeStyle = isDark
            ? `rgba(255,255,255,${ringAlpha.toFixed(3)})`
            : `rgba(9,9,11,${ringAlpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }

        // Flowing spectral light ribbons converging into the optical ring
        const ribbonAlpha = stateRef.current === 'dispersed' ? 0.38 : Math.sin(p * Math.PI) * 0.55;
        if (ribbonAlpha > 0.02) {
          for (const rib of ribbonsRef.current) {
            const rad = minDim * (0.40 - p * 0.14 + Math.sin(tSec * 1.4 + rib.phaseOffset * 6) * 0.018);
            const rot = tSec * (0.7 + rib.arm * 0.25) + p * 2.4;
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, Math.max(20, rad), rib.startAngle + rot, rib.endAngle + rot);
            ctx.strokeStyle = rib.color;
            ctx.globalAlpha = ribbonAlpha;
            ctx.lineWidth = 2.2;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // 2. Render sampled spectral-thermal convergence particles (fades out cleanly once emblem solidifies)
      const particleVis = 1 - Math.max(0, (logoOpacityRef.current - 0.35) / 0.65);
      if (particleVis > 0.01 && particlesRef.current.length > 0) {
        const globalP = progressRef.current;
        const ptr = pointerRef.current;

        ctx.save();
        for (const pt of particlesRef.current) {
          pt.px = pt.x;
          pt.py = pt.y;

          if (stateRef.current === 'dispersed') {
            // Living swirling multi-spectral vortex reacting gently to cursor
            pt.orbitAngle += dt * pt.orbitSpeed;
            let vx = cx + Math.cos(pt.orbitAngle) * pt.orbitRadius;
            let vy = cy + Math.sin(pt.orbitAngle) * pt.orbitRadius;

            if (ptr.active) {
              const dx = vx - ptr.x;
              const dy = vy - ptr.y;
              const d = Math.hypot(dx, dy);
              if (d < 110 && d > 1) {
                const push = ((110 - d) / 110) * 34;
                vx += (dx / d) * push;
                vy += (dy / d) * push;
              }
            }
            pt.x += (vx - pt.x) * Math.min(1, dt * 5.5);
            pt.y += (vy - pt.y) * Math.min(1, dt * 5.5);
          } else {
            // Helical spiral convergence directly into exact studio emblem pixels
            const localP = Math.max(0, Math.min(1, (globalP - pt.delay) / (1 - pt.delay)));
            const e = easeOutQuint(localP);
            const swirlTwist = (1 - e) * 1.45 * (pt.arm === 1 ? -1 : 1);
            const dx0 = pt.sx - pt.tx;
            const dy0 = pt.sy - pt.ty;
            const cosT = Math.cos(swirlTwist);
            const sinT = Math.sin(swirlTwist);
            const rx = dx0 * cosT - dy0 * sinT;
            const ry = dx0 * sinT + dy0 * cosT;
            pt.x = pt.tx + rx * (1 - e);
            pt.y = pt.ty + ry * (1 - e);
          }

          const alpha = particleVis * (0.65 + 0.35 * globalP);
          // Crisp luminous motion trail during fast convergence
          const moveDist = Math.hypot(pt.x - pt.px, pt.y - pt.py);
          if (moveDist > 1.2) {
            ctx.beginPath();
            ctx.moveTo(pt.px, pt.py);
            ctx.lineTo(pt.x, pt.y);
            ctx.strokeStyle = `rgba(${pt.r},${pt.g},${pt.b},${(alpha * 0.55).toFixed(3)})`;
            ctx.lineWidth = pt.size * 0.9;
            ctx.lineCap = 'round';
            ctx.stroke();
          }

          ctx.fillStyle = `rgba(${pt.r},${pt.g},${pt.b},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size * (1 - globalP * 0.18), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Soft prismatic crystallization bloom right as fusion seals
      if (flashRef.current > 0.02) {
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, minDim * 0.42);
        const fA = flashRef.current * (isDark ? 0.24 : 0.18);
        g.addColorStop(0, `rgba(255, 168, 76, ${fA.toFixed(3)})`);
        g.addColorStop(0.5, `rgba(56, 189, 248, ${(fA * 0.55).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, minDim * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Delicate ambient orbiting spectral photon motes once formed (living optical vitality)
      if (!prefersReduced && stateRef.current === 'formed') {
        const ptr = pointerRef.current;
        for (const m of motesRef.current) {
          m.angle += dt * m.speed;
          const rPx = minDim * m.radius;
          const mx = cx + Math.cos(m.angle) * rPx * 1.06;
          const my = cy + Math.sin(m.angle) * rPx * 0.92 + Math.sin(tSec * 1.8 + m.phase) * 5;
          let ox = mx;
          let oy = my;
          if (ptr.active) {
            const dx = mx - ptr.x;
            const dy = my - ptr.y;
            const d = Math.hypot(dx, dy);
            if (d < 90 && d > 1) {
              const f = ((90 - d) / 90) * 18;
              ox += (dx / d) * f;
              oy += (dy / d) * f;
            }
          }
          const twinkle = 0.28 + 0.42 * (0.5 + 0.5 * Math.sin(tSec * 2.2 + m.phase));
          ctx.save();
          ctx.globalAlpha = twinkle * (isDark ? 0.95 : 0.72);
          ctx.fillStyle = m.color;
          ctx.beginPath();
          ctx.arc(ox, oy, m.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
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
    pointerRef.current = { x: px, y: py, active: true };

    const nx = (px / Math.max(1, rect.width) - 0.5) * 2;
    const ny = (py / Math.max(1, rect.height) - 0.5) * 2;
    setTilt({
      rx: -ny * 12,
      ry: nx * 14,
      sx: (px / Math.max(1, rect.width)) * 100,
      sy: (py / Math.max(1, rect.height)) * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Pure borderless interactive stage */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={replayFusion}
        className="relative flex h-[380px] w-full cursor-pointer items-center justify-center sm:h-[460px] lg:h-[510px]"
        style={{ perspective: '1100px' }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            replayFusion();
          }
        }}
        aria-label={
          lang === 'zh'
            ? '点击重播光热元素融合徽标动画'
            : 'Click to replay optical-thermal emblem fusion animation'
        }
      >
        {/* High-DPI particle & spectral ribbon convergence canvas */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />

        {/* Sculpted Studio 3D Emblem with buttery 3D tilt & moving optical sheen */}
        <div
          ref={logoWrapRef}
          className="relative z-10 flex items-center justify-center will-change-transform"
          style={{ opacity: imgLoaded ? undefined : 0 }}
        >
          <div
            className="relative flex items-center justify-center transition-transform duration-300 ease-out"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Delicate prismatic ambient aura behind emblem */}
            <div
              className="pointer-events-none absolute -inset-6 rounded-full opacity-35 blur-3xl transition-opacity duration-500"
              style={{
                background:
                  'conic-gradient(from 210deg at 50% 50%, rgba(255,84,36,0.22), rgba(255,176,20,0.18), rgba(20,184,116,0.22), rgba(47,111,237,0.24), rgba(110,70,235,0.2), rgba(255,84,36,0.22))',
                opacity: theme === 'dark' ? 0.34 : 0.22,
              }}
            />

            <img
              src={logoSrc}
              alt={
                lang === 'zh'
                  ? '微纳光学结构检测团队（光热辐射计量 Team）立体光学徽标'
                  : 'Micro-Nano Optical Structure Inspection Team 3D Spectral Emblem'
              }
              width="768"
              height="768"
              className="relative h-[255px] w-[255px] select-none object-contain sm:h-[305px] sm:w-[305px] lg:h-[340px] lg:w-[340px]"
              style={{
                filter:
                  theme === 'dark'
                    ? 'drop-shadow(0 22px 38px rgba(0, 0, 0, 0.6))'
                    : 'drop-shadow(0 22px 30px rgba(9, 9, 11, 0.11))',
              }}
              draggable={false}
            />

            {/* Subtle cursor-following specular glint */}
            <div
              className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300"
              style={{
                opacity: tilt.active && stageState === 'formed' ? 0.35 : 0,
                background: `radial-gradient(circle 140px at ${tilt.sx}% ${tilt.sy}%, rgba(255,255,255,0.65), transparent 70%)`,
                mixBlendMode: 'overlay',
              }}
            />
          </div>
        </div>

        {/* Soft studio floor contact shadow */}
        <div
          className="pointer-events-none absolute bottom-10 h-6 w-52 rounded-full blur-xl transition-opacity duration-500"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(9,9,11,0.14), transparent 72%)',
            opacity: theme === 'dark' ? 0 : stageState === 'dispersed' ? 0.25 : 0.85,
          }}
        />
      </div>

      {/* Minimalist floating frosted glass control pill */}
      <div
        className="-mt-1 relative z-30 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border p-1.5 backdrop-blur-xl"
        style={{
          backgroundColor: 'var(--glass-bg)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <button
          type="button"
          onClick={replayFusion}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-all hover:opacity-90"
          style={{
            backgroundColor: stageState !== 'dispersed' ? 'var(--ink)' : 'transparent',
            color: stageState !== 'dispersed' ? 'var(--bg)' : 'var(--ink)',
          }}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {lang === 'zh' ? '光热融合重播' : 'Replay Fusion'}
        </button>

        <button
          type="button"
          onClick={toggleDisperse}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-all hover:opacity-80"
          style={{
            backgroundColor: stageState === 'dispersed' ? 'var(--ink)' : 'transparent',
            color: stageState === 'dispersed' ? 'var(--bg)' : 'var(--ink)',
          }}
        >
          {stageState === 'dispersed' ? (
            <>
              <RefreshCw className="h-3.5 w-3.5" />
              {lang === 'zh' ? '汇聚成型' : 'Converge'}
            </>
          ) : (
            <>
              <Wind className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              {lang === 'zh' ? '粒子散逸' : 'Disperse'}
            </>
          )}
        </button>

        <span className="h-4 w-px" style={{ backgroundColor: 'var(--border-strong)' }} aria-hidden="true" />

        <button
          type="button"
          onClick={() => setFinish((f) => (f === 'chrome' ? 'glass' : 'chrome'))}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors hover:opacity-80"
          style={{ color: 'var(--muted)' }}
          title={lang === 'zh' ? '切换铬金棱镜 / 光学晶透材质' : 'Switch Chrome Prism / Optical Glass finish'}
        >
          {finish === 'chrome'
            ? lang === 'zh'
              ? '切至晶透版'
              : 'Crystal'
            : lang === 'zh'
              ? '切至铬金版'
              : 'Chrome'}
        </button>
      </div>

      <p className="mt-2.5 font-mono-tech text-[11px] tracking-wide" style={{ color: 'var(--subtle)' }}>
        {lang === 'zh'
          ? '红外热辐射 · 可见光场 · 微纳光谱汇聚成型 · 点击徽标重播'
          : 'Thermal embers · Light-field rays · Spectral photons converging · Click to replay'}
      </p>
    </div>
  );
}
