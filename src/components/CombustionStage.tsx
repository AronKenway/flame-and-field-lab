import { useEffect, useRef, type CSSProperties } from 'react';
import { useSiteLang, useSiteTheme } from '@/lib/usePreferences';

/*
  Hero emblem — the production particle emblem (LogoFusionStage) re-read as particles in a
  combustion medium. The particle engine, ring/N stroke look, orbit vortex, hover stirring,
  streaks and glint are unchanged. New:
    - two flame colour maps instead of the rainbow: flame and inferno. Each page load starts on a
      random one; while the particles orbit in the ring a heat front sweeps round and recolours
      them into the other map, so every assembled emblem shows one coherent map
      (?cmap=flame | inferno locks a single map, no morph)
    - the dark end of each map (soot black; violet + black for inferno) gets half the particles
      it would by hue alone; the freed share goes to red / orange / yellow
    - longer dwell in the dispersed ring and in the assembled emblem
    - once per state, a light beam enters from a random direction (any of 360°) and interacts with
      the particles it meets: scattering (rays thrown off), reflection (beam bounces), refraction
      (beam bends); BEAM_GAIN sets how strongly. The beam also knocks particles out: the struck
      one flies on along the beam, its neighbours are pushed out under a thin pressure ring, and
      the medium parts along the path; each knocked particle springs back home (KNOCK_*)
    - the beam is a travelling pulse, not a line left on screen: behind the head the path stays lit
      for ~0.2-0.3 s and then dies away (core first, glow last); on white its cross-section is a
      glowing filament (amber -> gold -> warm yellow, the dark theme's golden identity); the head
      flares at every interaction and scattered light shoots out as short streaks (BEAM_LAYERS_*)
    - the emblem burns: a low-res heat field fed by the particles rises, sways and cools into
      flame tongues behind them (own small canvas, scaled up by the browser); beam strikes make
      the flames flare up; real flames on dark (at half strength), a faint warm haze on white
      (FIRE_*)
    - furnace glow: the dark space surrounded by particles (inside the ring, between the strokes,
      the hole of the dispersed ring) glows like the inside of a kiln and breathes slowly; a few
      small sparks rise out of it and cool as they go; in every phase (GLOW_*, SPARK_*)
    - particle material by temperature: matte irregular soot at the cold end, solid char beads in
      the middle, embers with a hot core at the hot end (faint halo on dark only); log-normal sizes;
      flicker that grows with temperature; a few particles slightly out of focus; beam hits flash
      briefly and then leave a warm afterglow (material idea from a Codex review)
    - larger particles on the white theme
    - white theme: the emblem sits in a dark, upright, square-cornered observation window (corner
      marks, vignette, hairline edge) and is drawn as on the dark theme (WINDOW_ON_LIGHT; the
      owner's idea)
    - on a large stage the whole scene is drawn up to 1.35x larger (DISPLAY_SCALE_MAX); on dark
      the stage edges fade out (STAGE_EDGE_FADE)
*/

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
  pal: [RGB, RGB]; // colour in each map (MAPS order)
  mix: number; // 0 = current map, 1 = next map (during a ring morph)
  mixQ: number; // quantised mix the colour string was built for
  heat: number; // 0..1 rank along the colour map (cold soot -> hot ember)
  bucket: number; // colour bucket -> pre-rendered sprite
  depth: number; // -1 behind, 0 in, 1 in front of the focal plane
  shape: number; // soot outline variant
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
  flash: number; // 1 -> 0 after being struck by the beam
  // Beam knock-on: displacement from the particle's own position, springs back to 0
  ox: number;
  oy: number;
  ovx: number;
  ovy: number;
  knockT: number; // seconds since knocked, -1 = at rest
}

interface AmbientMote {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  color: string;
  pal: [RGB, RGB];
  phase: number;
}

interface SpectralArc {
  arm: number;
  color: string;
  pal: [RGB, RGB];
  startAngle: number;
  endAngle: number;
  phaseOffset: number;
}

interface BeamVertex {
  x: number;
  y: number;
  i: number; // beam intensity after this vertex
  s: number; // path length from the entry point, px (time the pulse passed = s / BEAM_SPEED)
}

interface Beam {
  verts: BeamVertex[];
  hx: number;
  hy: number;
  dx: number;
  dy: number;
  intensity: number;
  hits: number;
  free: number; // distance to travel before the next interaction is allowed
  struck: Set<number>;
  waked: Set<number>; // particles already pushed aside by the passing beam
  done: boolean;
  s: number; // path length travelled by the head, px
  t: number; // beam clock, s (keeps running after the head has left, while the trail dies away)
  flare: number; // 1 -> 0, the head flares up at each interaction
  cx: number; // centre of the emblem (canvas centre), px
  cy: number;
}

interface Ray {
  x: number;
  y: number;
  dx: number;
  dy: number;
  len: number;
  age: number;
  life: number;
  a: number;
}

type CyclePhase = 'assembling' | 'assembled' | 'dispersing';
type Stop = [number, string];
type RGB = [number, number, number];

const MAPS = ['flame', 'inferno'] as const;
type MapName = (typeof MAPS)[number];

// Flame / combustion colour maps (position 0..1 -> colour)
const COLORMAPS: Record<MapName, Stop[]> = {
  flame: [
    [0, '#000000'],
    [0.16, '#240502'],
    [0.34, '#7a1004'],
    [0.5, '#c8290a'],
    [0.64, '#f2520f'],
    [0.78, '#ff8a1e'],
    [0.9, '#ffc53d'],
    [1, '#fff1b0'],
  ],
  inferno: [
    [0, '#000004'],
    [0.13, '#1b0c41'],
    [0.25, '#4a0c6b'],
    [0.38, '#781c6d'],
    [0.5, '#a52c60'],
    [0.63, '#cf4446'],
    [0.75, '#ed6925'],
    [0.88, '#fb9b06'],
    [0.95, '#f7d13d'],
    [1, '#fcffa4'],
  ],
};
// Per theme: the part of each map in use (black/soot reads on white, never on black; white never
// on white) and where the map's dark end stops (soot for flame, black + violet for inferno).
interface MapStyle {
  range: [number, number];
  darkBelow: number;
}
const CMAP_STYLE: Record<MapName, { light: MapStyle; dark: MapStyle }> = {
  flame: { light: { range: [0.04, 0.86], darkBelow: 0.3 }, dark: { range: [0.3, 1], darkBelow: 0.4 } },
  inferno: { light: { range: [0.02, 0.86], darkBelow: 0.45 }, dark: { range: [0.28, 1], darkBelow: 0.45 } },
};
// Share of the dark-end particles that stay dark (0.5 = half as many black / violet particles)
const DARK_KEEP = 0.5;

// Ring-phase colour morph: a soft heat front sweeps once round the ring
const MORPH_START_SEC = 1.0; // after the ring phase begins
const MORPH_FRONT_SPEED = 1.9; // rad / s, faster than any particle orbits
const MORPH_SOFT = 1.5; // rad, width of the front's soft edge
const MORPH_RATE = 2.2; // max mix change per second per particle (no pops)

// Autonomous breathing rhythm (seconds) — longer dwell in both the ring and the emblem
const ASSEMBLING_MIN_SEC = 2.0;
const ASSEMBLED_HOLD_SEC = 9.0;
const AUTO_DISPERSE_SEC = 7.0;
const TOUCH_BURST_SEC = 2.6;

// Light beam through the combustion medium
const BEAM_SPEED = 620; // px / s — slow enough to follow each interaction
const BEAM_IN_EMBLEM_AT = 2.8; // s after the emblem has assembled
const BEAM_MAX_HITS = 8;
const BEAM_FREE_PATH = 24; // px between interactions
// On the white theme the emblem sits in a dark observation window (styled like the display of a
// thermal-radiation instrument) and is drawn exactly as on the dark theme. The owner's idea: light
// cannot be added to a white page, but inside a dark window it can. false -> the white-theme
// rendering below (BEAM_LAYERS_LIGHT, FIRE_LUT_LIGHT, GLOW_ALPHA_LIGHT, ...) is used instead.
const WINDOW_ON_LIGHT = true;
// The scene is laid out for an emblem EMBLEM_BOX px across (see sampleFromImage) and every length
// in it was tuned at that size. On a larger stage the whole scene (particles, beam, flames, glow,
// pointer) is drawn up to DISPLAY_SCALE_MAX times larger instead, so all proportions hold.
const EMBLEM_BOX = 390;
const DISPLAY_SCALE_MAX = 1.35;
const LIGHT_SIZE_MUL = 1.4; // thicker particles on the white theme
const DARK_SIZE_MUL = 1.08;
const BEAM_GAIN = 1.1; // strength of beam-particle interaction (kick, scattered light, bend, hit flash)
const BEAM_BEND = 1.08; // extra deflection of the beam at a refraction, on top of BEAM_GAIN
// What an interaction does to the beam (probabilities; the rest refracts). Every kind turns it,
// so the beam no longer runs straight through the ring or the emblem.
const BEAM_P_SCATTER = 0.37; // light thrown off all round, the beam nudged 2-6 deg
const BEAM_P_REFLECT = 0.18; // glances off, away from the particle
const BEAM_REFRACT_MIN = 0.16; // rad, x BEAM_GAIN x BEAM_BEND -> ~11-26 deg
const BEAM_REFRACT_MAX = 0.38;
const BEAM_REFLECT_MIN = 0.26; // rad (~15 deg) for a grazing hit ...
const BEAM_REFLECT_MAX = 0.55; // ... up to ~32 deg head-on
// Until the beam has passed the centre of the emblem, a turn that swings it away from the centre
// keeps only this share, so it gets into the middle instead of glancing off the ring at once
const BEAM_AWAY_K = 0.45;
// The beam is drawn as a travelling pulse: behind the head every layer stays at full strength for
// `hold` seconds, then dies away exponentially. The core cools first, the wide glow last, so the
// trail goes hot -> amber -> gone. [width px, alpha, "r,g,b", hold s, decay time s]
type BeamLayer = [number, number, string, number, number];
const BEAM_LAYERS_DARK: BeamLayer[] = [
  [20, 0.09, '255,176,74', 0.3, 0.22],
  [9, 0.26, '255,176,74', 0.26, 0.17],
  [3.6, 0.88, '255,176,74', 0.22, 0.13],
  [1.6, 1, '255,246,230', 0.16, 0.1],
];
// On white the beam keeps the dark theme's golden identity, so it reads as light and stands apart
// from the red / orange particles. A near-white core would vanish on the page, so the cross-section
// runs like a glowing filament: saturated amber body -> bright gold -> warm yellow centre.
// (Palette from a Codex review.)
const BEAM_LAYERS_LIGHT: BeamLayer[] = [
  [22, 0.1, '255,164,12', 0.3, 0.24],
  [11, 0.26, '255,151,0', 0.27, 0.19],
  [4.6, 0.98, '247,139,0', 0.24, 0.15],
  [2.6, 1, '255,184,28', 0.2, 0.13],
  [1.2, 1, '255,231,132', 0.16, 0.1],
];

