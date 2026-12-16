import { useEffect, useRef, useState } from 'react';
import { Layers, Magnet as MagnetIcon, RotateCcw } from 'lucide-react';
import { useSiteLang, useSiteTheme } from '@/lib/usePreferences';

type AssemblyMode = 'assembled' | 'exploded';

interface ModuleSpec {
  id: string;
  assembledPos: [number, number, number];
  explodedPos: [number, number, number];
  scatterPos: [number, number, number];
  scatterRot: [number, number, number];
  delay: number;
}

export default function InteractiveLogo3D() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const lang = useSiteLang();
  const theme = useSiteTheme();

  const [mode, setMode] = useState<AssemblyMode>('assembled');
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const modeRef = useRef<AssemblyMode>('assembled');
  const themeRef = useRef<'light' | 'dark'>(theme);
  const scatterTimerRef = useRef<number>(0);
  const resetFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const toggleExplode = () => {
    setMode((prev) => {
      const next = prev === 'assembled' ? 'exploded' : 'assembled';
      modeRef.current = next;
      return next;
    });
  };

  const triggerScatterSnap = () => {
    setMode('assembled');
    modeRef.current = 'assembled';
    scatterTimerRef.current = 1.0;
  };

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let disposed = false;
    let rafId = 0;
    let cleanupFn: (() => void) | null = null;

    Promise.all([
      import('three'),
      import('three/examples/jsm/environments/RoomEnvironment.js'),
    ])
      .then(([THREE, { RoomEnvironment }]) => {
        if (disposed || !host) return;

        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          });
        } catch {
          setWebglFailed(true);
          return;
        }

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.touchAction = 'none';
        renderer.domElement.style.cursor = 'grab';
        host.innerHTML = '';
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();

        // Studio HDRI reflections via RoomEnvironment PMREM (Thrine / Apple studio chrome & glass look)
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envRT.texture;

        const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
        camera.position.set(0, 0.08, 8.2);

        // Crisp 3-point gallery lighting
        const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
        keyLight.position.set(5, 7, 7);
        scene.add(keyLight);

        const rimCool = new THREE.DirectionalLight(0xdbeafe, 1.35);
        rimCool.position.set(-6, 3, -5);
        scene.add(rimCool);

        const emberGlow = new THREE.PointLight(0xff5a26, 2.2, 8);
        emberGlow.position.set(0, 0, 0.2);
        scene.add(emberGlow);

        const pivot = new THREE.Group();
        pivot.rotation.set(0.18, -0.38, 0.03);
        scene.add(pivot);

        // Helper: Sleek precision-machined ribbon geometry with silky chamfered bevels
        const makeRibbon = (w: number, h: number, d: number, r = 0.08) => {
          const shape = new THREE.Shape();
          const hw = w / 2 - r;
          const hh = h / 2 - r;
          shape.moveTo(-hw, -hh - r);
          shape.lineTo(hw, -hh - r);
          shape.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
          shape.lineTo(hw + r, hh);
          shape.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
          shape.lineTo(-hw, hh + r);
          shape.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
          shape.lineTo(-hw - r, -hh);
          shape.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);

          const bevel = 0.055;
          const geo = new THREE.ExtrudeGeometry(shape, {
            depth: Math.max(0.05, d - bevel * 2),
            bevelEnabled: true,
            bevelThickness: bevel,
            bevelSize: bevel,
            bevelSegments: 6,
            curveSegments: 16,
          });
          geo.center();
          return geo;
        };

        // LUXURY STUDIO MATERIALS
        // 1. Liquid Mirror Silver-Chrome (Front F + Precision Aperture Ring)
        const matChrome = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#F4F4F6'),
          metalness: 1.0,
          roughness: 0.06,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          envMapIntensity: 1.85,
        });

        // 2. Brushed Obsidian Titanium (Rear Mirrored F) — adapts smoothly in dark mode
        const matObsidian = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#18181B'),
          metalness: 0.88,
          roughness: 0.18,
          clearcoat: 0.75,
          clearcoatRoughness: 0.12,
          envMapIntensity: 1.5,
        });

        // 3. Dichroic Optical Crystal Glass (Center Lens + Microlens Array)
        const matCrystalGlass = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#FFFFFF'),
          metalness: 0.0,
          roughness: 0.03,
          transmission: 0.94,
          ior: 1.54,
          thickness: 1.15,
          iridescence: 0.92,
          iridescenceIOR: 1.32,
          iridescenceThicknessRange: [180, 520],
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          envMapIntensity: 2.0,
        });

        // 4. Molten Thermal Flame Core (Surgical precision accent glowing through crystal)
        const matThermalCore = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#FF4D1C'),
          emissive: new THREE.Color('#FF3D00'),
          emissiveIntensity: 0.85,
          metalness: 0.15,
          roughness: 0.12,
          clearcoat: 1.0,
          envMapIntensity: 1.4,
        });

        const modules: Array<{
          obj: InstanceType<typeof THREE.Object3D>;
          spec: ModuleSpec;
        }> = [];

        const register = (obj: InstanceType<typeof THREE.Object3D>, spec: ModuleSpec) => {
          obj.position.set(...spec.assembledPos);
          pivot.add(obj);
          modules.push({ obj, spec });
        };

        // --- SCULPTED FRONT "F" (Liquid Mirror Chrome) ---
        register(new THREE.Mesh(makeRibbon(0.32, 2.05, 0.28, 0.09), matChrome), {
          id: 'chrome-f-spine',
          assembledPos: [-0.92, 0.0, 0.42],
          explodedPos: [-1.14, 0.06, 1.38],
          scatterPos: [-2.4, 0.8, 1.9],
          scatterRot: [0.55, -0.8, 0.4],
          delay: 0.0,
        });
        register(new THREE.Mesh(makeRibbon(0.98, 0.3, 0.28, 0.09), matChrome), {
          id: 'chrome-f-top',
          assembledPos: [-0.28, 0.87, 0.42],
          explodedPos: [-0.34, 1.08, 1.48],
          scatterPos: [-0.5, 2.2, 2.1],
          scatterRot: [-0.7, 0.45, 0.55],
          delay: 0.05,
        });
        register(new THREE.Mesh(makeRibbon(0.76, 0.27, 0.28, 0.08), matChrome), {
          id: 'chrome-f-mid',
          assembledPos: [-0.38, 0.06, 0.42],
          explodedPos: [-0.46, 0.08, 1.56],
          scatterPos: [-1.5, -1.65, 2.25],
          scatterRot: [0.75, 0.35, -0.5],
          delay: 0.09,
        });

        // --- SCULPTED REAR MIRRORED "F" (Anodized Obsidian Titanium) ---
        register(new THREE.Mesh(makeRibbon(0.32, 2.05, 0.28, 0.09), matObsidian), {
          id: 'obsidian-f-spine',
          assembledPos: [0.92, 0.0, -0.42],
          explodedPos: [1.14, -0.06, -1.38],
          scatterPos: [2.4, -0.8, -1.9],
          scatterRot: [-0.55, 0.8, -0.4],
          delay: 0.02,
        });
        register(new THREE.Mesh(makeRibbon(0.98, 0.3, 0.28, 0.09), matObsidian), {
          id: 'obsidian-f-bot',
          assembledPos: [0.28, -0.87, -0.42],
          explodedPos: [0.34, -1.08, -1.48],
          scatterPos: [0.55, -2.2, -2.1],
          scatterRot: [0.7, -0.45, -0.55],
          delay: 0.07,
        });
        register(new THREE.Mesh(makeRibbon(0.76, 0.27, 0.28, 0.08), matObsidian), {
          id: 'obsidian-f-mid',
          assembledPos: [0.38, -0.06, -0.42],
          explodedPos: [0.46, -0.08, -1.56],
          scatterPos: [1.5, 1.65, -2.25],
          scatterRot: [-0.75, -0.35, 0.5],
          delay: 0.11,
        });

        // --- CENTER OPTICAL CRYSTAL LENS & PRECISION GIMBAL RINGS ---
        const mainLensGeo = new THREE.CylinderGeometry(0.68, 0.68, 0.22, 48);
        mainLensGeo.rotateX(Math.PI / 2);
        const mainLens = new THREE.Mesh(mainLensGeo, matCrystalGlass);
        register(mainLens, {
          id: 'optical-crystal-lens',
          assembledPos: [0, 0, 0],
          explodedPos: [0, 0, 0],
          scatterPos: [0, 0.4, 0.7],
          scatterRot: [0.6, 0.9, 0.2],
          delay: 0.14,
        });

        // Outer precision chrome optical gimbal ring with smooth machined finish
        const outerGimbal = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.026, 20, 96), matChrome);
        outerGimbal.rotation.x = Math.PI / 2.6;
        outerGimbal.rotation.y = 0.28;
        register(outerGimbal, {
          id: 'chrome-gimbal-outer',
          assembledPos: [0, 0, 0],
          explodedPos: [0, 0, -0.52],
          scatterPos: [0.4, 1.3, -1.1],
          scatterRot: [1.0, 0.4, 0.3],
          delay: 0.16,
        });

        // Inner aperture bezel ring wrapping the crystal lens
        const lensBezel = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.032, 20, 72), matChrome);
        register(lensBezel, {
          id: 'chrome-lens-bezel',
          assembledPos: [0, 0, 0],
          explodedPos: [0, 0, 0.48],
          scatterPos: [-0.5, -1.1, 1.2],
          scatterRot: [-0.8, 0.6, 0.2],
          delay: 0.18,
        });

        // 4 quadrant refractive crystal microlens spheres
        const microGeo = new THREE.SphereGeometry(0.14, 28, 28);
        const quads: [number, number][] = [
          [-0.56, 0.56],
          [0.56, 0.56],
          [-0.56, -0.56],
          [0.56, -0.56],
        ];
        quads.forEach(([qx, qy], i) => {
          const orb = new THREE.Mesh(microGeo, matCrystalGlass);
          register(orb, {
            id: `micro-lens-${i}`,
            assembledPos: [qx, qy, 0],
            explodedPos: [qx * 1.42, qy * 1.42, i % 2 === 0 ? 0.22 : -0.22],
            scatterPos: [qx * 3.1, qy * 3.1, (i % 2 === 0 ? 1 : -1) * 1.3],
            scatterRot: [0.5, 0.5, 0.5],
            delay: 0.12 + i * 0.025,
          });
        });

        // Molten Flame Thermal Core (faceted diamond octahedron inside crystal lens)
        const coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), matThermalCore);
        coreMesh.scale.set(0.88, 1.22, 0.88);
        register(coreMesh, {
          id: 'thermal-core',
          assembledPos: [0, 0, 0],
          explodedPos: [0, 0, 0.86],
          scatterPos: [0, 1.9, 1.6],
          scatterRot: [1.2, 1.4, 0.5],
          delay: 0.22,
        });

        // Subtle laser-thin optical ray sightlines visible only during exploded state
        const rayMat = new THREE.LineBasicMaterial({
          color: new THREE.Color('#FF4D1C'),
          transparent: true,
          opacity: 0,
        });
        const rayGroup = new THREE.Group();
        for (const [qx, qy] of quads) {
          const pts = [
            new THREE.Vector3(0, 0, 0.86),
            new THREE.Vector3(qx * 1.42, qy * 1.42, 0),
            new THREE.Vector3(qx * 0.85, qy * 0.85, -1.4),
          ];
          rayGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), rayMat));
        }
        pivot.add(rayGroup);

        // Soft diffused studio contact shadow on the white gallery floor
        const shadowCanvas = document.createElement('canvas');
        shadowCanvas.width = 256;
        shadowCanvas.height = 256;
        const sctx = shadowCanvas.getContext('2d');
        if (sctx) {
          const grad = sctx.createRadialGradient(128, 128, 8, 128, 128, 122);
          grad.addColorStop(0, 'rgba(9, 9, 11, 0.14)');
          grad.addColorStop(0.55, 'rgba(9, 9, 11, 0.05)');
          grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
          sctx.fillStyle = grad;
          sctx.fillRect(0, 0, 256, 256);
        }
        const shadowTex = new THREE.CanvasTexture(shadowCanvas);
        const shadowMat = new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.9,
        });
        const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), shadowMat);
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = -1.78;
        scene.add(shadowPlane);

        // Smooth drag orbit + hover parallax + click-to-toggle
        let isDragging = false;
        let dragDist = 0;
        let lastX = 0;
        let lastY = 0;
        let targetRotX = 0.18;
        let targetRotY = -0.38;
        let velX = 0;
        let velY = 0;
        let hoverTiltX = 0;
        let hoverTiltY = 0;

        resetFnRef.current = () => {
          targetRotX = 0.18;
          targetRotY = -0.38;
          velX = 0;
          velY = 0;
        };

        const onPointerDown = (e: PointerEvent) => {
          isDragging = true;
          dragDist = 0;
          lastX = e.clientX;
          lastY = e.clientY;
          renderer.domElement.style.cursor = 'grabbing';
          renderer.domElement.setPointerCapture(e.pointerId);
        };

        const onPointerMove = (e: PointerEvent) => {
          const rect = renderer.domElement.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
          const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
          hoverTiltY = nx * 0.14;
          hoverTiltX = ny * 0.1;

          if (!isDragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          dragDist += Math.hypot(dx, dy);
          lastX = e.clientX;
          lastY = e.clientY;
          targetRotY += dx * 0.0095;
          targetRotX = Math.max(-1.1, Math.min(1.1, targetRotX + dy * 0.0085));
          velY = dx * 0.003;
          velX = dy * 0.0025;
        };

        const onPointerLeave = () => {
          hoverTiltX = 0;
          hoverTiltY = 0;
        };

        const onPointerUp = (e: PointerEvent) => {
          if (!isDragging) return;
          isDragging = false;
          renderer.domElement.style.cursor = 'grab';
          try {
            renderer.domElement.releasePointerCapture(e.pointerId);
          } catch {}
          if (dragDist < 6) {
            toggleExplode();
          }
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        renderer.domElement.addEventListener('pointermove', onPointerMove);
        renderer.domElement.addEventListener('pointerleave', onPointerLeave);
        renderer.domElement.addEventListener('pointerup', onPointerUp);
        renderer.domElement.addEventListener('pointercancel', onPointerUp);

        const resize = () => {
          if (!host) return;
          const rect = host.getBoundingClientRect();
          const w = Math.max(220, Math.floor(rect.width));
          const h = Math.max(220, Math.floor(rect.height));
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(host);

        // Initial magnetic assembly entrance
        if (!prefersReduced) {
          for (const m of modules) {
            m.obj.position.set(...m.spec.explodedPos);
          }
        }

        setWebglReady(true);

        const clock = new THREE.Clock();
        let explodeBlend = 0;

        const animate = () => {
          if (disposed) return;
          rafId = requestAnimationFrame(animate);

          const dt = Math.min(clock.getDelta(), 0.05);
          const t = clock.elapsedTime;
          const dark = themeRef.current === 'dark';

          // Theme-responsive studio material calibration (crisp two-tone contrast in both modes)
          matObsidian.color.set(dark ? '#52525B' : '#18181B');
          matChrome.color.set(dark ? '#FFFFFF' : '#F4F4F6');
          shadowMat.opacity = dark ? 0.0 : 0.85;

          if (!isDragging) {
            if (!prefersReduced) targetRotY += dt * 0.24;
            targetRotY += velY;
            targetRotX = Math.max(-1.1, Math.min(1.1, targetRotX + velX));
            velX *= 0.92;
            velY *= 0.92;
          }

          pivot.rotation.y += (targetRotY + hoverTiltY - pivot.rotation.y) * Math.min(1, dt * 7.5);
          pivot.rotation.x += (targetRotX + hoverTiltX - pivot.rotation.x) * Math.min(1, dt * 7.5);
          const bob = prefersReduced ? 0 : Math.sin(t * 1.45) * 0.07;
          pivot.position.y = bob;

          if (scatterTimerRef.current > 0) {
            scatterTimerRef.current = Math.max(0, scatterTimerRef.current - dt * 1.5);
          }
          const isScattering = scatterTimerRef.current > 0.35;

          const targetExplode = modeRef.current === 'exploded' ? 1 : 0;
          explodeBlend += (targetExplode - explodeBlend) * Math.min(1, dt * 5.2);
          rayMat.opacity = Math.max(0, (explodeBlend - 0.12) * 0.45);
          shadowPlane.scale.setScalar(1 + explodeBlend * 0.22 - bob * 0.15);

          // Living thermal core subtle pulse & slow spin
          matThermalCore.emissiveIntensity = 0.72 + Math.sin(t * 2.5) * 0.25;
          coreMesh.rotation.y = prefersReduced ? 0 : t * 0.85;
          outerGimbal.rotation.z = prefersReduced ? 0 : t * 0.18;

          const baseLerp = prefersReduced ? 1 : Math.min(1, dt * (isScattering ? 6.8 : 6.4));

          for (const item of modules) {
            const { spec, obj } = item;
            let tx: number;
            let ty: number;
            let tz: number;
            let rx = 0;
            let ry = 0;
            let rz = 0;

            if (isScattering) {
              tx = spec.scatterPos[0];
              ty = spec.scatterPos[1];
              tz = spec.scatterPos[2];
              rx = spec.scatterRot[0];
              ry = spec.scatterRot[1];
              rz = spec.scatterRot[2];
            } else {
              tx = spec.assembledPos[0] + (spec.explodedPos[0] - spec.assembledPos[0]) * explodeBlend;
              ty = spec.assembledPos[1] + (spec.explodedPos[1] - spec.assembledPos[1]) * explodeBlend;
              tz = spec.assembledPos[2] + (spec.explodedPos[2] - spec.assembledPos[2]) * explodeBlend;
            }

            const step = Math.min(1, baseLerp * (1 - spec.delay * 0.5));
            obj.position.x += (tx - obj.position.x) * step;
            obj.position.y += (ty - obj.position.y) * step;
            obj.position.z += (tz - obj.position.z) * step;

            if (spec.id !== 'thermal-core' && spec.id !== 'chrome-gimbal-outer') {
              obj.rotation.x += (rx - obj.rotation.x) * step;
              obj.rotation.y += (ry - obj.rotation.y) * step;
              obj.rotation.z += (rz - obj.rotation.z) * step;
            }
          }

          renderer.render(scene, camera);
        };

        animate();

        cleanupFn = () => {
          cancelAnimationFrame(rafId);
          ro.disconnect();
          envRT.dispose();
          pmrem.dispose();
          shadowTex.dispose();
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          renderer.domElement.removeEventListener('pointermove', onPointerMove);
          renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
          renderer.domElement.removeEventListener('pointerup', onPointerUp);
          renderer.domElement.removeEventListener('pointercancel', onPointerUp);
          renderer.dispose();
        };
      })
      .catch(() => {
        if (!disposed) setWebglFailed(true);
      });

    return () => {
      disposed = true;
      if (cleanupFn) cleanupFn();
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center">
      {/* Borderless floating gallery canvas directly on pure white */}
      <div className="relative h-[380px] w-full sm:h-[460px] lg:h-[520px]">
        {(!webglReady || webglFailed) && (
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              viewBox="0 0 220 220"
              className="h-56 w-56 opacity-90"
              aria-label="Flame & Field Lab Chrome Optical Emblem"
            >
              <defs>
                <linearGradient id="ffChrome" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E4E4E7" />
                  <stop offset="50%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#A1A1AA" />
                </linearGradient>
              </defs>
              <circle cx="110" cy="110" r="68" fill="none" stroke="#E4E4E7" strokeWidth="1.5" />
              <path d="M52 48H116V66H74V98H106V116H74V172H52V48Z" fill="url(#ffChrome)" stroke="#D4D4D8" />
              <polygon points="110,86 126,110 110,134 94,110" fill="#FF4D1C" />
              <path d="M168 172H104V154H146V122H114V104H146V48H168V172Z" fill="#18181B" />
            </svg>
          </div>
        )}

        <div
          ref={canvasHostRef}
          className="relative z-10 h-full w-full"
          aria-label={
            lang === 'zh'
              ? 'Flame & Field Lab 液态铬与光学晶体 3D 交互徽标'
              : 'Flame & Field Lab liquid chrome and crystal glass interactive 3D emblem'
          }
          role="img"
        />
      </div>

      {/* Ultra-clean floating frosted glass pill bar (Awwwards minimal) */}
      <div
        className="-mt-4 relative z-20 inline-flex flex-wrap items-center justify-center gap-1 rounded-full border p-1.5 backdrop-blur-xl"
        style={{
          backgroundColor: 'var(--glass-bg)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <button
          type="button"
          onClick={toggleExplode}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-all"
          style={{
            backgroundColor: mode === 'exploded' ? 'var(--ink)' : 'transparent',
            color: mode === 'exploded' ? 'var(--bg)' : 'var(--ink)',
          }}
        >
          <Layers className="h-3.5 w-3.5" />
          {mode === 'exploded'
            ? lang === 'zh'
              ? '拼接复原'
              : 'Assemble'
            : lang === 'zh'
              ? '拆解层级'
              : 'Explode'}
        </button>

        <button
          type="button"
          onClick={triggerScatterSnap}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium transition-colors hover:opacity-75"
          style={{ color: 'var(--ink)' }}
        >
          <MagnetIcon className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
          {lang === 'zh' ? '散开再拼' : 'Shuffle & Snap'}
        </button>

        <span className="h-4 w-px" style={{ backgroundColor: 'var(--border-strong)' }} aria-hidden="true" />

        <button
          type="button"
          onClick={() => {
            setMode('assembled');
            modeRef.current = 'assembled';
            resetFnRef.current?.();
          }}
          className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full px-3 text-xs transition-colors hover:opacity-75"
          style={{ color: 'var(--muted)' }}
          aria-label={lang === 'zh' ? '复位视角' : 'Reset 3D view'}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{lang === 'zh' ? '复位' : 'Reset'}</span>
        </button>
      </div>

      <p className="mt-2.5 font-mono-tech text-[11px] tracking-wide" style={{ color: 'var(--subtle)' }}>
        {lang === 'zh' ? '拖动 360° 旋转 · 点击徽标拆解拼接' : 'Drag 360° to orbit · Click sculpture to split & snap'}
      </p>
    </div>
  );
}
