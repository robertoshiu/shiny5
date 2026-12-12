/**
 * Engine scene settings for the ShinyLogic (顯藝科技) wafer-fab site (spec §8-2).
 * Scene rows (model, camera, thresholdAngle) live here; section titles, kickers and
 * order live in src/content/sections.ts. Colours come from src/theme.ts.
 * Consumed by the WebGL track (src/experience/**); AUDIO also by the DOM chrome.
 *
 * Coordinate units are Three.js units.
 */
import type { DeckModel } from "@/content/sections";

export type Vec3 = [number, number, number];

export interface ModelConfig {
  /** file under /assets/models (no extension needed) */
  file: string;
  /** line color: a token value from @/theme */
  color: string;
  /** "highlight" = the gold hero model; "env" = grey environment line art; "silhouette" = near-black */
  role: "highlight" | "env" | "silhouette";
  /** reveal-shader origin (uRevealPosition); model "draws on" outward from here */
  reveal?: Vec3;
  /** spin animation, radians/elapsed-ms on an axis, e.g. {axis:"y", speed:0.015} */
  spin?: { axis: "x" | "y" | "z"; speed: number };
}

export interface CameraState {
  pos: Vec3;
  /** euler radians */
  rot: Vec3;
  /** cursor parallax amplitude */
  pan: [number, number];
}

export interface EquipmentConfig {
  /** GLB under /assets/models/equipment (no extension) — loaded as wireframe edges */
  file: DeckModel;
  /** EdgesGeometry feature-edge threshold in degrees (higher = fewer, cleaner lines). */
  thresholdAngle: number;
  /** normalize the model's largest dimension to this many local units (default 14) */
  targetSize?: number;
  /** extra Y rotation (radians) to choose a good viewing angle */
  rotationY?: number;
  /** Line opacity via uOpacity (spec §8-4). Default 1. */
  opacity?: number;
}

/** Scene settings stay in the engine; titles/descriptions live in src/content (spec §8-2). */
export interface SceneConfig {
  equipment: EquipmentConfig;
  container: { position: Vec3; rotation: Vec3; scale: number };
  camera: { unfocus: CameraState; focus: CameraState };
  cameraPortrait?: { unfocus: CameraState; focus: CameraState };
}

export interface ExperienceOptions {
  /** One scene row per entry, in order. */
  scenes: readonly SceneConfig[];
  /** Bind Arrow / PageUp / PageDown / F / Esc on window — /present only (spec §7.6). */
  keyboard: boolean;
  /** Use the SMAA composer (dpr ≤ 1). false = direct render. */
  postFx: boolean;
  /** "viewport" = window size; "element" = the canvas's parent element (hero, spec §8-1). */
  sizing: "viewport" | "element";
}

/** Terrain shader shared defaults. */
export const TERRAIN = {
  texture: "/assets/images/terrain-texture.png",
  elevationNoiseMultiplier: 0.07,
  focusMultiplier: 0.25, // tamed: 3 over-saturated the focal row into a hard yellow line
} as const;

/** Camera + world globals. */
export const WORLD = {
  camera: { fov: 35, near: 0.1, far: 40 },
  /** scenes are laid out in a row, this far apart along -Z */
  distanceBetween: 60,
  pixelRatioCap: 2,
} as const;

/** Howler audio map. file paths under /assets/audio */
export const AUDIO = {
  ambientDefault: { file: "/assets/audio/music-main.mp3", loop: true, volume: 1 },
  ambientUnder: { file: "/assets/audio/music-light.mp3", loop: true, volume: 1 },
  keypoint: { file: "/assets/audio/sfx-hotspot.mp3", loop: false, volume: 0.5 },
  pushButton: { file: "/assets/audio/sfx-loading.mp3", loop: false, volume: 0.6 },
  click: { file: "/assets/audio/sfx-click.mp3", loop: false, volume: 0.8 },
  valid: { file: "/assets/audio/sfx-valid.mp3", loop: false, volume: 1 },
  transition: { file: "/assets/audio/sfx-decor-change.mp3", loop: false, volume: 0.5 },
  woosh: { file: "/assets/audio/sfx-zoom-home.mp3", loop: false, volume: 1 },
} as const;

const PI = Math.PI;

// All slides share the same framing (the proven INVESTIGATE rig): the tool sits
// at container (0,2,-5) inside each scene's row, normalized to ~14 local units, over the
// grid + topography construction lines. Per-slide variety comes from the tool.
const CONTAINER = { position: [0, 2, -5] as Vec3, rotation: [0, -PI / 2, 0] as Vec3, scale: 0.05 };
const CAMERA = {
  unfocus: { pos: [-0.472, 2.713, -6.2] as Vec3, rot: [-0.55, 3.34, 0] as Vec3, pan: [0.06, 0.04] as [number, number] },
  focus: { pos: [0.872, 2.513, -5.6] as Vec3, rot: [-0.55, 2.34, 0] as Vec3, pan: [0.06, 0.04] as [number, number] },
};
const CAMERA_PORTRAIT = {
  unfocus: { pos: [-0.2, 2.7, -6.8] as Vec3, rot: [-0.5, 3.18, 0] as Vec3, pan: [0.06, 0.04] as [number, number] },
  focus: { pos: [-0.2, 2.7, -6.8] as Vec3, rot: [-0.5, 3.18, 0] as Vec3, pan: [0.06, 0.04] as [number, number] },
};

const deckScene = (file: DeckModel, thresholdAngle: number, extra: Partial<EquipmentConfig> = {}): SceneConfig => ({
  equipment: { file, thresholdAngle, opacity: 0.6, ...extra },
  container: CONTAINER,
  camera: CAMERA,
  cameraPortrait: CAMERA_PORTRAIT,
});

// Old thresholdAngle + 10°, opacity 0.6 (spec §7.5 lower density), tuned by 1440×900 screenshots:
// wafer_processor (densest; reached the text column) +23° and targetSize 12; robot_arm (sparsest) +5°, opacity 0.85
// so its outline stays readable; vacuum_chamber +15°.
export const SCENES: Record<DeckModel, SceneConfig> = {
  cluster_tool: deckScene("cluster_tool", 45),
  litho_scanner: deckScene("litho_scanner", 54),
  thinfilm_cvd: deckScene("thinfilm_cvd", 48),
  diffusion_furnace: deckScene("diffusion_furnace", 38),
  wafer_processor: deckScene("wafer_processor", 75, { targetSize: 12 }),
  robot_arm: deckScene("robot_arm", 45, { opacity: 0.85 }),
  vacuum_chamber: deckScene("vacuum_chamber", 75, { targetSize: 12 }),
};

// Square hero box, tuned at 1440×900: three-quarter view (two faces), tool centred with its edges within ±0.78 of
// the frame (NDC), so the cursor parallax never crops it. focus = unfocus: the hero never enters the close-up.
const HERO_CAMERA: CameraState = { pos: [0.719, 2.608, -6.018], rot: [-0.5, 2.5, 0], pan: [0.06, 0.04] };

/** Hero (scroll site, spec §5.3-1): the cluster tool alone, camera framed for the square hero box. */
export const HERO_SCENE: SceneConfig = { ...SCENES.cluster_tool, camera: { unfocus: HERO_CAMERA, focus: HERO_CAMERA }, cameraPortrait: undefined };

/** Terrain focus point for scene row i: the tool's world position (container (0,2,-5) + row offset). */
export const focalFor = (row: number): Vec3 => [0, 2, row * WORLD.distanceBetween - 5];