// Burning medium inside the emblem: a low-resolution heat field simulated on the CPU at a fixed
// rate. Particles feed heat in; it rises through a gently swirling velocity field, spreads a little
// sideways and cools, so flame tongues lick up between the particles. Drawn through a heat ->
// colour table behind the particles: real flames on dark, a faint warm heat haze on white.
// (Approach and first parameters from a Codex review.)
const FIRE_CELL = 4; // CSS px per cell
const FIRE_HZ = 30; // simulation steps per second
const FIRE_TAU = 0.38; // s, cooling time constant
const FIRE_RISE = 46; // px/s, base upward speed (hotter rises faster)
const FIRE_SIDE = 0.05; // sideways spread per step
const FIRE_FLOOR = 0.008; // heat below this is cleared
const FIRE_FEED_EVERY = 2; // every n-th particle feeds the fire (a fixed subset)
const FIRE_HIT_HEAT = 0.6; // extra heat where the beam strikes a particle
// [heat, "r,g,b", alpha]
const FIRE_LUT_DARK: [number, string, number][] = [
  [0, '49,0,0', 0],
  [0.08, '100,8,0', 0.08],
  [0.2, '165,27,3', 0.22],
  [0.4, '230,66,5', 0.42],
  [0.62, '255,118,14', 0.6],
  [0.82, '255,173,40', 0.75],
  [1, '255,224,138', 0.85],
];
// On white, light cannot be added: heat has to read through saturation, so the flames are a
// saturated red-orange that warms towards amber in the hottest cores (a pale gold vanished)
const FIRE_LUT_LIGHT: [number, string, number][] = [
  [0, '255,110,25', 0],
  [0.2, '255,105,25', 0.2],
  [0.45, '255,115,30', 0.5],
  [0.7, '255,135,40', 0.8],
  [1, '255,165,60', 1],
];
// Flame strength, at the owner's request: half of the first version (0.9 / 0.85), then 30% less
const FIRE_GAIN_DARK = 0.315;
const FIRE_GAIN_LIGHT = 0.294;

// Furnace glow: the dark space inside and between the particles glows like the inside of a kiln.
// Every particle radiates (hotter ones more) and the radiation is spread over ~66 px, so it gathers
// where particles surround the space (inside the ring, between the strokes, the hole of the
// dispersed ring) and fades outside. It breathes slowly and is drawn into its own coarse canvas
// under the flames, in every phase.
const GLOW_CELL = 12; // px per cell
const GLOW_BLUR = 5; // box-blur radius in cells; 3 passes ~ a Gaussian with sigma ~66 px
const GLOW_TAU = 0.6; // s, temporal smoothing (no jitter as particles move)
const GLOW_LIFT = 1.3; // the densest walls are hidden under particles: lift the open space
// Only space that is well surrounded by particles glows: outside the ring (particles on one side
// only) the field is about half as strong and falls below this threshold
const GLOW_FLOOR = 0.3;
// At full glow. Dark: 40% below the first version (0.26) at the owner's request. White: a warm
// amber wash on the page (light peach where faint -> orange where strong), strong enough to read
const GLOW_ALPHA_DARK = 0.156;
const GLOW_ALPHA_LIGHT = 0.2;
// Rising sparks: a few small embers drift up out of the hot zone, cooling as they go
const SPARK_RATE = 16; // per second
const SPARK_MAX = 50;
// 256-entry RGBA table (straight alpha, as ImageData wants)
const buildFireLut = (stops: [number, string, number][]) => {
  const out = new Uint8ClampedArray(256 * 4);
  const s = stops.map(([h, rgb, a]) => [h, ...rgb.split(',').map(Number), a] as number[]);
  for (let i = 0; i < 256; i++) {
    const h = i / 255;
    let k = 1;
    while (k < s.length - 1 && s[k][0] < h) k++;
    const p = s[k - 1];
    const q = s[k];
    const f = Math.max(0, Math.min(1, (h - p[0]) / Math.max(1e-6, q[0] - p[0])));
    for (let c = 0; c < 3; c++) out[i * 4 + c] = p[c + 1] + (q[c + 1] - p[c + 1]) * f;
    out[i * 4 + 3] = 255 * (p[4] + (q[4] - p[4]) * f);
  }
  return out;
};
// Brightness of a layer at a given age behind the head
const beamFall = (l: BeamLayer, age: number) => (age <= l[3] ? 1 : Math.exp(-(age - l[3]) / l[4]));
// Age past which a layer is below ~0.3 % and is no longer drawn
const beamCut = (l: BeamLayer) => l[3] + l[4] * Math.log(l[1] * 300);
const BEAM_LINGER = Math.max(...BEAM_LAYERS_DARK.map(beamCut), ...BEAM_LAYERS_LIGHT.map(beamCut));

// Beam knock-on: particles near the beam are knocked out a little, then spring back home.
// Flight is ballistic with drag first (spring eased in), then a slightly underdamped return.
const KNOCK_V_HIT = 330; // px/s, the particle the beam strikes
const KNOCK_R = 28; // px, neighbours of an interaction within this radius are pushed out
const KNOCK_V_NEAR = 240; // px/s at the interaction point, falling to 0 at KNOCK_R
const WAKE_R = 12; // px either side of the beam path: the medium parts as the beam passes
const WAKE_V = 110; // px/s sideways
const KNOCK_DRAG = 7; // 1/s
const KNOCK_K = 32; // 1/s², return spring (~0.9 Hz; with the drag, damping ratio ~0.6)
const KNOCK_MAX = 44; // px, never knocked further than this

// Particle material: pre-rendered sprites per colour bucket, drawn with drawImage
const SPRITE_PX = 32; // sprite canvas size
const SPRITE_R = 11; // particle body radius inside the sprite (rest is room for halo / defocus)
const BUCKETS = 48; // colour buckets along the map
const SOOT_LUM = 0.14; // darker than this -> matte, slightly irregular soot
const EMBER_LUM = 0.55; // brighter than this -> ember with a hot core

const lumOf = (c: RGB) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;

const hexToRgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];

const sampleMap = (stops: Stop[], t: number): [number, number, number] => {
  const x = Math.max(0, Math.min(1, t));
  for (let i = 1; i < stops.length; i++) {
    const [p1, c1] = stops[i];
    if (x <= p1) {
      const [p0, c0] = stops[i - 1];
      const k = p1 > p0 ? (x - p0) / (p1 - p0) : 0;
      const a = hexToRgb(c0);
      const b = hexToRgb(c1);
      return [
        Math.round(a[0] + (b[0] - a[0]) * k),
        Math.round(a[1] + (b[1] - a[1]) * k),
        Math.round(a[2] + (b[2] - a[2]) * k),
      ];
    }
  }
  return hexToRgb(stops[stops.length - 1][1]);
};

// ?cmap=flame | inferno locks one map; otherwise null (random start + ring morph)
const readCmap = (): number | null => {
  try {
    const v = new URLSearchParams(window.location.search).get('cmap');
    const i = MAPS.indexOf(v as MapName);
    return i >= 0 ? i : null;
  } catch {
    return null;
  }
};

const lerpRgb = (a: RGB, b: RGB, k: number): RGB => [
  Math.round(a[0] + (b[0] - a[0]) * k),
  Math.round(a[1] + (b[1] - a[1]) * k),
  Math.round(a[2] + (b[2] - a[2]) * k),
];
const rgbStr = (c: RGB) => `rgb(${c[0]},${c[1]},${c[2]})`;
const rgbaStr = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// ---- Observation window (white theme, see WINDOW_ON_LIGHT) ------------------------------------
// A dark, slightly warm upright rectangle with square corners, lifted off the page by a soft warm
// shadow; inside: a faint lift at the centre (looking into a furnace), a vignette and a hairline
// edge over the emblem, and corner marks.
const WIN_ASPECT = '6 / 7'; // width / height: taller than wide (540 x 630 at full width)
const WIN_MAX_W = 540; // px; the emblem keeps its size (it follows the shorter side)
const WIN_FADE = 'opacity 0.5s ease';
const EDGE_MASK =
  'linear-gradient(to right, transparent, #000 8%, #000 92%, transparent), linear-gradient(to bottom, transparent, #000 8%, #000 92%, transparent)';
const STAGE_EDGE_FADE: CSSProperties = {
  maskImage: EDGE_MASK,
  maskComposite: 'intersect',
  WebkitMaskImage: EDGE_MASK,
  WebkitMaskComposite: 'source-in',
};
const winBg = (on: boolean): CSSProperties => ({
  position: 'absolute',
  inset: 0,
  borderRadius: 'inherit',
  background: 'radial-gradient(120% 95% at 50% 52%, #1b120c 0%, #0e0a08 54%, #070605 100%)',
  opacity: on ? 1 : 0,
  transition: WIN_FADE,
  pointerEvents: 'none',
});
const winFrame = (on: boolean): CSSProperties => ({
  position: 'absolute',
  inset: 0,
  zIndex: 20,
  borderRadius: 'inherit',
  boxShadow: 'inset 0 0 90px 8px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,196,150,0.1)',
  opacity: on ? 1 : 0,
  transition: WIN_FADE,
  pointerEvents: 'none',
});
const winCorner = (pos: 'tl' | 'tr' | 'bl' | 'br'): CSSProperties => {
  const line = '1px solid rgba(255,214,180,0.32)';
  return {
    position: 'absolute',
    width: 12,
    height: 12,
    [pos[0] === 't' ? 'top' : 'bottom']: 16,
    [pos[1] === 'l' ? 'left' : 'right']: 16,
    [pos[0] === 't' ? 'borderTop' : 'borderBottom']: line,
    [pos[1] === 'l' ? 'borderLeft' : 'borderRight']: line,
  };
};

