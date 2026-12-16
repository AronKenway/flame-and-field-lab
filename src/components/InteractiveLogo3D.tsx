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
        renderer.toneMappingExposure = 1.02;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.touchAction = 'none';
        renderer.domElement.style.cursor = 'grab';
        host.innerHTML = '';
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();

        // Studio HDRI reflections for blown-glass / lacquer optical spectrum finish
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envRT.texture;

        const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
        camera.position.set(0, 0.04, 7.6);

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
        keyLight.position.set(4.5, 6.5, 7.5);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xeef6ff, 1.0);
        rimLight.position.set(-5.5, -2.5, -5.0);
        scene.add(rimLight);

        const pivot = new THREE.Group();
        pivot.rotation.set(0.14, -0.26, 0);
        scene.add(pivot);

        // Rich vivid optical lacquer finish matching exact official logo colors with crisp clearcoat highlights
        const matSpectrum = new THREE.MeshPhysicalMaterial({
          vertexColors: true,
          metalness: 0.04,
          roughness: 0.18,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
          iridescence: 0.14,
          iridescenceIOR: 1.32,
          envMapIntensity: 0.9,
        });

        // Ultra-subtle frosted optical glass ring (stays completely clear in both light & dark modes)
        const matCrystalDisc = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#a1a1aa'),
          metalness: 0.2,
          roughness: 0.12,
          clearcoat: 1.0,
          transparent: true,
          opacity: 0.22,
          envMapIntensity: 1.1,
        });

        // Helper: Sample exact measured RGB color from the official logo spectrum by 2D position (x, y)
        // Measured clockwise from official artwork (flipped cleanly into Three.js Y-up coordinates)
        const ringColorStops: Array<[number, InstanceType<typeof THREE.Color>]> = [
          [-180, new THREE.Color('#f19016')], // 9:00 orange-gold
          [-150, new THREE.Color('#83b73e')], // 8:00 lime-green
          [-135, new THREE.Color('#15b67a')], // 7:30 emerald
          [-115, new THREE.Color('#0ea6bb')], // 6:45 teal
          [-90, new THREE.Color('#306fe9')],  // 6:00 bright blue
          [-55, new THREE.Color('#5b4de7')],  // 4:45 violet-indigo cap
          [-35, new THREE.Color('#4a54ea')],  // 4:10 indigo
          [0, new THREE.Color('#2f6fed')],    // 3:00 royal blue
          [20, new THREE.Color('#1796ee')],   // 2:20 sky blue
          [45, new THREE.Color('#11b879')],   // 1:30 emerald green
          [65, new THREE.Color('#86bb3f')],   // 12:45 lime
          [82, new THREE.Color('#efb610')],   // 12:15 gold
          [100, new THREE.Color('#f78c15')],  // 11:40 warm orange
          [130, new THREE.Color('#f55928')],  // 10:40 red-orange
          [160, new THREE.Color('#f7761d')],  // 9:40 orange
          [180, new THREE.Color('#f19016')],  // 9:00 orange-gold
        ];

        const sampleRingColor = (x: number, y: number) => {
          const deg = (Math.atan2(y, x) * 180) / Math.PI; // -180..180 in Y-up
          for (let i = 0; i < ringColorStops.length - 1; i++) {
            const [a0, c0] = ringColorStops[i];
            const [a1, c1] = ringColorStops[i + 1];
            if (deg >= a0 && deg <= a1) {
              const t = (deg - a0) / Math.max(0.001, a1 - a0);
              return c0.clone().lerp(c1, t);
            }
          }
          return new THREE.Color('#2f6fed');
        };

        // Helper: Create a smooth glossy 3D tube along points with smooth vertex-colored spectrum + rounded endcaps
        const buildSpectralTube = (
          pts: InstanceType<typeof THREE.Vector3>[],
          radius: number,
          colorFn: (p: InstanceType<typeof THREE.Vector3>, u: number) => InstanceType<typeof THREE.Color>,
          caps: { start?: boolean; end?: boolean } = { start: true, end: true },
          tubularSegments = 72
        ) => {
          const group = new THREE.Group();
          const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.35);
          const geo = new THREE.TubeGeometry(curve, tubularSegments, radius, 28, false);

          const pos = geo.attributes.position;
          const colors = new Float32Array(pos.count * 3);
          const tmp = new THREE.Vector3();
          const radialSegs = 28;
          for (let i = 0; i < pos.count; i++) {
            tmp.fromBufferAttribute(pos, i);
            const ringIdx = Math.floor(i / (radialSegs + 1));
            const u = Math.min(1, ringIdx / tubularSegments);
            const c = colorFn(tmp, u);
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
          }
          geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
          group.add(new THREE.Mesh(geo, matSpectrum));

          const addCap = (p: InstanceType<typeof THREE.Vector3>, u: number) => {
            const capGeo = new THREE.SphereGeometry(radius, 24, 24);
            const c = colorFn(p, u);
            const capCount = capGeo.attributes.position.count;
            const capColors = new Float32Array(capCount * 3);
            for (let j = 0; j < capCount; j++) {
              capColors[j * 3] = c.r;
              capColors[j * 3 + 1] = c.g;
              capColors[j * 3 + 2] = c.b;
            }
            capGeo.setAttribute('color', new THREE.BufferAttribute(capColors, 3));
            const capMesh = new THREE.Mesh(capGeo, matSpectrum);
            capMesh.position.copy(p);
            group.add(capMesh);
          };

          if (caps.start) addCap(pts[0], 0);
          if (caps.end) addCap(pts[pts.length - 1], 1);
          return group;
        };

        // Scale to fit nicely in viewport (official normalized radius R=1 -> 1.55 world units)
        const S = 1.55;
        const R = 0.918 * S; // Exact measured ring centerline radius
        const TUBE_R = 0.082 * S; // Exact measured ring thickness
        const N_TUBE_R = 0.095 * S; // Slightly bolder optical N strokes matching the official icon

        const makeArcPoints = (startDeg: number, endDeg: number, steps: number) => {
          const arr: InstanceType<typeof THREE.Vector3>[] = [];
          for (let i = 0; i <= steps; i++) {
            const deg = startDeg + ((endDeg - startDeg) * i) / steps;
            const rad = (deg * Math.PI) / 180;
            arr.push(new THREE.Vector3(Math.cos(rad) * R, Math.sin(rad) * R, 0));
          }
          return arr;
        };

        const modules: Array<{
          obj: InstanceType<typeof THREE.Object3D>;
          spec: ModuleSpec;
        }> = [];

        const register = (obj: InstanceType<typeof THREE.Object3D>, spec: ModuleSpec) => {
          obj.position.set(...spec.assembledPos);
          pivot.add(obj);
          modules.push({ obj, spec });
        };

        // --- MODULE 1: Warm Infrared / Red-Orange-Gold Upper-Left Arc (185° -> 68°) ---
        const arcWarmPts = makeArcPoints(185, 68, 36);
        register(
          buildSpectralTube(arcWarmPts, TUBE_R, (p) => sampleRingColor(p.x, p.y), { start: true, end: true }, 64),
          {
            id: 'ring-warm',
            assembledPos: [0, 0, 0],
            explodedPos: [-0.28, 0.24, 0.72],
            scatterPos: [-1.45, 1.35, 1.5],
            scatterRot: [0.45, -0.55, 0.3],
            delay: 0.0,
          }
        );

        // --- MODULE 2: Cool Emerald-Cyan-Blue-Violet Lower Arc (310° -> 185°) ---
        const arcCoolPts = makeArcPoints(-50, -175, 42);
        register(
          buildSpectralTube(arcCoolPts, TUBE_R, (p) => sampleRingColor(p.x, p.y), { start: true, end: true }, 72),
          {
            id: 'ring-cool',
            assembledPos: [0, 0, 0],
            explodedPos: [-0.14, -0.32, -0.68],
            scatterPos: [-1.2, -1.5, -1.35],
            scatterRot: [-0.5, 0.4, -0.35],
            delay: 0.05,
          }
        );

        // --- MODULE 3: Right Electric-Blue Arc Flowing Seamlessly Into Lower-Right N Bridge (68° -> -16° -> inward curve) ---
        const rightArc = makeArcPoints(68, -14, 28);
        const bridgeTail = [
          new THREE.Vector3(0.84 * S, -0.34 * S, 0),
          new THREE.Vector3(0.66 * S, -0.46 * S, 0),
          new THREE.Vector3(0.42 * S, -0.45 * S, 0),
          new THREE.Vector3(0.22 * S, -0.39 * S, 0),
        ];
        const rightBridgePts = [...rightArc, ...bridgeTail];
        const cBlueSky = new THREE.Color('#0c96f2');
        const cIndigo = new THREE.Color('#4753ec');
        register(
          buildSpectralTube(
            rightBridgePts,
            TUBE_R,
            (p, u) => {
              if (u < 0.72) return sampleRingColor(p.x, p.y);
              const t = (u - 0.72) / 0.28;
              return cIndigo.clone().lerp(cBlueSky, t);
            },
            { start: true, end: true },
            80
          ),
          {
            id: 'ring-right-bridge',
            assembledPos: [0, 0, 0],
            explodedPos: [0.36, -0.05, 0.36],
            scatterPos: [1.65, -0.65, 1.2],
            scatterRot: [0.35, 0.65, -0.25],
            delay: 0.1,
          }
        );

        // --- MODULE 4: Stylized "N" Left Leg + Smooth Rounded Peak + Diagonal Spine ---
        const nLeftDiagPts = [
          new THREE.Vector3(-0.46 * S, -0.38 * S, 0),
          new THREE.Vector3(-0.37 * S, 0.02 * S, 0),
          new THREE.Vector3(-0.29 * S, 0.34 * S, 0),
          new THREE.Vector3(-0.24 * S, 0.41 * S, 0),
          new THREE.Vector3(-0.16 * S, 0.33 * S, 0),
          new THREE.Vector3(0.01 * S, 0.02 * S, 0),
          new THREE.Vector3(0.14 * S, -0.26 * S, 0),
          new THREE.Vector3(0.22 * S, -0.39 * S, 0),
        ];
        const cNGreen = new THREE.Color('#19b85c');
        const cNGold = new THREE.Color('#f7b514');
        const cNTeal = new THREE.Color('#12b37f');
        const cNSky = new THREE.Color('#0c96f2');
        register(
          buildSpectralTube(
            nLeftDiagPts,
            N_TUBE_R,
            (_p, u) => {
              if (u < 0.42) return cNGreen.clone().lerp(cNGold, u / 0.42);
              if (u < 0.72) return cNGold.clone().lerp(cNTeal, (u - 0.42) / 0.3);
              return cNTeal.clone().lerp(cNSky, (u - 0.72) / 0.28);
            },
            { start: true, end: true },
            80
          ),
          {
            id: 'n-left-diag',
            assembledPos: [0, 0, 0],
            explodedPos: [-0.12, 0.06, 1.18],
            scatterPos: [-1.15, 1.25, 1.9],
            scatterRot: [-0.55, 0.65, 0.4],
            delay: 0.14,
          }
        );

        // --- MODULE 5: Stylized "N" Right Rising Arm (parallel optical stroke) ---
        const nRightArmPts = [
          new THREE.Vector3(0.18 * S, -0.34 * S, 0),
          new THREE.Vector3(0.25 * S, -0.04 * S, 0),
          new THREE.Vector3(0.32 * S, 0.22 * S, 0),
          new THREE.Vector3(0.37 * S, 0.4 * S, 0),
        ];
        const cNEmeraldTop = new THREE.Color('#14bd67');
        register(
          buildSpectralTube(
            nRightArmPts,
            N_TUBE_R,
            (_p, u) => cNSky.clone().lerp(cNEmeraldTop, u),
            { start: true, end: true },
            44
          ),
          {
            id: 'n-right-arm',
            assembledPos: [0, 0, 0],
            explodedPos: [0.18, 0.16, 1.48],
            scatterPos: [1.35, 1.45, 2.0],
            scatterRot: [0.6, -0.5, -0.45],
            delay: 0.18,
          }
        );

        // --- MODULE 6: Whisper-thin optical metrology calibration ring behind the emblem ---
        const lensGeo = new THREE.TorusGeometry(0.76 * S, 0.016, 16, 72);
        const lensMesh = new THREE.Mesh(lensGeo, matCrystalDisc);
        register(lensMesh, {
          id: 'optical-backing-lens',
          assembledPos: [0, 0, -0.18],
          explodedPos: [0, 0, -1.25],
          scatterPos: [0, -0.9, -1.9],
          scatterRot: [0.4, 0.6, 0.1],
          delay: 0.2,
        });

        // Subtle optical dispersion guide lines visible during exploded state
        const rayMat = new THREE.LineBasicMaterial({
          color: new THREE.Color('#2f6fed'),
          transparent: true,
          opacity: 0,
        });
        const rayGroup = new THREE.Group();
        const rayAnchors: [number, number][] = [
          [-0.24 * S, 0.41 * S],
          [0.37 * S, 0.4 * S],
          [0.22 * S, -0.39 * S],
          [-0.46 * S, -0.38 * S],
        ];
        for (const [rx, ry] of rayAnchors) {
          const pts = [
            new THREE.Vector3(rx, ry, 1.2),
            new THREE.Vector3(rx * 0.9, ry * 0.9, 0),
            new THREE.Vector3(rx * 0.78, ry * 0.78, -1.28),
          ];
          rayGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), rayMat));
        }
        pivot.add(rayGroup);

        // Soft diffused gallery floor contact shadow
        const shadowCanvas = document.createElement('canvas');
        shadowCanvas.width = 256;
        shadowCanvas.height = 256;
        const sctx = shadowCanvas.getContext('2d');
        if (sctx) {
          const grad = sctx.createRadialGradient(128, 128, 12, 128, 128, 122);
          grad.addColorStop(0, 'rgba(9, 9, 11, 0.13)');
          grad.addColorStop(0.55, 'rgba(9, 9, 11, 0.045)');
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
        shadowPlane.position.y = -1.88;
        scene.add(shadowPlane);

        // Pointer drag orbit + hover tilt + click-to-toggle
        let isDragging = false;
        let dragDist = 0;
        let lastX = 0;
        let lastY = 0;
        let targetRotX = 0.14;
        let targetRotY = -0.26;
        let velX = 0;
        let velY = 0;
        let hoverTiltX = 0;
        let hoverTiltY = 0;

        resetFnRef.current = () => {
          targetRotX = 0.14;
          targetRotY = -0.26;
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
          hoverTiltY = nx * 0.16;
          hoverTiltX = ny * 0.12;

          if (!isDragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          dragDist += Math.hypot(dx, dy);
          lastX = e.clientX;
          lastY = e.clientY;
          targetRotY += dx * 0.0095;
          targetRotX = Math.max(-1.15, Math.min(1.15, targetRotX + dy * 0.0085));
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

        // Smooth initial magnetic assembly entrance on load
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

          shadowMat.opacity = dark ? 0.0 : 0.85;
          rayMat.color.set(dark ? '#60a5fa' : '#2f6fed');

          if (!isDragging) {
            if (!prefersReduced) targetRotY += dt * 0.22;
            targetRotY += velY;
            targetRotX = Math.max(-1.15, Math.min(1.15, targetRotX + velX));
            velX *= 0.92;
            velY *= 0.92;
          }

          pivot.rotation.y += (targetRotY + hoverTiltY - pivot.rotation.y) * Math.min(1, dt * 7.5);
          pivot.rotation.x += (targetRotX + hoverTiltX - pivot.rotation.x) * Math.min(1, dt * 7.5);
          const bob = prefersReduced ? 0 : Math.sin(t * 1.45) * 0.06;
          pivot.position.y = bob;

          if (scatterTimerRef.current > 0) {
            scatterTimerRef.current = Math.max(0, scatterTimerRef.current - dt * 1.5);
          }
          const isScattering = scatterTimerRef.current > 0.35;

          const targetExplode = modeRef.current === 'exploded' ? 1 : 0;
          explodeBlend += (targetExplode - explodeBlend) * Math.min(1, dt * 5.2);
          rayMat.opacity = Math.max(0, (explodeBlend - 0.14) * 0.38);
          shadowPlane.scale.setScalar(1 + explodeBlend * 0.2 - bob * 0.12);

          const baseLerp = prefersReduced ? 1 : Math.min(1, dt * (isScattering ? 7.2 : 9.2));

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

            const step = Math.min(1, baseLerp * (1 - spec.delay * 0.35));
            obj.position.x = Math.abs(tx - obj.position.x) < 0.002 ? tx : obj.position.x + (tx - obj.position.x) * step;
            obj.position.y = Math.abs(ty - obj.position.y) < 0.002 ? ty : obj.position.y + (ty - obj.position.y) * step;
            obj.position.z = Math.abs(tz - obj.position.z) < 0.002 ? tz : obj.position.z + (tz - obj.position.z) * step;
            obj.rotation.x = Math.abs(rx - obj.rotation.x) < 0.002 ? rx : obj.rotation.x + (rx - obj.rotation.x) * step;
            obj.rotation.y = Math.abs(ry - obj.rotation.y) < 0.002 ? ry : obj.rotation.y + (ry - obj.rotation.y) * step;
            obj.rotation.z = Math.abs(rz - obj.rotation.z) < 0.002 ? rz : obj.rotation.z + (rz - obj.rotation.z) * step;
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
            <img
              src="/logo.webp"
              alt="微纳光学结构检测团队（光热辐射计量 Team）Logo"
              className="h-56 w-56 object-contain"
            />
          </div>
        )}

        <div
          ref={canvasHostRef}
          className="relative z-10 h-full w-full"
          aria-label={
            lang === 'zh'
              ? '微纳光学结构检测团队（光热辐射计量 Team）3D 光谱交互徽标'
              : 'Micro-Nano Optical Structure Inspection Team interactive 3D spectral emblem'
          }
          role="img"
        />
      </div>

      {/* Minimal floating frosted glass pill controls */}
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
              ? '拆解光谱'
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
        {lang === 'zh' ? '拖动 360° 旋转 · 点击徽标拆解拼接' : 'Drag 360° to orbit · Click emblem to split & snap'}
      </p>
    </div>
  );
}
