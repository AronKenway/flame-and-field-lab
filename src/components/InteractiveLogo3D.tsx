import { useEffect, useRef, useState } from 'react';
import { Layers, Magnet, RotateCcw, Move3d } from 'lucide-react';
import { useSiteLang, useSiteTheme } from '@/lib/usePreferences';

type AssemblyMode = 'assembled' | 'exploded';
type LayerKey = 'all' | 'flame' | 'optics' | 'field';

interface PieceSpec {
  id: string;
  layer: Exclude<LayerKey, 'all'>;
  assembledPos: [number, number, number];
  explodedPos: [number, number, number];
  scatterPos: [number, number, number];
  scatterRot: [number, number, number];
  delay: number;
}

const LAYER_LABELS = {
  all: { en: 'Full Emblem', zh: '完整徽标' },
  flame: { en: 'Flame Core', zh: '火焰热源' },
  optics: { en: 'Microlens Grid', zh: '光场微透镜' },
  field: { en: 'IR Frame', zh: '红外标定框' },
} as const;

const LAYER_NOTES = {
  all: {
    en: 'Drag to orbit 360° · Click logo or controls to split & snap the 16 optical modules.',
    zh: '拖动可 360° 自由旋转 · 点击徽标或下方按钮体验 16 块光学模块拆解与磁吸拼接。',
  },
  flame: {
    en: 'Front F prism + glowing thermal voxel representing 3D flame temperature fields.',
    zh: '前置暖橙 F 棱柱与发光热体素核心——象征三维燃烧火焰温度场。',
  },
  optics: {
    en: '3×3 translucent crystal microlens array sampling spatial & angular light-field rays.',
    zh: '中间 3×3 透明晶体微透镜阵列——同步采集光场的空间与角度信息。',
  },
  field: {
    en: 'Rear mirrored emerald F cavity representing infrared blackbody calibration & outdoor field spirit.',
    zh: '后置森林绿镜像 F 腔体框架——象征星载红外黑体定标与南北湖春游绿意。',
  },
} as const;