export default function CombustionStage() {
  const lang = useSiteLang();
  const theme = useSiteTheme();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fireRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLCanvasElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const scaleRef = useRef(1); // display scale: CSS px per scene px (see DISPLAY_SCALE_MAX)

  // The theme the emblem is drawn for: inside the observation window it is always dark
  const windowed = WINDOW_ON_LIGHT && theme === 'light';
  const drawTheme: 'light' | 'dark' = windowed ? 'dark' : theme;
  const themeRef = useRef<'light' | 'dark'>(drawTheme);
  useEffect(() => {
    themeRef.current = drawTheme;
  }, [drawTheme]);

  // Same studio emblem sources as the production version (shape and stroke look)
  const logoSrc = drawTheme === 'dark' ? '/logo-glass.webp' : '/logo-chrome.webp';

  // Current colour map (index into MAPS); chosen once per page load, kept across theme switches
  const mapRef = useRef<{ cur: number; locked: boolean } | null>(null);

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
    const stage = stageRef.current;
    const fireCanvas = fireRef.current;
    const glowCanvas = glowRef.current;
    if (!canvas || !stage || !fireCanvas || !glowCanvas) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let alive = true;
    let rafId = 0;
    let onScreen = true;

    const isDarkNow = themeRef.current === 'dark';
    const themeKey = isDarkNow ? 'dark' : 'light';
    if (!mapRef.current) {
      const forced = readCmap();
      mapRef.current =
        forced !== null
          ? { cur: forced, locked: true }
          : { cur: Math.floor(Math.random() * MAPS.length), locked: false };
    }
    const mapState = mapRef.current;
    // Colour of map m at normalised heat t (0..1 across the part of the map this theme uses)
    const rgbAt = (m: number, t: number): RGB => {
      const s = CMAP_STYLE[MAPS[m]][themeKey];
      return sampleMap(COLORMAPS[MAPS[m]], s.range[0] + (s.range[1] - s.range[0]) * Math.max(0, Math.min(1, t)));
    };
    const palAt = (t: number): [RGB, RGB] => [rgbAt(0, t), rgbAt(1, t)];
    const sizeMul = isDarkNow ? DARK_SIZE_MUL : LIGHT_SIZE_MUL;

    // Seed delicate ambient orbiting motes (embers)
    const motes: AmbientMote[] = [];
    for (let i = 0; i < 24; i++) {
      const pal = palAt(0.35 + Math.random() * 0.65);
      motes.push({
        angle: (Math.PI * 2 * i) / 24 + Math.random() * 0.35,
        radius: 0.34 + Math.random() * 0.11,
        speed: (0.12 + Math.random() * 0.2) * (i % 2 === 0 ? 1 : -1),
        size: (1.25 + Math.random() * 1.85) * sizeMul,
        color: rgbStr(pal[mapState.cur]),
        pal,
        phase: Math.random() * Math.PI * 2,
      });
    }
    motesRef.current = motes;

    const arc = (arm: number, t: number, startAngle: number, endAngle: number, phaseOffset: number): SpectralArc => {
      const pal = palAt(t);
      return { arm, color: rgbStr(pal[mapState.cur]), pal, startAngle, endAngle, phaseOffset };
    };
    arcsRef.current = [
      arc(0, 0.95, -2.9, -1.2, 0),
      arc(0, 0.8, -2.2, -0.6, 0.16),
      arc(1, 0.65, -0.8, 0.9, 0.28),
      arc(1, 0.5, 0.15, 1.75, 0.4),
      arc(2, 0.35, 0.95, 2.55, 0.52),
      arc(2, 0.75, 1.8, 3.35, 0.64),
    ];

    // Flame-tinted aura, motes and arcs at a given progress k of the current -> next map morph
    const auraStops = [0.55, 0.85, 0.4, 0.7, 0.95, 0.55];
    const auraAlpha = [0.22, 0.18, 0.2, 0.22, 0.16, 0.22];
    const auraPals = auraStops.map(palAt);
    const paintDecor = (k: number) => {
      const from = mapState.cur;
      const to = 1 - from;
      if (auraRef.current) {
        const cols = auraPals.map((p, i) => rgbaStr(lerpRgb(p[from], p[to], k), auraAlpha[i]));
        auraRef.current.style.background = `conic-gradient(from 210deg at 50% 50%, ${cols.join(', ')})`;
      }
      for (const m of motesRef.current) m.color = rgbStr(lerpRgb(m.pal[from], m.pal[to], k));
      for (const a of arcsRef.current) a.color = rgbStr(lerpRgb(a.pal[from], a.pal[to], k));
    };
    paintDecor(0);

    const paintParticle = (p: Particle) => {
      const q = Math.round(p.mix * 24);
      if (q === p.mixQ) return;
      p.mixQ = q;
      const from = mapState.cur;
      p.color = rgbStr(lerpRgb(p.pal[from], p.pal[1 - from], q / 24));
    };

    // Ring colour morph state (one sweep per ring phase)
    const morph = { active: false, doneThisRing: false, front: 0, start: 0, decorQ: 0 };
    const MORPH_SPAN = Math.PI * 2 + MORPH_SOFT;

    // ---- Particle material ------------------------------------------------------------------
    // Cold end of the map = soot (dark, matte, slightly irregular); middle = char (solid bead,
    // faintly brighter centre); hot end = ember (hot core with soft falloff, faint halo on dark
    // only). Sprites are built lazily per (map, colour bucket, variant) and cached.
    let bucketPal: [RGB[], RGB[]] = [[], []];
    let spriteCache = new Map<number, HTMLCanvasElement>();
    const sootShapes = [0, 1, 2].map(() => Array.from({ length: 10 }, () => 0.9 + Math.random() * 0.2));

    const makeSprite = (c: RGB, shape: number, soft: boolean): HTMLCanvasElement => {
      const s = document.createElement('canvas');
      s.width = SPRITE_PX;
      s.height = SPRITE_PX;
      const g = s.getContext('2d');
      if (!g) return s;
      const m = SPRITE_PX / 2;
      const R = SPRITE_R;
      const lum = lumOf(c);
      if (soft) {
        // Slightly out of focus: same colour, no hard edge
        const grad = g.createRadialGradient(m, m, 0, m, m, R * 1.3);
        grad.addColorStop(0, rgbaStr(c, 0.92));
        grad.addColorStop(0.42, rgbaStr(c, 0.78));
        grad.addColorStop(1, rgbaStr(c, 0));
        g.fillStyle = grad;
        g.fillRect(0, 0, SPRITE_PX, SPRITE_PX);
        return s;
      }
      if (shape >= 0) {
        // Soot: matte, crisp, gently irregular outline (smooth closed curve through jittered radii)
        const rs = sootShapes[shape % sootShapes.length];
        const n = rs.length;
        const pt = (i: number): [number, number] => {
          const a = (i / n) * Math.PI * 2;
          const r = R * rs[((i % n) + n) % n];
          return [m + Math.cos(a) * r, m + Math.sin(a) * r];
        };
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const [x0, y0] = pt(i);
          const [x1, y1] = pt(i + 1);
          const mx = (x0 + x1) / 2;
          const my = (y0 + y1) / 2;
          if (i === 0) g.moveTo(mx, my);
          else g.quadraticCurveTo(x0, y0, mx, my);
        }
        g.closePath();
        g.fillStyle = rgbStr(lerpRgb(c, [0, 0, 0], 0.1));
        g.fill();
        return s;
      }
      const ember = lum > EMBER_LUM;
      if (ember && isDarkNow) {
        const halo = g.createRadialGradient(m, m, R * 0.75, m, m, R * 1.42);
        halo.addColorStop(0, rgbaStr(c, 0.26));
        halo.addColorStop(1, rgbaStr(c, 0));
        g.fillStyle = halo;
        g.fillRect(0, 0, SPRITE_PX, SPRITE_PX);
      }
      const hot = ember ? (isDarkNow ? 0.5 : 0.26) : isDarkNow ? 0.16 : 0.1;
      const core = lerpRgb(c, [255, 241, 198], hot);
      const edge = lerpRgb(c, [38, 8, 2], isDarkNow ? 0.06 : 0.16);
      const grad = g.createRadialGradient(m, m, 0, m, m, R);
      grad.addColorStop(0, rgbStr(core));
      grad.addColorStop(ember ? 0.34 : 0.42, rgbStr(c));
      grad.addColorStop(0.86, rgbStr(edge));
      grad.addColorStop(1, rgbaStr(edge, 0.85));
      g.fillStyle = grad;
      g.beginPath();
      g.arc(m, m, R, 0, Math.PI * 2);
      g.fill();
      return s;
    };

    const getSprite = (map: number, bucket: number, shape: number, soft: boolean) => {
      const c: RGB = bucketPal[map][bucket] ?? [0, 0, 0];
      const soot = !soft && lumOf(c) < SOOT_LUM;
      const variant = soft ? 3 : soot ? shape : 0;
      const key = (map * BUCKETS + bucket) * 4 + variant;
      let s = spriteCache.get(key);
      if (!s) {
        s = makeSprite(c, soot ? shape : -1, soft);
        spriteCache.set(key, s);
      }
      return s;
    };

    // Beam hit: a short bright flash plus a slower warm afterglow
    const radialSprite = (stops: [number, string][]) => {
      const s = document.createElement('canvas');
      s.width = SPRITE_PX;
      s.height = SPRITE_PX;
      const g = s.getContext('2d');
      if (g) {
        const m = SPRITE_PX / 2;
        const grad = g.createRadialGradient(m, m, 0, m, m, m);
        for (const [o, col] of stops) grad.addColorStop(o, col);
        g.fillStyle = grad;
        g.fillRect(0, 0, SPRITE_PX, SPRITE_PX);
      }
      return s;
    };
    const hitCore = radialSprite(
      isDarkNow
        ? [
            [0, 'rgba(255,250,236,1)'],
            [0.45, 'rgba(255,236,190,0.75)'],
            [1, 'rgba(255,214,150,0)'],
          ]
        : [
            [0, 'rgba(255,246,214,1)'],
            [0.45, 'rgba(255,214,120,0.8)'],
            [1, 'rgba(255,190,90,0)'],
          ],
    );
    const hitGlow = radialSprite(
      isDarkNow
        ? [
            [0, 'rgba(255,170,80,0.9)'],
            [0.5, 'rgba(255,120,40,0.35)'],
            [1, 'rgba(255,90,30,0)'],
          ]
        : [
            [0, 'rgba(255,120,40,0.75)'],
            [0.5, 'rgba(255,90,30,0.28)'],
            [1, 'rgba(255,77,28,0)'],
          ],
    );
    const hitList: { x: number; y: number; r: number; prompt: number; after: number }[] = [];

    // Log-normal size spread (mean area unchanged): mostly small particles, a few larger ones
    const sizeScale = () => {
      const u = Math.max(1e-6, Math.random());
      const v = Math.random();
      const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      return Math.min(1.52, Math.max(0.64, Math.exp(0.24 * z - 0.058)));
    };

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
      const logoBox = Math.min(w * 0.72, h * 0.76, EMBLEM_BOX);
      const offsetX = (w - logoBox) / 2;
      const offsetY = (h - logoBox) / 2;
      const cx = w / 2;
      const cy = h / 2;
      // Keep dispersed orbital vortex comfortably inside canvas with generous margin
      const maxR = minDim * 0.42;

      const prevPts = preservePos ? particlesRef.current : [];
      const pts: Particle[] = [];
      const heats: number[] = [];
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

          // Position along the emblem's spectral gradient -> temperature-like value for the colour map
          let t: number;
          if (sat > 0.18 && maxC > minC) {
            let hue: number;
            if (maxC === r) hue = ((g - b) / (maxC - minC)) * 60;
            else if (maxC === g) hue = (2 + (b - r) / (maxC - minC)) * 60;
            else hue = (4 + (r - g) / (maxC - minC)) * 60;
            if (hue < 0) hue += 360;
            if (hue > 330) hue -= 360;
            t = hue / 265;
          } else {
            const ang = Math.atan2(py - sampleRes / 2, px - sampleRes / 2);
            t = (((ang + 2.36 + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2)) * 0.95;
          }
          t = Math.max(0, Math.min(1, t + (Math.random() - 0.5) * 0.08));

          // Airy organic dispersion around home anchor so assembled logo breathes openly
          const edgeLooseness = a < 220 ? 1.55 : 1.0;
          const jitterSpread = 4.8 * edgeLooseness;
          const jx = (Math.random() - 0.5) * jitterSpread;
          const jy = (Math.random() - 0.5) * jitterSpread;
          const tx = offsetX + (px / sampleRes) * logoBox + jx;
          const ty = offsetY + (py / sampleRes) * logoBox + jy;

          // Dispersed ring: every colour spread around the whole orbit
          const orbitAngle = Math.random() * Math.PI * 2;
          const orbitRadius = maxR * (0.46 + Math.random() * 0.5);
          const sx = cx + Math.cos(orbitAngle) * orbitRadius;
          const sy = cy + Math.sin(orbitAngle) * orbitRadius;

          // Inherit previous particle positions on resize/theme-switch for seamless continuity
          const reuse = prevPts.length > 0 ? prevPts[k % prevPts.length] : null;
          const startX = prefersReduced ? tx : reuse ? reuse.x : sx;
          const startY = prefersReduced ? ty : reuse ? reuse.y : sy;

          // Clean, distinct optical beads with breathing gaps between neighbors (~7px pitch)
          const spread = sizeScale();
          const baseSize =
            (1.45 + (a / 255) * 0.65 + sat * 0.4 + Math.random() * 0.55) *
            sizeMul *
            (isDarkNow ? spread : 1 + (spread - 1) * 0.8); // narrower spread on white keeps the stroke crisp
          const dz = Math.random();

          pts.push({
            tx,
            ty,
            x: startX,
            y: startY,
            px: startX,
            py: startY,
            vx: reuse ? reuse.vx * 0.5 : 0,
            vy: reuse ? reuse.vy * 0.5 : 0,
            color: '',
            pal: [
              [0, 0, 0],
              [0, 0, 0],
            ],
            mix: reuse && morph.active ? reuse.mix : 0,
            mixQ: -1,
            heat: 0,
            bucket: 0,
            depth: dz < 0.1 ? -1 : dz > 0.94 ? 1 : 0,
            shape: Math.floor(Math.random() * 3),
            baseSize,
            arm,
            orbitAngle,
            orbitRadius,
            orbitSpeed: (0.42 + Math.random() * 0.55) * (arm === 1 ? -1 : 1),
            springK: 15 + Math.random() * 11,
            phase: Math.random() * Math.PI * 2,
            swirlSign: arm === 1 ? -1 : 1,
            isEdgeAccent: sat > 0.42,
            flash: 0,
            ox: 0,
            oy: 0,
            ovx: 0,
            ovy: 0,
            knockT: -1,
          });
          heats.push(t);
          k++;
        }
      }

      // Rank-based colouring: particles keep the emblem's colour order, but only DARK_KEEP of
      // those that would land in a map's dark end by hue alone stay there; the rest move up the
      // map, so red / orange / yellow take the freed share in their existing proportions.
      const n = pts.length;
      if (n > 0) {
        const sorted = heats.slice().sort((a, b) => a - b);
        const order = heats.map((_, i) => i).sort((a, b) => heats[a] - heats[b]);
        const warpFor = (m: number) => {
          const s = CMAP_STYLE[MAPS[m]][themeKey];
          const tDark = (s.darkBelow - s.range[0]) / (s.range[1] - s.range[0]);
          let cnt = 0;
          while (cnt < n && sorted[cnt] < tDark) cnt++;
          const share = cnt / n;
          const kept = share * DARK_KEEP;
          return (u: number) => {
            const w = u < kept ? (u / kept) * share : share + ((u - kept) / (1 - kept)) * (1 - share);
            return sorted[Math.min(n - 1, Math.max(0, Math.floor(w * n)))];
          };
        };
        const warps = MAPS.map((_, m) => warpFor(m));
        for (let r = 0; r < n; r++) {
          const p = pts[order[r]];
          const u = (r + 0.5) / n;
          p.pal = [rgbAt(0, warps[0](u)), rgbAt(1, warps[1](u))];
          p.heat = u;
          p.bucket = Math.min(BUCKETS - 1, Math.floor(u * BUCKETS));
          paintParticle(p);
        }
        const pal = (m: number) => Array.from({ length: BUCKETS }, (_, b) => rgbAt(m, warps[m]((b + 0.5) / BUCKETS)));
        bucketPal = [pal(0), pal(1)];
        spriteCache = new Map();
      }
      particlesRef.current = pts;
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = logoSrc;

    let hasInitialized = false;
    const setupSize = () => {
      const rect = canvas.getBoundingClientRect();
      const cw = Math.max(260, Math.floor(rect.width));
      const ch = Math.max(260, Math.floor(rect.height));
      // Scene size: the stage in scene px (smaller than in CSS px when the scene is scaled up)
      const S = Math.max(1, Math.min(DISPLAY_SCALE_MAX, Math.min(cw * 0.72, ch * 0.76) / EMBLEM_BOX));
      scaleRef.current = S;
      const w = cw / S;
      const h = ch / S;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
      if (auraRef.current) auraRef.current.style.transform = S > 1 ? `scale(${S.toFixed(3)})` : '';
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

    // ---- Burning medium: heat field behind the particles (see FIRE_*) -----------------------
    // The field is written one pixel per cell into its own small canvas element, which the browser
    // scales up (bilinear) and composites behind the particle canvas: no full-size raster work
    const fireLutDark = buildFireLut(FIRE_LUT_DARK);
    const fireLutLight = buildFireLut(FIRE_LUT_LIGHT);
    const fireCtx = fireCanvas.getContext('2d');
    const glowCtx = glowCanvas.getContext('2d');
    const fire = {
      W: 0,
      H: 0,
      S: 0, // display scale the canvases were laid out for
      heat: new Float32Array(0), // current field, 0..1
      tmp: new Float32Array(0), // scratch for the advection pass
      feed: new Float32Array(0), // heat added since the last step
      img: null as ImageData | null,
      acc: 0, // s of simulation owed
      t: 0, // simulation clock, s
      max: 0, // hottest cell after the last step (0 -> nothing to simulate or draw)
      blank: true, // the flame canvas currently shows nothing
      // Furnace glow on a coarser grid (GLOW_*), drawn into its own canvas
      GW: 0,
      GH: 0,
      glowImg: null as ImageData | null,
      glowFeed: new Float32Array(0), // radiation gathered since the last step (weight * s)
      glowA: new Float32Array(0), // blur scratch
      glowB: new Float32Array(0), // blur scratch
      glow: new Float32Array(0), // smoothed glow field
      glowNorm: 0, // smoothed maximum of the field (the brightest point maps to 1)
      rowWave: new Float32Array(0), // drifting light / dark patches of the glow, per row
      colWave: new Float32Array(0), // ... and per column
      // The swirl terms are sin(row phase + column phase): split with the angle-sum identity so a
      // step needs trig per row and per column only, not per cell
      colTrig: new Float32Array(0), // per column: cos/sin of the three column phases
      rowTrig: new Float32Array(0), // per row, rebuilt each step
      colRise: new Float32Array(0), // per column, rebuilt each step
    };
    const fireFit = (w: number, h: number) => {
      const W = Math.ceil(w / FIRE_CELL) + 1;
      const H = Math.ceil(h / FIRE_CELL) + 1;
      const S = scaleRef.current; // the canvases are laid out in CSS px
      if (W === fire.W && H === fire.H && S === fire.S) return;
      fire.W = W;
      fire.H = H;
      fire.S = S;
      fire.heat = new Float32Array(W * H);
      fire.tmp = new Float32Array(W * H);
      fire.feed = new Float32Array(W * H);
      fireCanvas.width = W;
      fireCanvas.height = H;
      // pixel centres on the cell points (cell i sits at x = i * FIRE_CELL)
      fireCanvas.style.width = `${W * FIRE_CELL * S}px`;
      fireCanvas.style.height = `${H * FIRE_CELL * S}px`;
      fireCanvas.style.left = `${(-FIRE_CELL / 2) * S}px`;
      fireCanvas.style.top = `${(-FIRE_CELL / 2) * S}px`;
      fire.img = fireCtx ? fireCtx.createImageData(W, H) : null;
      fire.max = 0;
      fire.blank = true;
      fire.colTrig = new Float32Array(W * 6);
      for (let x = 0; x < W; x++) {
        const o = x * 6;
        fire.colTrig[o] = Math.cos(x * 0.09);
        fire.colTrig[o + 1] = Math.sin(x * 0.09);
        fire.colTrig[o + 2] = Math.cos(x * 0.17);
        fire.colTrig[o + 3] = Math.sin(x * 0.17);
        fire.colTrig[o + 4] = Math.cos(x * 0.35);
        fire.colTrig[o + 5] = Math.sin(x * 0.35);
      }
      fire.rowTrig = new Float32Array(H * 6);
      fire.colRise = new Float32Array(W);
      fire.GW = Math.ceil(w / GLOW_CELL) + 1;
      fire.GH = Math.ceil(h / GLOW_CELL) + 1;
      const gn = fire.GW * fire.GH;
      glowCanvas.width = fire.GW;
      glowCanvas.height = fire.GH;
      glowCanvas.style.width = `${fire.GW * GLOW_CELL * S}px`;
      glowCanvas.style.height = `${fire.GH * GLOW_CELL * S}px`;
      glowCanvas.style.left = `${(-GLOW_CELL / 2) * S}px`;
      glowCanvas.style.top = `${(-GLOW_CELL / 2) * S}px`;
      fire.glowImg = glowCtx ? glowCtx.createImageData(fire.GW, fire.GH) : null;
      fire.rowWave = new Float32Array(fire.GH);
      fire.colWave = new Float32Array(fire.GW);
      fire.glowFeed = new Float32Array(gn);
      fire.glowA = new Float32Array(gn);
      fire.glowB = new Float32Array(gn);
      fire.glow = new Float32Array(gn);
      fire.glowNorm = 0;
    };
    // A particle radiates into the furnace glow (weight per second)
    const glowAdd = (x: number, y: number, weight: number, dt: number) => {
      const X = Math.round(x / GLOW_CELL);
      const Y = Math.round(y / GLOW_CELL);
      if (X < 0 || Y < 0 || X >= fire.GW || Y >= fire.GH) return;
      fire.glowFeed[Y * fire.GW + X] += weight * dt;
    };
    // Glow brightness 0..1 at a point (CSS px), bilinear
    const glowAt = (x: number, y: number) => {
      const { GW, GH, glow, glowNorm } = fire;
      if (!GW || glowNorm <= 0) return 0;
      const gx = x / GLOW_CELL;
      const gy = y / GLOW_CELL;
      const ix = Math.floor(gx);
      const iy = Math.floor(gy);
      if (ix < 0 || iy < 0 || ix + 1 >= GW || iy + 1 >= GH) return 0;
      const fx = gx - ix;
      const fy = gy - iy;
      const j = iy * GW + ix;
      const v =
        (glow[j] * (1 - fx) + glow[j + 1] * fx) * (1 - fy) + (glow[j + GW] * (1 - fx) + glow[j + GW + 1] * fx) * fy;
      return Math.min(1, v / glowNorm);
    };
    // One box-blur pass along rows (step 1) or columns (step GW), radius GLOW_BLUR, zero outside
    const glowBlurPass = (src: Float32Array, dst: Float32Array, horizontal: boolean) => {
      const { GW, GH } = fire;
      const R = GLOW_BLUR;
      const inv = 1 / (2 * R + 1);
      const lines = horizontal ? GH : GW;
      const len = horizontal ? GW : GH;
      const stride = horizontal ? 1 : GW;
      for (let l = 0; l < lines; l++) {
        const base = horizontal ? l * GW : l;
        let sum = 0;
        for (let k = 0; k <= R && k < len; k++) sum += src[base + k * stride];
        for (let k = 0; k < len; k++) {
          dst[base + k * stride] = sum * inv;
          const add = k + R + 1;
          const drop = k - R;
          if (add < len) sum += src[base + add * stride];
          if (drop >= 0) sum -= src[base + drop * stride];
        }
      }
    };
    const glowStep = (st: number) => {
      const { glowFeed, glowA, glowB, glow } = fire;
      if (!fire.GW) return;
      // radiation gathered over about one step (weight * s) -> per second
      const scale = 1 / st;
      for (let i = 0; i < glowFeed.length; i++) {
        glowA[i] = glowFeed[i] * scale;
        glowFeed[i] = 0;
      }
      for (let pass = 0; pass < 3; pass++) {
        glowBlurPass(glowA, glowB, true);
        glowBlurPass(glowB, glowA, false);
      }
      const k = 1 - Math.exp(-st / GLOW_TAU);
      let max = 0;
      for (let i = 0; i < glow.length; i++) {
        glow[i] += (glowA[i] - glow[i]) * k;
        if (glow[i] > max) max = glow[i];
      }
      fire.glowNorm += (max - fire.glowNorm) * (fire.glowNorm > 0 ? k : 1);
    };
    // Add heat around a point (CSS px) with a soft round kernel of radius r cells
    const fireAdd = (x: number, y: number, amount: number, r: number) => {
      const { W, H, feed } = fire;
      if (!W || amount <= 0) return;
      const gx = x / FIRE_CELL;
      const gy = y / FIRE_CELL;
      const R = Math.ceil(r);
      const x0 = Math.round(gx);
      const y0 = Math.round(gy);
      const inv = 1 / (r * r);
      for (let Y = y0 - R; Y <= y0 + R; Y++) {
        if (Y < 0 || Y >= H) continue;
        for (let X = x0 - R; X <= x0 + R; X++) {
          if (X < 0 || X >= W) continue;
          const d2 = ((X - gx) * (X - gx) + (Y - gy) * (Y - gy)) * inv;
          if (d2 >= 1) continue;
          const k = 1 - d2;
          feed[Y * W + X] += amount * k * k;
        }
      }
    };
    // One fixed step: take in the new heat, carry the field up through a swirling velocity field
    // (semi-Lagrangian, bilinear), cool it, spread it a little sideways
    const fireStep = (st: number) => {
      const { W, H, heat, tmp, feed } = fire;
      const t = (fire.t += st);
      if (fire.max === 0) {
        // nothing burning: skip the step unless heat has just been added
        let any = false;
        for (let i = 0; i < feed.length && !any; i++) any = feed[i] > 0;
        if (!any) return;
      }
      for (let i = 0; i < heat.length; i++) {
        if (feed[i] > 0) {
          heat[i] = Math.min(1, heat[i] + feed[i]);
          feed[i] = 0;
        }
      }
      const k = st / FIRE_CELL; // px/s -> cells per step
      const cool = Math.exp(-st / FIRE_TAU);
      const { colTrig: ct, rowTrig: rt, colRise } = fire;
      for (let y = 0; y < H; y++) {
        const o = y * 6;
        const a = y * 0.16 + t * 2.4;
        const b = y * 0.31 - t * 3.7;
        const e = y * 0.6 + t * 6.3;
        rt[o] = Math.sin(a);
        rt[o + 1] = Math.cos(a);
        rt[o + 2] = Math.sin(b);
        rt[o + 3] = Math.cos(b);
        rt[o + 4] = Math.sin(e);
        rt[o + 5] = Math.cos(e);
      }
      for (let x = 0; x < W; x++) colRise[x] = FIRE_RISE + 10 * Math.sin(x * 0.18 + t * 2.1);
      for (let y = 0; y < H; y++) {
        const ro = y * 6;
        for (let x = 0; x < W; x++) {
          const i = y * W + x;
          const h0 = heat[i];
          const co = x * 6;
          // broad sway + a fine, fast term that twists the tongues:
          // 16 sin(a + 0.09x) + 8 sin(b - 0.17x) + 10 sin(e + 0.35x)
          const vx =
            16 * (rt[ro] * ct[co] + rt[ro + 1] * ct[co + 1]) +
            8 * (rt[ro + 2] * ct[co + 2] - rt[ro + 3] * ct[co + 3]) +
            10 * (rt[ro + 4] * ct[co + 4] + rt[ro + 5] * ct[co + 5]);
          const vy = colRise[x] + 36 * h0;
          const sx = x - vx * k;
          const sy = y + vy * k; // heat moves up, so it comes from below
          const ix = Math.floor(sx);
          const iy = Math.floor(sy);
          const fx = sx - ix;
          const fy = sy - iy;
          let v = 0;
          if (ix >= 0 && iy >= 0 && ix + 1 < W && iy + 1 < H) {
            const j = iy * W + ix;
            v =
              (heat[j] * (1 - fx) + heat[j + 1] * fx) * (1 - fy) +
              (heat[j + W] * (1 - fx) + heat[j + W + 1] * fx) * fy;
          }
          tmp[i] = v * cool;
        }
      }
      let max = 0;
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const i = y * W + x;
          const l = x > 0 ? tmp[i - 1] : 0;
          const r = x + 1 < W ? tmp[i + 1] : 0;
          let v = tmp[i] * (1 - 2 * FIRE_SIDE) + FIRE_SIDE * (l + r);
          if (v < FIRE_FLOOR) v = 0;
          heat[i] = v;
          if (v > max) max = v;
        }
      }
      fire.max = max;
    };
    // Advance the simulation by dt (fixed steps) and write flames over furnace glow into the canvas
    // glowK scales the furnace glow (softer in the dispersed ring, where it covers a wide disc)
    const fireFrame = (dt: number, dark: boolean, glowK: number) => {
      const { W, heat, img } = fire;
      if (!W || !img || !fireCtx) return;
      fire.acc = Math.min(fire.acc + dt, 3 / FIRE_HZ);
      let stepped = false;
      while (fire.acc >= 1 / FIRE_HZ) {
        fire.acc -= 1 / FIRE_HZ;
        fireStep(1 / FIRE_HZ);
        glowStep(1 / FIRE_HZ);
        stepped = true;
      }
      if (!stepped) return;
      glowDraw(dark, glowK);
      // Flames: heat -> colour table (skip the upload while there is nothing and nothing was shown)
      if (fire.max === 0 && fire.blank) return;
      const lut = dark ? fireLutDark : fireLutLight;
      const fGain = dark ? FIRE_GAIN_DARK : FIRE_GAIN_LIGHT;
      const d = img.data;
      for (let i = 0; i < heat.length; i++) {
        const q = Math.min(255, (heat[i] * 255) | 0) * 4;
        const o = i * 4;
        d[o] = lut[q];
        d[o + 1] = lut[q + 1];
        d[o + 2] = lut[q + 2];
        d[o + 3] = lut[q + 3] * fGain;
      }
      fireCtx.putImageData(img, 0, 0);
      fire.blank = fire.max === 0;
    };
    // Furnace glow -> its own coarse canvas (one pixel per glow cell, scaled up by the browser)
    const glowDraw = (dark: boolean, glowK: number) => {
      const { GW, GH, glowImg, rowWave, colWave } = fire;
      if (!GW || !glowImg || !glowCtx) return;
      const gAlpha = (dark ? GLOW_ALPHA_DARK : GLOW_ALPHA_LIGHT) * glowK * 255;
      const t = fire.t;
      // slow breathing of the whole furnace plus drifting brighter / darker patches
      const breathe = 0.9 + 0.06 * Math.sin(t * 1.3) + 0.04 * Math.sin(t * 2.9 + 1.7);
      for (let y = 0; y < GH; y++) rowWave[y] = Math.sin(y * 0.21 - t * 1.1);
      for (let x = 0; x < GW; x++) colWave[x] = Math.sin(x * 0.18 + t * 0.8);
      const d = glowImg.data;
      for (let y = 0; y < GH; y++) {
        for (let x = 0; x < GW; x++) {
          let g = (glowAt(x * GLOW_CELL, y * GLOW_CELL) * GLOW_LIFT - GLOW_FLOOR) / (1 - GLOW_FLOOR);
          g = Math.max(0, Math.min(1, g)) * breathe * (0.88 + 0.12 * rowWave[y] * colWave[x]);
          const o = (y * GW + x) * 4;
          // deep ember red where faint -> furnace orange where strong
          // (white: light peach where faint -> warm orange where strong)
          d[o] = dark ? 150 + 105 * g : 255;
          d[o + 1] = dark ? 30 + 80 * g : 196 - 56 * g;
          d[o + 2] = dark ? 4 + 26 * g : 130 - 80 * g;
          d[o + 3] = gAlpha * g;
        }
      }
      glowCtx.putImageData(glowImg, 0, 0);
    };

    // ---- Rising sparks (SPARK_*) -------------------------------------------------------------
    // Born where the furnace glow is strong, they drift up with a little sideways sway, speed up
    // slightly (buoyancy), cool from yellow-white to orange-red and go out
    const sparks: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      age: number;
      life: number;
      size: number;
      phase: number;
      wob: number;
    }[] = [];
    let sparkDebt = 0;
    // Core and halo in one sprite (one draw per spark); hot while young, then cooled
    const sparkHot = radialSprite([
      [0, 'rgba(255,248,222,1)'],
      [0.17, 'rgba(255,216,140,0.95)'],
      [0.42, 'rgba(255,150,60,0.3)'],
      [1, 'rgba(255,100,30,0)'],
    ]);
    const sparkCool = radialSprite([
      [0, 'rgba(255,196,120,1)'],
      [0.17, 'rgba(255,126,48,0.9)'],
      [0.42, 'rgba(225,64,20,0.26)'],
      [1, 'rgba(180,40,10,0)'],
    ]);
    const spawnSparks = (dt: number, cx: number, cy: number, R: number, dark: boolean) => {
      sparkDebt += SPARK_RATE * dt;
      while (sparkDebt >= 1) {
        sparkDebt -= 1;
        if (sparks.length >= SPARK_MAX) continue;
        for (let tries = 0; tries < 12; tries++) {
          const a = Math.random() * Math.PI * 2;
          const r = Math.sqrt(Math.random()) * R;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          const g = Math.max(0, Math.min(1, (glowAt(x, y) * GLOW_LIFT - GLOW_FLOOR) / (1 - GLOW_FLOOR)));
          if (Math.random() < g) {
            sparks.push({
              x,
              y,
              vx: (Math.random() - 0.5) * 8,
              vy: -(18 + Math.random() * 30),
              age: 0,
              life: 1.3 + Math.random() * 1.3,
              size: (0.9 + Math.random() * 0.9) * (dark ? 1 : 1.5),
              phase: Math.random() * Math.PI * 2,
              wob: 6 + Math.random() * 10,
            });
            break;
          }
        }
      }
    };
    const drawSparks = (c: CanvasRenderingContext2D, dt: number, dark: boolean) => {
      if (!sparks.length) return;
      c.save();
      c.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.age += dt;
        if (s.age >= s.life) {
          sparks.splice(i, 1);
          continue;
        }
        s.vy -= 14 * dt;
        s.x += (s.vx + Math.sin(s.age * 2.6 + s.phase) * s.wob) * dt;
        s.y += s.vy * dt;
        const t = s.age / s.life;
        const a = Math.min(1, t / 0.12) * Math.pow(1 - t, 1.4) * (0.7 + 0.3 * Math.sin(s.age * 17 + s.phase));
        if (dark) {
          const hr = s.size * 6 * (1 - 0.3 * t);
          c.globalAlpha = a;
          c.drawImage(t < 0.45 ? sparkHot : sparkCool, s.x - hr, s.y - hr, hr * 2, hr * 2);
        } else {
          c.fillStyle = `rgb(${(255 - 40 * t) | 0},${(140 - 80 * t) | 0},${(40 - 20 * t) | 0})`;
          c.globalAlpha = a * 0.95;
          c.beginPath();
          c.arc(s.x, s.y, s.size * (1 - 0.3 * t), 0, Math.PI * 2);
          c.fill();
        }
      }
      c.restore();
    };

    // ---- Light beam through the combustion medium -------------------------------------------
    let beam: Beam | null = null;
    const rays: Ray[] = [];
    const blooms: { x: number; y: number; age: number; life: number; r: number }[] = [];
    // Thin pressure ring that expands from an interaction over the neighbourhood it knocks out
    const shocks: { x: number; y: number; age: number; life: number; r: number; a: number }[] = [];

    const knock = (p: Particle, vx: number, vy: number) => {
      p.ovx += vx;
      p.ovy += vy;
      p.knockT = 0;
    };
    let beamFired = false;
    let lastPhase: CyclePhase = cycleRef.current.phase;
    let disperseBeamAt = 2.4 + Math.random() * 1.8;
    // ?beam=1 fires a beam right after load (handy for checking the effect)
    const beamOnLoad = (() => {
      try {
        return new URLSearchParams(window.location.search).get('beam') === '1';
      } catch {
        return false;
      }
    })();

    // The beam can come from any direction (360°), never twice in a row from roughly the same side
    let lastBeamAng = Number.NaN;
    // ?beamang=<deg> fixes the entry direction (for side-by-side checks)
    const fixedBeamAng = (() => {
      try {
        const v = new URLSearchParams(window.location.search).get('beamang');
        return v !== null && Number.isFinite(Number(v)) ? (Number(v) * Math.PI) / 180 : null;
      } catch {
        return null;
      }
    })();
    const fireBeam = (w: number, h: number) => {
      let ang = fixedBeamAng ?? Math.random() * Math.PI * 2;
      if (fixedBeamAng === null && !Number.isNaN(lastBeamAng)) {
        for (let k = 0; k < 8; k++) {
          const d = Math.abs(((ang - lastBeamAng + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
          if (d > 1.1) break;
          ang = Math.random() * Math.PI * 2;
        }
      }
      lastBeamAng = ang;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      // Aim close to the centre (small sideways offset), then walk back to just outside the canvas
      const off = (Math.random() - 0.5) * 0.24 * Math.min(w, h);
      const ax = w / 2 - dy * off;
      const ay = h / 2 + dx * off;
      const M = 12;
      const sx = dx > 1e-6 ? (ax + M) / dx : dx < -1e-6 ? (ax - w - M) / dx : Number.POSITIVE_INFINITY;
      const sy = dy > 1e-6 ? (ay + M) / dy : dy < -1e-6 ? (ay - h - M) / dy : Number.POSITIVE_INFINITY;
      const back = Math.min(sx, sy);
      const x0 = ax - dx * back;
      const y0 = ay - dy * back;
      beam = {
        verts: [{ x: x0, y: y0, i: 1, s: 0 }],
        hx: x0,
        hy: y0,
        dx,
        dy,
        intensity: 1,
        hits: 0,
        free: 0,
        struck: new Set<number>(),
        waked: new Set<number>(),
        done: false,
        s: 0,
        t: 0,
        flare: 0,
        cx: w / 2,
        cy: h / 2,
      };
    };

    const spawnRays = (x: number, y: number, baseAng: number, n: number, spread: number, strength: number) => {
      for (let i = 0; i < n; i++) {
        const ang = baseAng + (Math.random() - 0.5) * spread;
        rays.push({
          x,
          y,
          dx: Math.cos(ang),
          dy: Math.sin(ang),
          len: (28 + Math.random() * 50) * BEAM_GAIN,
          age: 0,
          life: 0.28 + Math.random() * 0.18,
          a: Math.min(1, strength * BEAM_GAIN * (0.6 + Math.random() * 0.4)),
        });
      }
      blooms.push({ x, y, age: 0, life: 0.38, r: (16 + strength * 16) * BEAM_GAIN });
    };

    // One interaction with particle i: scattering, reflection or refraction
    const interact = (b: Beam, i: number) => {
      const p = particlesRef.current[i];
      b.struck.add(i);
      b.hits++;
      p.flash = 1;
      // The strike heats the medium: the flames flare up around it for a moment
      fireAdd(b.hx, b.hy, FIRE_HIT_HEAT * b.intensity, 2.8);

      // Knock-on: the struck particle flies on roughly along the beam, its neighbours are pushed out
      const kick = (0.55 + 0.45 * b.intensity) * BEAM_GAIN;
      const ka = Math.atan2(b.dy, b.dx) + (Math.random() - 0.5) * 0.9;
      const kv = KNOCK_V_HIT * kick * (0.85 + Math.random() * 0.3);
      knock(p, Math.cos(ka) * kv, Math.sin(ka) * kv);
      const pts = particlesRef.current;
      for (let j = 0; j < pts.length; j++) {
        if (j === i) continue;
        const q = pts[j];
        const ex = q.x + q.ox - b.hx;
        const ey = q.y + q.oy - b.hy;
        const ed = Math.hypot(ex, ey);
        if (ed >= KNOCK_R || ed < 1e-3) continue;
        const f = Math.pow(1 - ed / KNOCK_R, 1.5);
        const v = KNOCK_V_NEAR * f * kick * (0.8 + Math.random() * 0.4);
        knock(q, ((ex / ed) * 0.85 + b.dx * 0.35) * v, ((ey / ed) * 0.85 + b.dy * 0.35) * v);
        q.flash = Math.max(q.flash, 0.5 * f);
      }
      shocks.push({ x: b.hx, y: b.hy, age: 0, life: 0.5, r: KNOCK_R * 1.25, a: b.intensity });

      // Where the particle sits relative to the beam. The head stops at the foot of the
      // perpendicular from the particle centre, so (centre - head) is across the beam: its side
      // (cross) says which way is "towards the particle", its length how central the hit is.
      const wx = p.x + p.ox - b.hx;
      const wy = p.y + p.oy - b.hy;
      const cross = b.dx * wy - b.dy * wx; // > 0: turning by +angle swings the beam towards it
      const towards = cross > 1e-3 ? 1 : cross < -1e-3 ? -1 : Math.random() < 0.5 ? -1 : 1;
      const offset = Math.min(1, Math.hypot(wx, wy) / (p.baseSize + 1.4)); // 0 head-on, 1 grazing
      const inAng = Math.atan2(b.dy, b.dx);
      // Bearing of the emblem centre; while it is still ahead (within 90 deg), a turn away from
      // it is damped (BEAM_AWAY_K)
      const toC = Math.atan2(b.cy - b.hy, b.cx - b.hx);
      const angDiff = (a: number, c: number) => Math.abs(((a - c + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      const centreAhead = angDiff(inAng, toC) < Math.PI / 2;
      const turnTo = (na: number) => {
        if (centreAhead && angDiff(na, toC) > angDiff(inAng, toC)) na = inAng + (na - inAng) * BEAM_AWAY_K;
        b.dx = Math.cos(na);
        b.dy = Math.sin(na);
      };
      const r = Math.random();
      if (r < BEAM_P_SCATTER) {
        // Scattering: light thrown off all round (mostly forward), a little backwards; the beam
        // itself is nudged slightly
        spawnRays(b.hx, b.hy, inAng, 11, Math.PI * 1.5, b.intensity);
        spawnRays(b.hx, b.hy, inAng + Math.PI, 3, Math.PI * 0.9, b.intensity * 0.6);
        turnTo(inAng + (Math.random() < 0.5 ? -1 : 1) * (0.04 + Math.random() * 0.06));
        b.intensity *= 0.86;
      } else if (r < BEAM_P_SCATTER + BEAM_P_REFLECT) {
        // Reflection: the beam glances off, turning away from the particle; a head-on hit turns
        // it more, a grazing one less (limited, so it never bounces straight back)
        const turn = (BEAM_REFLECT_MIN + (BEAM_REFLECT_MAX - BEAM_REFLECT_MIN) * (1 - offset)) * (0.85 + Math.random() * 0.3);
        turnTo(inAng - towards * turn);
        spawnRays(b.hx, b.hy, Math.atan2(b.dy, b.dx), 3, 0.9, b.intensity * 0.7);
        b.intensity *= 0.8;
      } else {
        // Refraction: the beam bends towards the particle, like light through a ball lens
        const bend = (BEAM_REFRACT_MIN + Math.random() * (BEAM_REFRACT_MAX - BEAM_REFRACT_MIN)) * BEAM_GAIN * BEAM_BEND;
        turnTo(inAng + towards * bend);
        spawnRays(b.hx, b.hy, Math.atan2(b.dy, b.dx), 2, 0.5, b.intensity * 0.5);
        b.intensity *= 0.9;
      }
      b.verts.push({ x: b.hx, y: b.hy, i: b.intensity, s: b.s });
      b.flare = 1;
      b.free = b.hits >= BEAM_MAX_HITS || b.intensity < 0.3 ? Number.POSITIVE_INFINITY : BEAM_FREE_PATH;
    };

    // The medium parts as the beam passes: particles close to the segment just travelled are pushed
    // sideways (away from the path, a little along it)
    const wake = (b: Beam, x0: number, y0: number, len: number) => {
      if (len <= 0) return;
      const pts = particlesRef.current;
      const v0 = WAKE_V * (0.5 + 0.5 * b.intensity) * BEAM_GAIN;
      for (let i = 0; i < pts.length; i++) {
        if (b.struck.has(i) || b.waked.has(i)) continue;
        const p = pts[i];
        const ex = p.x + p.ox - x0;
        const ey = p.y + p.oy - y0;
        const along = ex * b.dx + ey * b.dy;
        if (along < 0 || along > len) continue;
        const side = ex * -b.dy + ey * b.dx;
        const ad = Math.abs(side);
        if (ad >= WAKE_R) continue;
        const f = 1 - ad / WAKE_R;
        const s = side >= 0 ? 1 : -1;
        const v = v0 * f * (0.8 + Math.random() * 0.4);
        knock(p, (-b.dy * s + b.dx * 0.3) * v, (b.dx * s + b.dy * 0.3) * v);
        p.flash = Math.max(p.flash, 0.3 * f);
        b.waked.add(i);
      }
    };

    // Advance the beam head, interacting with the first particle in its way
    const stepBeam = (b: Beam, dt: number, w: number, h: number) => {
      const pts = particlesRef.current;
      let remain = BEAM_SPEED * dt;
      let guard = 0;
      while (remain > 0 && guard++ < 8 && !b.done) {
        const seg = Math.min(remain, 16);
        let hit = -1;
        let hitT = 2;
        if (b.free <= 0) {
          for (let i = 0; i < pts.length; i++) {
            if (b.struck.has(i)) continue;
            const p = pts[i];
            const ex = p.x + p.ox - b.hx;
            const ey = p.y + p.oy - b.hy;
            const along = ex * b.dx + ey * b.dy;
            if (along < 0 || along > seg) continue;
            if (Math.abs(ex * b.dy - ey * b.dx) < p.baseSize + 1.4 && along / seg < hitT) {
              hitT = along / seg;
              hit = i;
            }
          }
        }
        const x0 = b.hx;
        const y0 = b.hy;
        if (hit >= 0) {
          const adv = hitT * seg;
          b.hx += b.dx * adv;
          b.hy += b.dy * adv;
          remain -= adv;
          b.s += adv;
          wake(b, x0, y0, adv);
          interact(b, hit);
        } else {
          b.hx += b.dx * seg;
          b.hy += b.dy * seg;
          remain -= seg;
          b.s += seg;
          b.free -= seg;
          wake(b, x0, y0, seg);
        }
        if (b.hx < -24 || b.hx > w + 24 || b.hy < -24 || b.hy > h + 24) {
          b.verts.push({ x: b.hx, y: b.hy, i: b.intensity, s: b.s });
          b.done = true;
        }
      }
      b.t = b.s / BEAM_SPEED;
    };

    // The beam as a travelling pulse: each layer of the path is lit by the head and then dies away
    // with the time since the head passed (see BEAM_LAYERS_*). Each straight piece is one stroke with
    // a linear gradient that follows that decay, so there are no steps along the trail.
    const drawBeam = (c: CanvasRenderingContext2D, b: Beam, dark: boolean) => {
      const pts: BeamVertex[] = b.done ? b.verts : [...b.verts, { x: b.hx, y: b.hy, i: b.intensity, s: b.s }];
      c.save();
      c.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      c.lineCap = 'round';
      c.lineJoin = 'round';
      for (const layer of dark ? BEAM_LAYERS_DARK : BEAM_LAYERS_LIGHT) {
        const [lw, la, rgb, hold, tau] = layer;
        const sMin = Math.max(0, (b.t - beamCut(layer)) * BEAM_SPEED);
        c.lineWidth = lw;
        for (let k = 1; k < pts.length; k++) {
          const v0 = pts[k - 1];
          const v1 = pts[k];
          if (v1.s <= sMin) continue;
          const span = v1.s - v0.s;
          if (span < 0.5) continue;
          const f0 = Math.max(0, (sMin - v0.s) / span);
          const x0 = v0.x + (v1.x - v0.x) * f0;
          const y0 = v0.y + (v1.y - v0.y) * f0;
          const age0 = b.t - (v0.s + span * f0) / BEAM_SPEED; // older end
          const age1 = b.t - v1.s / BEAM_SPEED;
          // On white, lower alpha does not read as dimmer light but as a washed-out pastel line, so
          // the energy lost at each interaction is shown more gently there
          const amp = la * (dark ? v0.i : Math.pow(v0.i, 0.4));
          // Stops: evenly spaced over the piece (denser where it is decaying) plus the end of the hold
          const decaying = Math.max(0, age0 - Math.max(age1, hold));
          const n = Math.max(2, Math.min(10, Math.ceil((decaying / tau) * 1.5) + 2));
          const us: number[] = [];
          for (let j = 0; j < n; j++) us.push(j / (n - 1));
          if (age0 > hold && age1 < hold) us.push((age0 - hold) / (age0 - age1));
          us.sort((p, q) => p - q);
          const g = c.createLinearGradient(x0, y0, v1.x, v1.y);
          for (const u of us) {
            const age = Math.max(0, age0 + (age1 - age0) * u);
            g.addColorStop(u, `rgba(${rgb},${(amp * beamFall(layer, age)).toFixed(4)})`);
          }
          c.strokeStyle = g;
          c.beginPath();
          c.moveTo(x0, y0);
          c.lineTo(v1.x, v1.y);
          c.stroke();
        }
      }
      // Head: a short spindle of light stretched along the direction of travel; it flares up at
      // every interaction
      if (!b.done) {
        const fl = b.flare * b.flare;
        const rh = (dark ? 21 : 24) * (1 + 0.45 * fl);
        c.translate(b.hx, b.hy);
        c.rotate(Math.atan2(b.dy, b.dx));
        c.scale(1, 0.5 + 0.15 * fl);
        const g = c.createRadialGradient(-3, 0, 0, -3, 0, rh);
        if (dark) {
          g.addColorStop(0, 'rgba(255,255,255,0.95)');
          g.addColorStop(0.3, 'rgba(255,176,74,0.75)');
          g.addColorStop(1, 'rgba(255,77,28,0)');
        } else {
          // same filament order as the trail: warm yellow centre in a dense gold body
          g.addColorStop(0, 'rgba(255,242,174,1)');
          g.addColorStop(0.14, 'rgba(255,198,45,1)');
          g.addColorStop(0.42, 'rgba(255,151,0,0.62)');
          g.addColorStop(1, 'rgba(255,164,12,0)');
        }
        c.globalAlpha = Math.min(1, b.intensity * (1 + 0.3 * fl));
        c.fillStyle = g;
        c.beginPath();
        c.arc(-3, 0, rh, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    };

    const drawRays = (c: CanvasRenderingContext2D, dt: number, dark: boolean) => {
      if (!rays.length && !blooms.length && !shocks.length) return;
      c.save();
      c.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      // Pressure rings
      c.strokeStyle = dark ? '#ffd2a0' : '#ff6a2a';
      for (let i = shocks.length - 1; i >= 0; i--) {
        const s = shocks[i];
        s.age += dt;
        if (s.age >= s.life) {
          shocks.splice(i, 1);
          continue;
        }
        const t = s.age / s.life;
        const rr = s.r * (1 - Math.pow(1 - t, 3));
        c.globalAlpha = (1 - t) * (1 - t) * (dark ? 0.42 : 0.34) * Math.min(1, s.a * BEAM_GAIN);
        c.lineWidth = 0.6 + 1.2 * (1 - t);
        c.beginPath();
        c.arc(s.x, s.y, Math.max(1, rr), 0, Math.PI * 2);
        c.stroke();
      }
      // Hit blooms
      for (let i = blooms.length - 1; i >= 0; i--) {
        const f = blooms[i];
        f.age += dt;
        if (f.age >= f.life) {
          blooms.splice(i, 1);
          continue;
        }
        const t = f.age / f.life;
        const r = f.r * (0.6 + 0.4 * t);
        const g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        g.addColorStop(0, dark ? 'rgba(255,246,220,0.95)' : 'rgba(255,240,174,0.95)');
        g.addColorStop(0.4, dark ? 'rgba(255,150,60,0.55)' : 'rgba(255,151,0,0.45)');
        g.addColorStop(1, dark ? 'rgba(255,77,28,0)' : 'rgba(255,164,12,0)');
        c.globalAlpha = (1 - t) * (1 - t);
        c.fillStyle = g;
        c.beginPath();
        c.arc(f.x, f.y, r, 0, Math.PI * 2);
        c.fill();
      }
      // Scattered rays
      c.lineCap = 'round';
      c.strokeStyle = dark ? '#ffcf86' : '#f99b08';
      for (let i = rays.length - 1; i >= 0; i--) {
        const r = rays[i];
        r.age += dt;
        if (r.age >= r.life) {
          rays.splice(i, 1);
          continue;
        }
        // A streak that shoots out of the interaction point and is gone: the front races out
        // (ease-out), the back follows and catches up at the end of its life
        const t = r.age / r.life;
        const front = r.len * (1 - Math.pow(1 - t, 3));
        const tail = r.len * Math.pow(t, 1.6) * 0.95;
        c.globalAlpha = Math.pow(1 - t, 1.2) * r.a;
        c.lineWidth = (dark ? 1.8 : 2.3) * (1 - 0.35 * t);
        c.beginPath();
        c.moveTo(r.x + r.dx * tail, r.y + r.dy * tail);
        c.lineTo(r.x + r.dx * front, r.y + r.dy * front);
        c.stroke();
      }
      c.restore();
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0] ? entries[0].isIntersecting : true;
        onScreen = visible;
        if (visible && alive && !rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(frame);
        }
      },
      { threshold: 0.01 },
    );
    io.observe(stage);

    const frame = (now: number) => {
      if (!alive) return;
      if (!onScreen) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(frame);
      if (!ctx) return;

      const dt = Math.min((now - lastTime) / 1000, 0.045);
      lastTime = now;
      const tSec = now * 0.001;

      const w = (canvas.clientWidth || 560) / scaleRef.current; // scene px
      const h = (canvas.clientHeight || 520) / scaleRef.current;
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

        // Occasional light beam: once in the assembled emblem, once in the dispersed ring
        if (cyc.phase !== lastPhase) {
          lastPhase = cyc.phase;
          beamFired = false;
          if (cyc.phase === 'dispersing') {
            disperseBeamAt = 2.4 + Math.random() * 1.8;
            morph.doneThisRing = false;
          }
        }

        // Once the ring has formed, a heat front sweeps round it into the other colour map
        if (
          !mapState.locked &&
          !morph.active &&
          !morph.doneThisRing &&
          cyc.phase === 'dispersing' &&
          cyc.timer >= MORPH_START_SEC &&
          pts.length > 0
        ) {
          morph.active = true;
          morph.doneThisRing = true;
          morph.front = 0;
          morph.start = Math.random() * Math.PI * 2;
          morph.decorQ = 0;
        }
        if (!beamFired && !userControlling && pts.length > 0) {
          const due =
            (cyc.phase === 'assembled' && cyc.timer >= BEAM_IN_EMBLEM_AT) ||
            (cyc.phase === 'dispersing' && cyc.timer >= disperseBeamAt) ||
            (beamOnLoad && cyc.phase === 'assembled' && cyc.timer >= 0.2);
          if (due && !beam) {
            fireBeam(w, h);
            beamFired = true;
          }
        }
      }

      const isDispersedTarget = !prefersReduced && (userControlling || cyc.phase === 'dispersing');
      const targetBlend = isDispersedTarget ? 1 : 0;
      cyc.disperseBlend += (targetBlend - cyc.disperseBlend) * Math.min(1, dt * 3.8);
      const blend = cyc.disperseBlend;

      // Sync soft background aura intensity without React re-renders
      if (auraRef.current) {
        const baseAura = isDark ? 0.28 : 0.16;
        const auraOp = baseAura * (1 - blend * 0.45);
        auraRef.current.style.opacity = auraOp.toFixed(3);
      }

      // 1. Delicate flowing orbital arcs (visible softly only while dispersed/transitioning)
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

      // 1b. Burning medium behind the particles: lit while the emblem is assembled; when the
      // particles disperse they stop feeding it and the flames cool away
      const fireOff = Math.max(0, Math.min(1, (blend - 0.12) / 0.56));
      const fireVis = prefersReduced ? 0 : 1 - fireOff * fireOff * (3 - 2 * fireOff);
      if (!prefersReduced) {
        fireFit(w, h);
        fireFrame(dt, isDark, 1 - 0.25 * blend);
      }

      // 2. Living particle physics & rendering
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

      // Advance the heat front; aura, motes and arcs follow its overall progress
      let morphSettled = true;
      if (morph.active) {
        morph.front += dt * MORPH_FRONT_SPEED;
        const dq = Math.round(Math.min(1, morph.front / MORPH_SPAN) * 20);
        if (dq !== morph.decorQ) {
          morph.decorQ = dq;
          paintDecor(dq / 20);
        }
      }

      ctx.save();
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.px = p.x;
        p.py = p.y;

        // Recolour behind the heat front (soft edge, rate-limited so nothing pops)
        if (morph.active && p.mix < 1) {
          let target = 1;
          if (morph.front < MORPH_SPAN) {
            const ang = (Math.atan2(p.y - cy, p.x - cx) - morph.start + Math.PI * 4) % (Math.PI * 2);
            target = Math.max(0, Math.min(1, (morph.front - ang) / MORPH_SOFT));
          }
          if (target > p.mix) {
            const before = p.mix;
            p.mix = Math.min(target, p.mix + dt * MORPH_RATE);
            if (before < 0.5 && p.mix >= 0.5) p.flash = Math.max(p.flash, 0.2);
            paintParticle(p);
          }
          if (p.mix < 1) morphSettled = false;
        }

        if (!prefersReduced) {
          if (isDispersedTarget) {
            // Smooth orbital vortex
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
            // Magnetic helical re-aggregation into exact emblem sculpture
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

        // Beam knock-on: fly out (drag, spring eased in, slight curl), then spring back home
        const lox = p.ox;
        const loy = p.oy;
        if (p.knockT >= 0) {
          p.knockT += dt;
          const e = Math.max(0, Math.min(1, (p.knockT - 0.1) / 0.35));
          const ramp = e * e * (3 - 2 * e);
          const curl = p.swirlSign * 2.2 * (1 - ramp);
          const ax = -KNOCK_K * ramp * p.ox - KNOCK_DRAG * p.ovx - curl * p.ovy;
          const ay = -KNOCK_K * ramp * p.oy - KNOCK_DRAG * p.ovy + curl * p.ovx;
          p.ovx += ax * dt;
          p.ovy += ay * dt;
          p.ox += p.ovx * dt;
          p.oy += p.ovy * dt;
          const ol = Math.hypot(p.ox, p.oy);
          if (ol > KNOCK_MAX) {
            // Soft stop at the cap: keep the position on the cap, drop the outward speed
            const ux = p.ox / ol;
            const uy = p.oy / ol;
            p.ox = ux * KNOCK_MAX;
            p.oy = uy * KNOCK_MAX;
            const vr = p.ovx * ux + p.ovy * uy;
            if (vr > 0) {
              p.ovx -= vr * ux;
              p.ovy -= vr * uy;
            }
          }
          if (p.knockT > 0.6 && ol < 0.2 && Math.hypot(p.ovx, p.ovy) < 3) {
            p.ox = 0;
            p.oy = 0;
            p.ovx = 0;
            p.ovy = 0;
            p.knockT = -1;
          }
        }

        // Airy living micro-drift when settled so particles hover loosely like suspended photons
        const driftAmp = !prefersReduced && blend < 0.4 ? 2.15 * (1 - blend) : 0;
        const drawX = p.x + p.ox + (driftAmp ? Math.cos(tSec * 1.45 + p.phase) * driftAmp : 0);
        const drawY = p.y + p.oy + (driftAmp ? Math.sin(tSec * 1.2 + p.phase * 1.37) * driftAmp : 0);

        // Every particle radiates into the furnace glow (hotter ones more), in every phase
        if (!prefersReduced) glowAdd(drawX, drawY, 0.25 + 0.75 * p.heat, dt);
        // A fixed subset of particles feeds the burning medium, hotter ones more, each restlessly
        if (fireVis > 0.01 && i % FIRE_FEED_EVERY === 0) {
          const burn =
            0.6 + 0.3 * Math.sin(tSec * 4.3 + p.phase) + 0.1 * Math.sin(tSec * 9.1 + p.phase * 2.7);
          fireAdd(drawX, drawY, (0.1 + 0.26 * p.heat * p.heat) * burn * fireVis * dt * FIRE_HZ, 1.6);
        }

        // Traveling optical glint subtle size pulse across the formed emblem
        const proj = ((p.tx - cx) * waveDirX + (p.ty - cy) * waveDirY) / (minDim * 0.4);
        const glint = p.isEdgeAccent ? Math.max(0, Math.sin(proj * 2.2 - tSec * 1.8)) * 0.22 : 0;

        const flash = p.flash;
        if (flash > 0) p.flash = Math.max(0, flash - dt * 2.4);
        const prompt = flash * flash * flash; // short bright flash
        const after = flash; // slower warm afterglow

        // Depth: a few particles sit slightly behind / in front of the focal plane; the effect is
        // weak in the emblem (keeps the N legible) and grows in the ring
        const depthK = p.depth === 0 ? 0 : (isDark ? 1 : 0.65) * (0.35 + 0.65 * blend);
        const sizeK = p.depth < 0 ? 1 - 0.18 * depthK : p.depth > 0 ? 1 + 0.2 * depthK : 1;
        const alphaK = p.depth < 0 ? 1 - 0.32 * depthK : p.depth > 0 ? 1 - 0.22 * depthK : 1;

        // Temperature-tied flicker: soot is steady, embers are restless (no obvious period)
        const act = p.heat * p.heat;
        const fl = prefersReduced
          ? 0
          : 0.55 * Math.sin(tSec * 2.1 + p.phase) +
            0.3 * Math.sin(tSec * 4.7 + p.phase * 2.3) +
            0.15 * Math.sin(tSec * 8.3 + p.phase * 3.7);

        const radius =
          p.baseSize *
          (1 - blend * 0.14 + glint * (1 - blend)) *
          sizeK *
          (1 + fl * act * 0.035) *
          (1 + (0.7 * prompt + 0.3 * after) * BEAM_GAIN);
        const speed = Math.hypot(p.x + p.ox - p.px - lox, p.y + p.oy - p.py - loy);

        // Luminous kinetic streak when particles burst or swirl quickly
        if (speed > 1.75) {
          ctx.globalAlpha = Math.min(0.65, 0.2 + speed * 0.045);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = radius * 1.15;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.px + lox, p.py + loy);
          ctx.lineTo(drawX, drawY);
          ctx.stroke();
        }

        // Core particle (sprite; during a ring morph the next map's sprite is laid over it)
        const dispK = Math.max(0, Math.min(1, (blend - 0.1) / 0.3));
        const baseA = 0.93 - 0.13 * dispK + 0.12 * dispK * Math.sin(tSec * 2.6 + p.phase);
        const alpha = Math.min(1, (baseA + fl * (isDark ? 0.14 : 0.075) * act) * alphaK + flash * 0.3);
        const half = (radius * SPRITE_PX) / (2 * SPRITE_R);
        const from = mapState.cur;
        const layers = p.mix > 0.01 ? 2 : 1;
        for (let L = 0; L < layers; L++) {
          const map = L === 0 ? from : 1 - from;
          const la = L === 0 ? alpha : alpha * p.mix;
          if (depthK < 0.98) {
            ctx.globalAlpha = la * (1 - depthK);
            ctx.drawImage(getSprite(map, p.bucket, p.shape, false), drawX - half, drawY - half, half * 2, half * 2);
          }
          if (depthK > 0.02) {
            ctx.globalAlpha = la * depthK;
            ctx.drawImage(getSprite(map, p.bucket, 0, true), drawX - half, drawY - half, half * 2, half * 2);
          }
        }

        // Struck by the beam: lit up afterwards in a separate pass
        if (flash > 0.02) hitList.push({ x: drawX, y: drawY, r: radius, prompt, after });
      }
      ctx.restore();

      if (hitList.length) {
        ctx.save();
        ctx.globalCompositeOperation = isDark ? 'lighter' : 'source-over';
        for (const hgt of hitList) {
          const gr = hgt.r * 1.6;
          ctx.globalAlpha = Math.min(1, hgt.after * (isDark ? 0.5 : 0.24) * BEAM_GAIN);
          ctx.drawImage(hitGlow, hgt.x - gr, hgt.y - gr, gr * 2, gr * 2);
          const cr = hgt.r * 0.75;
          ctx.globalAlpha = Math.min(1, hgt.prompt * (isDark ? 0.95 : 0.8) * BEAM_GAIN);
          ctx.drawImage(hitCore, hgt.x - cr, hgt.y - cr, cr * 2, cr * 2);
        }
        ctx.restore();
        hitList.length = 0;
      }

      // Front has gone all the way round and every particle has turned: the next map is current
      if (morph.active && morph.front >= MORPH_SPAN && morphSettled) {
        morph.active = false;
        mapState.cur = 1 - mapState.cur;
        for (const p of pts) {
          p.mix = 0;
          p.mixQ = -1;
          paintParticle(p);
        }
        morph.decorQ = 0;
        paintDecor(0);
      }

      // 2b. Sparks rising out of the hot zone (assembled and dispersed alike)
      if (!prefersReduced) {
        spawnSparks(dt, cx, cy, minDim * 0.46, isDark);
        drawSparks(ctx, dt, isDark);
      }

      // 3. Ambient orbiting embers around the emblem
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

      // 4. Light beam and the light it scatters
      if (beam) {
        const b: Beam = beam;
        b.flare = Math.max(0, b.flare - dt * 7);
        if (b.done) b.t += dt;
        else stepBeam(b, dt, w, h);
        if (b.done && b.t - b.s / BEAM_SPEED > BEAM_LINGER) beam = null;
        else drawBeam(ctx, b, isDark);
      }
      drawRays(ctx, dt, isDark);

      // Decay stored pointer velocity smoothly
      ptr.vx *= 0.82;
      ptr.vy *= 0.82;
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [logoSrc]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const S = scaleRef.current; // pointer in scene px
    const px = (e.clientX - rect.left) / S;
    const py = (e.clientY - rect.top) / S;
    const ptr = pointerRef.current;

    ptr.vx = px - ptr.x;
    ptr.vy = py - ptr.y;
    ptr.x = px;
    ptr.y = py;
    ptr.insideCanvas = true;

    // Only hover-scatter for mouse/pen pointers (touch uses tap burst)
    if (e.pointerType === 'touch') return;

    const cx = rect.width / S / 2;
    const cy = rect.height / S / 2;
    const minDim = Math.min(rect.width, rect.height) / S;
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
    const px = (e.clientX - rect.left) / scaleRef.current;
    const py = (e.clientY - rect.top) / scaleRef.current;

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
      // desktop: the stage leaves room in the first screen for the header, the hero padding and
      // the team facts strip below it (100svh - 300px), within 460..600 (2xl: ..700) px
      className="relative flex h-[380px] w-full select-none items-center justify-center sm:h-[470px] lg:h-[clamp(460px,calc(100svh-300px),600px)] 2xl:h-[clamp(460px,calc(100svh-300px),700px)]"
      style={{
        // the window is an upright rectangle (the fixed heights of the classes apply on dark)
        ...(windowed
          ? { height: 'auto', aspectRatio: WIN_ASPECT, maxWidth: WIN_MAX_W, marginInline: 'auto' }
          : null),
        overflow: 'hidden',
        isolation: 'isolate',
        // on dark the stage has no frame: fade its edges so the beam comes in out of the dark
        // instead of being cut off at a hard line (8% stays clear of the dispersed ring)
        ...(windowed ? null : STAGE_EDGE_FADE),
        // lifted off the white page by a soft, warm shadow
        boxShadow: windowed
          ? '0 36px 72px -36px rgba(72,28,6,0.55), 0 14px 32px -18px rgba(40,16,4,0.38), 0 0 0 1px rgba(40,20,8,0.06)'
          : 'none',
        transition: 'box-shadow 0.5s ease',
      }}
      role="img"
      aria-label={
        lang === 'zh'
          ? '光热辐射计量 Team 动态徽标：燃烧介质中的颗粒聚合成徽标，光束射入后在颗粒间散射、反射与折射'
          : 'Photothermal & Radiative Metrology Team emblem: particles in a combustion medium form the logo while a light beam scatters, reflects and refracts among them'
      }
    >
      {/* Observation window pane (white theme only; transparent on dark) */}
      <div style={winBg(windowed)} aria-hidden="true" />

      {/* Ultra-soft flame aura behind the particle sculpture */}
      <div
        ref={auraRef}
        className="pointer-events-none absolute h-[300px] w-[300px] rounded-full blur-3xl transition-opacity duration-700 sm:h-[340px] sm:w-[340px]"
        style={{ opacity: drawTheme === 'dark' ? 0.28 : 0.16 }}
        aria-hidden="true"
      />

      {/* Furnace glow and burning medium: two small canvases the browser scales up behind the
          particles (sized and placed from the effect) */}
      <canvas ref={glowRef} className="pointer-events-none absolute left-0 top-0" style={{ zIndex: 4 }} aria-hidden="true" />
      <canvas ref={fireRef} className="pointer-events-none absolute left-0 top-0 z-[5]" aria-hidden="true" />

      {/* Frameless 2x Retina particle canvas */}
      <canvas ref={canvasRef} className="relative z-10 h-full w-full cursor-pointer" />

      {/* Observation window: vignette and hairline edge over the emblem, corner marks (white
          theme only; transparent on dark) */}
      <div style={winFrame(windowed)} aria-hidden="true">
        <span style={winCorner('tl')} />
        <span style={winCorner('tr')} />
        <span style={winCorner('bl')} />
        <span style={winCorner('br')} />
      </div>
    </div>
  );
}