export default function InteractiveLogo3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const lang = useSiteLang();
  const theme = useSiteTheme();

  const [mode, setMode] = useState<AssemblyMode>('assembled');
  const [activeLayer, setActiveLayer] = useState<LayerKey>('all');
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [pulseCount, setPulseCount] = useState(0);

  // Refs bridging React controls into the Three.js animation loop cleanly
  const modeRef = useRef<AssemblyMode>('assembled');
  const layerRef = useRef<LayerKey>('all');
  const themeRef = useRef<'light' | 'dark'>(theme);
  const scatterTimerRef = useRef<number>(0);
  const resetViewFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    layerRef.current = activeLayer;
  }, [activeLayer]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const triggerShuffleSnap = () => {
    setMode('assembled');
    modeRef.current = 'assembled';
    scatterTimerRef.current = 1.0; // triggers 0.55s scatter -> magnetic snap wave
    setPulseCount((c) => c + 1);
  };

  const toggleExplode = () => {
    setMode((prev) => {
      const next = prev === 'assembled' ? 'exploded' : 'assembled';
      modeRef.current = next;
      return next;
    });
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

    import('three')
      .then((THREE) => {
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
        renderer.toneMappingExposure = 1.08;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.touchAction = 'none';
        renderer.domElement.style.cursor = 'grab';
        host.innerHTML = '';
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
        camera.position.set(0, 0.15, 7.6);

        // Studio 3-point lighting tailored for warm editorial paper & observatory dark
        const ambient = new THREE.AmbientLight(0xfff8ef, 0.95);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xfff4e4, 2.0);
        keyLight.position.set(5.5, 7.2, 6.8);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0x7cc8a2, 0.9);
        rimLight.position.set(-6.0, -3.5, -5.0);
        scene.add(rimLight);

        const warmFill = new THREE.PointLight(0xf38b4a, 1.35, 16);
        warmFill.position.set(-2.5, 1.8, 3.8);
        scene.add(warmFill);

        // Root pivot group that the user orbits freely
        const pivot = new THREE.Group();
        pivot.rotation.set(0.24, -0.44, 0);
        scene.add(pivot);

        // Helper: create crisp beveled architectural rounded box via ExtrudeGeometry
        const createBeveledBar = (w: number, h: number, d: number, r = 0.08) => {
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

          const bevel = 0.045;
          const geo = new THREE.ExtrudeGeometry(shape, {
            depth: Math.max(0.06, d - bevel * 2),
            bevelEnabled: true,
            bevelThickness: bevel,
            bevelSize: bevel,
            bevelSegments: 3,
            curveSegments: 8,
          });
          geo.center();
          return geo;
        };

        // Shared materials by layer so we can cleanly spotlight/dim layers and switch themes
        const matFlamePrimary = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#D4552B'),
          roughness: 0.3,
          metalness: 0.22,
          transparent: true,
          opacity: 1,
        });
        const matFlameWarm = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#E37239'),
          roughness: 0.28,
          metalness: 0.2,
          transparent: true,
          opacity: 1,
        });
        const matFlameCore = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#F2A93B'),
          emissive: new THREE.Color('#D4552B'),
          emissiveIntensity: 0.55,
          roughness: 0.18,
          metalness: 0.12,
          transparent: true,
          opacity: 1,
        });

        const matOpticsGlass = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#F4EFE4'),
          roughness: 0.1,
          metalness: 0.05,
          transmission: 0.55,
          ior: 1.48,
          thickness: 0.45,
          clearcoat: 0.85,
          clearcoatRoughness: 0.12,
          transparent: true,
          opacity: 0.92,
        });
        const matOpticsBezel = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#C48723'),
          roughness: 0.28,
          metalness: 0.65,
          transparent: true,
          opacity: 1,
        });

        const matFieldPrimary = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#2A6449'),
          roughness: 0.32,
          metalness: 0.24,
          transparent: true,
          opacity: 1,
        });
        const matFieldDeep = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#1F4E38'),
          roughness: 0.36,
          metalness: 0.28,
          transparent: true,
          opacity: 1,
        });

        const pieces: Array<{
          mesh: InstanceType<typeof THREE.Object3D>;
          spec: PieceSpec;
          materials: InstanceType<typeof THREE.Material>[];
        }> = [];

        const addPiece = (
          mesh: InstanceType<typeof THREE.Object3D>,
          spec: PieceSpec,
          materials: InstanceType<typeof THREE.Material>[]
        ) => {
          mesh.position.set(...spec.assembledPos);
          pivot.add(mesh);
          pieces.push({ mesh, spec, materials });
        };

        // --- LAYER 1: FLAME "F" (Front-left architectural F + glowing center flame crystal) ---
        // Vertical spine of front F
        addPiece(
          new THREE.Mesh(createBeveledBar(0.46, 2.1, 0.44), matFlamePrimary),
          {
            id: 'flame-spine',
            layer: 'flame',
            assembledPos: [-0.95, 0, 0.48],
            explodedPos: [-1.18, 0.08, 1.38],
            scatterPos: [-2.45, 0.85, 1.85],
            scatterRot: [0.6, -0.8, 0.45],
            delay: 0.0,
          },
          [matFlamePrimary]
        );
        // Top bar of front F
        addPiece(
          new THREE.Mesh(createBeveledBar(0.95, 0.44, 0.44), matFlameWarm),
          {
            id: 'flame-top',
            layer: 'flame',
            assembledPos: [-0.26, 0.83, 0.48],
            explodedPos: [-0.32, 1.05, 1.48],
            scatterPos: [-0.55, 2.2, 2.15],
            scatterRot: [-0.7, 0.5, 0.65],
            delay: 0.05,
          },
          [matFlameWarm]
        );
        // Mid bar of front F
        addPiece(
          new THREE.Mesh(createBeveledBar(0.76, 0.4, 0.44), matFlameWarm),
          {
            id: 'flame-mid',
            layer: 'flame',
            assembledPos: [-0.35, 0.06, 0.48],
            explodedPos: [-0.42, 0.08, 1.56],
            scatterPos: [-1.5, -1.6, 2.2],
            scatterRot: [0.85, 0.4, -0.5],
            delay: 0.1,
          },
          [matFlameWarm]
        );
        // Glowing Flame Thermal Core (faceted crystal nestled between the two F's)
        const coreGroup = new THREE.Group();
        const outerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), matFlameCore);
        outerCore.scale.set(0.92, 1.18, 0.92);
        const coreRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.42, 0.025, 12, 36),
          matOpticsBezel
        );
        coreRing.rotation.x = Math.PI / 3;
        coreGroup.add(outerCore, coreRing);
        addPiece(
          coreGroup,
          {
            id: 'flame-core',
            layer: 'flame',
            assembledPos: [0.0, 0.0, 0.0],
            explodedPos: [0.0, 0.0, 0.92],
            scatterPos: [0.0, 1.85, 1.5],
            scatterRot: [1.1, 1.4, 0.4],
            delay: 0.24,
          },
          [matFlameCore, matOpticsBezel]
        );

        // --- LAYER 2: 3x3 MICROLENS LIGHT-FIELD ARRAY (Middle optical plane) ---
        const lensGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.16, 20);
        lensGeo.rotateX(Math.PI / 2);
        const ringGeo = new THREE.TorusGeometry(0.195, 0.02, 10, 24);

        let lensIdx = 0;
        for (let row = -1; row <= 1; row++) {
          for (let col = -1; col <= 1; col++) {
            // Skip exact center slot where flame thermal core sits cleanly
            if (row === 0 && col === 0) continue;
            const g = new THREE.Group();
            const lens = new THREE.Mesh(lensGeo, matOpticsGlass);
            const bezel = new THREE.Mesh(ringGeo, matOpticsBezel);
            g.add(lens, bezel);

            const ax = col * 0.56;
            const ay = row * 0.56;
            const angle = Math.atan2(row, col);
            addPiece(
              g,
              {
                id: `mla-${lensIdx}`,
                layer: 'optics',
                assembledPos: [ax, ay, 0.0],
                explodedPos: [ax * 1.24, ay * 1.24, 0.0],
                scatterPos: [
                  Math.cos(angle) * 2.15,
                  Math.sin(angle) * 1.95,
                  (lensIdx % 2 === 0 ? 1 : -1) * 0.9,
                ],
                scatterRot: [row * 0.9, col * 1.1, 0.5],
                delay: 0.08 + lensIdx * 0.022,
              },
              [matOpticsGlass, matOpticsBezel]
            );
            lensIdx++;
          }
        }

        // --- LAYER 3: FIELD MIRRORED "F" + IR BLACKBODY CALIBRATION FRAME (Rear-right) ---
        // Right vertical spine of mirrored F
        addPiece(
          new THREE.Mesh(createBeveledBar(0.46, 2.1, 0.44), matFieldPrimary),
          {
            id: 'field-spine',
            layer: 'field',
            assembledPos: [0.95, 0, -0.48],
            explodedPos: [1.18, -0.08, -1.38],
            scatterPos: [2.45, -0.85, -1.85],
            scatterRot: [-0.6, 0.85, -0.45],
            delay: 0.02,
          },
          [matFieldPrimary]
        );
        // Bottom bar of mirrored F
        addPiece(
          new THREE.Mesh(createBeveledBar(0.95, 0.44, 0.44), matFieldDeep),
          {
            id: 'field-bottom',
            layer: 'field',
            assembledPos: [0.26, -0.83, -0.48],
            explodedPos: [0.32, -1.05, -1.48],
            scatterPos: [0.65, -2.15, -2.1],
            scatterRot: [0.7, -0.5, -0.6],
            delay: 0.07,
          },
          [matFieldDeep]
        );
        // Mid bar of mirrored F
        addPiece(
          new THREE.Mesh(createBeveledBar(0.76, 0.4, 0.44), matFieldPrimary),
          {
            id: 'field-mid',
            layer: 'field',
            assembledPos: [0.35, -0.06, -0.48],
            explodedPos: [0.42, -0.08, -1.56],
            scatterPos: [1.65, 1.45, -2.05],
            scatterRot: [-0.75, -0.45, 0.55],
            delay: 0.12,
          },
          [matFieldPrimary]
        );
        // Two sleek brushed-brass optical calibration rail bars flanking the microlens plane
        const railGeo = createBeveledBar(1.18, 0.14, 0.14, 0.035);
        addPiece(
          new THREE.Mesh(railGeo, matOpticsBezel),
          {
            id: 'calib-rail-top',
            layer: 'field',
            assembledPos: [0.0, 1.02, -0.48],
            explodedPos: [0.0, 1.32, -1.28],
            scatterPos: [1.5, 2.2, -1.2],
            scatterRot: [0.6, 0.8, 0.4],
            delay: 0.16,
          },
          [matOpticsBezel]
        );
        addPiece(
          new THREE.Mesh(railGeo, matOpticsBezel),
          {
            id: 'calib-rail-bot',
            layer: 'field',
            assembledPos: [0.0, -1.02, 0.48],
            explodedPos: [0.0, -1.32, 1.28],
            scatterPos: [-1.5, -2.2, 1.2],
            scatterRot: [-0.6, -0.8, 0.4],
            delay: 0.18,
          },
          [matOpticsBezel]
        );

        // Subtle optical ray-tracing guides visible when exploded
        const rayMat = new THREE.LineBasicMaterial({
          color: new THREE.Color('#D4552B'),
          transparent: true,
          opacity: 0,
        });
        const rayLines = new THREE.Group();
        const rayEndpoints: [number, number][] = [
          [-0.56, 0.56],
          [0.56, 0.56],
          [-0.56, -0.56],
          [0.56, -0.56],
        ];
        for (const [rx, ry] of rayEndpoints) {
          const pts = [
            new THREE.Vector3(0, 0, 0.92),
            new THREE.Vector3(rx * 1.24, ry * 1.24, 0),
            new THREE.Vector3(rx * 0.9, ry * 0.9, -1.45),
          ];
          const g = new THREE.BufferGeometry().setFromPoints(pts);
          rayLines.add(new THREE.Line(g, rayMat));
        }
        pivot.add(rayLines);

        // Subtle thin architectural reference ring
        const haloMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color('#8A8478'),
          transparent: true,
          opacity: 0.18,
        });
        const haloRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.008, 8, 72), haloMat);
        haloRing.rotation.x = Math.PI / 2.25;
        haloRing.rotation.y = 0.2;
        pivot.add(haloRing);

        // Pointer drag orbit with damped inertia + click-to-toggle detection
        let isDragging = false;
        let dragDistance = 0;
        let lastX = 0;
        let lastY = 0;
        let targetRotX = 0.24;
        let targetRotY = -0.44;
        let velX = 0;
        let velY = 0;

        resetViewFnRef.current = () => {
          targetRotX = 0.24;
          targetRotY = -0.44;
          velX = 0;
          velY = 0;
        };

        const onPointerDown = (e: PointerEvent) => {
          isDragging = true;
          dragDistance = 0;
          lastX = e.clientX;
          lastY = e.clientY;
          renderer.domElement.style.cursor = 'grabbing';
          renderer.domElement.setPointerCapture(e.pointerId);
        };

        const onPointerMove = (e: PointerEvent) => {
          if (!isDragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          dragDistance += Math.hypot(dx, dy);
          lastX = e.clientX;
          lastY = e.clientY;
          targetRotY += dx * 0.0095;
          targetRotX = Math.max(-1.15, Math.min(1.15, targetRotX + dy * 0.0085));
          velY = dx * 0.0035;
          velX = dy * 0.003;
        };

        const onPointerUp = (e: PointerEvent) => {
          if (!isDragging) return;
          isDragging = false;
          renderer.domElement.style.cursor = 'grab';
          try {
            renderer.domElement.releasePointerCapture(e.pointerId);
          } catch {}
          // A crisp click (minimal drag) toggles Explode <-> Assemble!
          if (dragDistance < 6) {
            toggleExplode();
          }
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        renderer.domElement.addEventListener('pointermove', onPointerMove);
        renderer.domElement.addEventListener('pointerup', onPointerUp);
        renderer.domElement.addEventListener('pointercancel', onPointerUp);

        const resize = () => {
          if (!host) return;
          const rect = host.getBoundingClientRect();
          const w = Math.max(200, Math.floor(rect.width));
          const h = Math.max(200, Math.floor(rect.height));
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(host);

        // Start with a satisfying initial snap-in assembly on load (unless reduced motion)
        if (!prefersReduced) {
          for (const item of pieces) {
            item.mesh.position.set(...item.spec.explodedPos);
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

          // Sync light intensity with dark/light theme cleanly
          const dark = themeRef.current === 'dark';
          ambient.intensity = dark ? 1.1 : 0.95;
          keyLight.intensity = dark ? 2.25 : 2.0;
          haloMat.opacity = dark ? 0.24 : 0.16;

          // Gentle idle rotation + inertia damping
          if (!isDragging) {
            if (!prefersReduced) {
              targetRotY += dt * 0.22;
            }
            targetRotY += velY;
            targetRotX = Math.max(-1.15, Math.min(1.15, targetRotX + velX));
            velX *= 0.92;
            velY *= 0.92;
          }

          pivot.rotation.y += (targetRotY - pivot.rotation.y) * Math.min(1, dt * 8);
          pivot.rotation.x += (targetRotX - pivot.rotation.x) * Math.min(1, dt * 8);
          pivot.position.y = prefersReduced ? 0 : Math.sin(t * 1.4) * 0.06;

          // Handle scatter -> snap wave timer
          if (scatterTimerRef.current > 0) {
            scatterTimerRef.current = Math.max(0, scatterTimerRef.current - dt * 1.55);
          }
          const isScattering = scatterTimerRef.current > 0.35;

          const targetExplode = modeRef.current === 'exploded' ? 1 : 0;
          explodeBlend += (targetExplode - explodeBlend) * Math.min(1, dt * 5.2);
          rayMat.opacity = Math.max(0, (explodeBlend - 0.15) * 0.5);

          // Subtle breathing glow on the Flame Core
          matFlameCore.emissiveIntensity = 0.45 + Math.sin(t * 2.6) * 0.18;
          coreGroup.rotation.y = prefersReduced ? 0 : t * 0.7;

          // Update each of the 16 modular pieces smoothly
          const curLayer = layerRef.current;
          const lerpSpeed = prefersReduced ? 1 : Math.min(1, dt * (isScattering ? 6.5 : 6.2));

          for (const item of pieces) {
            const { spec, mesh } = item;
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
              tx =
                spec.assembledPos[0] +
                (spec.explodedPos[0] - spec.assembledPos[0]) * explodeBlend;
              ty =
                spec.assembledPos[1] +
                (spec.explodedPos[1] - spec.assembledPos[1]) * explodeBlend;
              tz =
                spec.assembledPos[2] +
                (spec.explodedPos[2] - spec.assembledPos[2]) * explodeBlend;
            }

            // Slight spotlight lift when its specific layer is focused
            const isHighlighted = curLayer === 'all' || curLayer === spec.layer;
            if (curLayer !== 'all' && curLayer === spec.layer && !isScattering) {
              tz += spec.layer === 'flame' ? 0.18 : spec.layer === 'field' ? -0.18 : 0;
            }

            const step = Math.min(1, lerpSpeed * (1 - spec.delay * 0.6));
            mesh.position.x += (tx - mesh.position.x) * step;
            mesh.position.y += (ty - mesh.position.y) * step;
            mesh.position.z += (tz - mesh.position.z) * step;

            if (spec.id !== 'flame-core') {
              mesh.rotation.x += (rx - mesh.rotation.x) * step;
              mesh.rotation.y += (ry - mesh.rotation.y) * step;
              mesh.rotation.z += (rz - mesh.rotation.z) * step;
            }

            const targetOpacity =
              spec.layer === 'optics'
                ? isHighlighted
                  ? 0.92
                  : 0.22
                : isHighlighted
                  ? 1.0
                  : 0.24;

            for (const m of item.materials) {
              if ('opacity' in m && typeof m.opacity === 'number') {
                m.opacity += (targetOpacity - m.opacity) * Math.min(1, dt * 8);
              }
            }
          }

          renderer.render(scene, camera);
        };

        animate();

        cleanupFn = () => {
          cancelAnimationFrame(rafId);
          ro.disconnect();
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          renderer.domElement.removeEventListener('pointermove', onPointerMove);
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
    <div
      ref={containerRef}
      className="relative flex flex-col overflow-hidden rounded-2xl border"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'var(--surface)',
        boxShadow: 'var(--shadow-md)',
      }}
    >
      {/* Top quiet telemetry bar */}
      <div
        className="flex items-center justify-between border-b px-4 py-2.5 text-xs"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2 font-mono-tech" style={{ color: 'var(--muted)' }}>
          <Move3d className="h-3.5 w-3.5" style={{ color: 'var(--accent-flame)' }} />
          <span>
            {lang === 'zh'
              ? '3D 交互徽标 · 拖动旋转 / 点击拆拼'
              : 'Interactive 3D Emblem · Drag to orbit'}
          </span>
        </div>
        <span
          className="rounded-full px-2 py-0.5 font-mono-tech text-[11px]"
          style={{
            backgroundColor:
              mode === 'exploded' ? 'var(--accent-flame-soft)' : 'var(--accent-field-soft)',
            color: mode === 'exploded' ? 'var(--accent-flame)' : 'var(--accent-field)',
          }}
        >
          {mode === 'exploded'
            ? lang === 'zh'
              ? '拆解态 · 16 模块'
              : 'Exploded · 16 pcs'
            : lang === 'zh'
              ? '拼接态 · F&F'
              : 'Assembled · F&F'}
        </span>
      </div>

      {/* Interactive 3D Viewport */}
      <div className="relative h-[320px] w-full sm:h-[370px] lg:h-[400px]">
        {/* Subtle technical grid backdrop */}
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 48%, rgba(212, 85, 43, 0.08), transparent 58%), radial-gradient(circle at 75% 75%, rgba(42, 100, 73, 0.08), transparent 52%)',
          }}
        />

        {/* Crisp static SVG emblem visible immediately & as fallback when WebGL is unavailable */}
        {(!webglReady || webglFailed) && (
          <div className="absolute inset-0 flex items-center justify-center p-8">
            <svg
              viewBox="0 0 220 220"
              className="h-56 w-56 transition-transform duration-500"
              style={{
                transform: mode === 'exploded' ? 'scale(1.06)' : 'scale(1)',
              }}
              aria-label="Flame & Field Lab 3D Modular Emblem"
            >
              <g transform={mode === 'exploded' ? 'translate(-14, -8)' : 'translate(0,0)'}>
                <rect x="44" y="42" width="32" height="136" rx="8" fill="#D4552B" />
                <rect x="70" y="42" width="54" height="30" rx="8" fill="#E37239" />
                <rect x="70" y="96" width="44" height="28" rx="8" fill="#E37239" />
              </g>
              <g>
                <polygon points="110,84 128,110 110,136 92,110" fill="#F2A93B" />
                <circle cx="110" cy="110" r="24" fill="none" stroke="#C48723" strokeWidth="2" />
              </g>
              <g transform={mode === 'exploded' ? 'translate(14, 8)' : 'translate(0,0)'}>
                <rect x="144" y="42" width="32" height="136" rx="8" fill="#2A6449" />
                <rect x="96" y="148" width="54" height="30" rx="8" fill="#1F4E38" />
                <rect x="106" y="96" width="44" height="28" rx="8" fill="#2A6449" />
              </g>
            </svg>
          </div>
        )}

        <div
          ref={canvasHostRef}
          className="relative z-10 h-full w-full"
          aria-label={
            lang === 'zh'
              ? 'Flame & Field Lab 可旋转拼接 3D 徽标画布'
              : 'Flame & Field Lab interactive 3D rotatable and assemblable logo canvas'
          }
          role="img"
        />
      </div>

      {/* Layer inspector + Assembly controls */}
      <div
        className="flex flex-col gap-3 border-t p-3.5 sm:p-4"
        style={{
          borderColor: 'var(--border)',
          backgroundColor: 'var(--surface-raised)',
        }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'flame', 'optics', 'field'] as LayerKey[]).map((key) => {
            const active = activeLayer === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveLayer(key)}
                className="cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active ? 'var(--ink)' : 'var(--surface)',
                  color: active ? 'var(--bg)' : 'var(--muted)',
                }}
              >
                {LAYER_LABELS[key][lang]}
              </button>
            );
          })}
        </div>

        <p className="m-0 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
          {LAYER_NOTES[activeLayer][lang]}
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={toggleExplode}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors hover:opacity-90"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: mode === 'exploded' ? 'var(--accent-flame)' : 'var(--surface)',
              color: mode === 'exploded' ? '#ffffff' : 'var(--ink)',
            }}
          >
            <Layers className="h-3.5 w-3.5" />
            {mode === 'exploded'
              ? lang === 'zh'
                ? '一键拼接复原'
                : 'Snap Assemble'
              : lang === 'zh'
                ? '拆解光学层级'
                : 'Explode Layers'}
          </button>

          <button
            type="button"
            onClick={triggerShuffleSnap}
            key={pulseCount}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors hover:opacity-90"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--surface)',
              color: 'var(--ink)',
            }}
          >
            <Magnet className="h-3.5 w-3.5" style={{ color: 'var(--accent-field)' }} />
            {lang === 'zh' ? '散开再拼' : 'Shuffle & Snap'}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveLayer('all');
              setMode('assembled');
              modeRef.current = 'assembled';
              resetViewFnRef.current?.();
            }}
            className="ml-auto inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs transition-colors hover:opacity-80"
            style={{ color: 'var(--muted)' }}
            aria-label={lang === 'zh' ? '复位视角' : 'Reset view'}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {lang === 'zh' ? '复位' : 'Reset'}
          </button>
        </div>
      </div>
    </div>
  );
}
