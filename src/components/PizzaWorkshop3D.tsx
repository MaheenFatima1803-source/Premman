import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Flame,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { HERO_IMAGES, PIZZA_STAGES } from '../data/restaurantData';

interface PizzaWorkshop3DProps {
  /** Normalized progress 0..1 controlling the 9-stage pizza making timeline */
  progress: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSelectProgress: (value: number) => void;
}

type CameraPreset = 'workshop' | 'overhead' | 'oven';

const CAMERA_PRESETS: Record<
  CameraPreset,
  { radius: number; theta: number; phi: number; targetY: number; targetZ: number }
> = {
  workshop: { radius: 8.6, theta: 0.24, phi: 1.06, targetY: 0.85, targetZ: -0.6 },
  overhead: { radius: 7.4, theta: 0.0, phi: 0.36, targetY: 0.2, targetZ: 0.3 },
  oven: { radius: 6.4, theta: -0.18, phi: 1.24, targetY: 1.05, targetZ: -2.0 },
};

// Module-level reusable scratch objects to avoid GC pressure inside render loop
const _tmpVec = new THREE.Vector3();
const _tmpColor = new THREE.Color();
const _colorDoughRaw = new THREE.Color('#f0dfb9');
const _colorDoughBaked = new THREE.Color('#d28d45');
const _colorCrustRaw = new THREE.Color('#ead4a7');
const _colorCrustBaked = new THREE.Color('#b66727');
const _colorCheeseRaw = new THREE.Color('#fbf4e4');
const _colorCheeseMelted = new THREE.Color('#f5deb3');

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function rangeT(p: number, start: number, end: number): number {
  return clamp01((p - start) / Math.max(0.0001, end - start));
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function createWoodTableTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#4e2e1a';
  ctx.fillRect(0, 0, 512, 512);

  // Horizontal walnut planks
  const plankCount = 8;
  const plankH = 512 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const shade = (i % 3) * 8 - 8;
    ctx.fillStyle = `rgb(${84 + shade}, ${50 + shade * 0.6}, ${29 + shade * 0.4})`;
    ctx.fillRect(0, i * plankH, 512, plankH - 2);

    // Subtle wood grain fibers
    for (let g = 0; g < 22; g++) {
      const y = i * plankH + Math.random() * plankH;
      ctx.strokeStyle =
        g % 2 === 0 ? 'rgba(34, 18, 9, 0.24)' : 'rgba(182, 128, 72, 0.14)';
      ctx.lineWidth = 1 + Math.random() * 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(
        170,
        y + (Math.random() - 0.5) * 6,
        340,
        y + (Math.random() - 0.5) * 6,
        512,
        y,
      );
      ctx.stroke();
    }

    // Plank seam
    ctx.fillStyle = 'rgba(20, 10, 5, 0.65)';
    ctx.fillRect(0, (i + 1) * plankH - 2, 512, 2);
  }

  // Light dusting of flour near workbench center
  const dust = ctx.createRadialGradient(256, 300, 15, 256, 300, 185);
  dust.addColorStop(0, 'rgba(248, 236, 214, 0.28)');
  dust.addColorStop(0.5, 'rgba(248, 236, 214, 0.08)');
  dust.addColorStop(1, 'rgba(248, 236, 214, 0)');
  ctx.fillStyle = dust;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function createBrickTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2d1c14';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 10;
  const cols = 4;
  const bw = 512 / cols;
  const bh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : bw / 2;
    for (let c = -1; c <= cols; c++) {
      const hueJitter = ((r * 7 + c * 13) % 5) - 2;
      ctx.fillStyle = `rgb(${128 + hueJitter * 9}, ${64 + hueJitter * 5}, ${42 + hueJitter * 4})`;
      ctx.fillRect(c * bw + offset + 3, r * bh + 3, bw - 6, bh - 6);
      ctx.fillStyle = 'rgba(255, 198, 138, 0.08)';
      ctx.fillRect(c * bw + offset + 3, r * bh + 3, bw - 6, 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.4);
  tex.anisotropy = anisotropy;
  return tex;
}

function createCrustTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f2e0bd';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle baked spots (blends nicely as dough shifts to baked tint)
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const rad = 4 + Math.random() * 14;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    if (i % 4 === 0) {
      g.addColorStop(0, 'rgba(62, 30, 14, 0.55)');
      g.addColorStop(1, 'rgba(62, 30, 14, 0)');
    } else {
      g.addColorStop(0, 'rgba(182, 118, 52, 0.35)');
      g.addColorStop(1, 'rgba(182, 118, 52, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

interface ChefRig {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
  roller?: THREE.Group;
}

/**
 * Composite 10-part miniature 3D chef resting flush on y=0.
 */
function buildTinyChef(
  hatColor: number,
  scarfColor: number,
  withRoller: boolean,
): ChefRig {
  const group = new THREE.Group();

  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2c221d, roughness: 0.85 });
  const coatMat = new THREE.MeshStandardMaterial({ color: 0xf7f0e4, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf0c29e, roughness: 0.62 });
  const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.82 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.58 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a120e, roughness: 0.45 });

  // Feet & legs (pivot bottom flush at y = 0)
  const legGeo = new THREE.CylinderGeometry(0.055, 0.05, 0.24, 10);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.075, 0.12, 0);
  legL.castShadow = true;
  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.075, 0.12, 0);
  legR.castShadow = true;
  group.add(legL, legR);

  // Coat torso
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.18, 0.36, 14),
    coatMat,
  );
  torso.position.y = 0.4;
  torso.castShadow = true;
  group.add(torso);

  // Apron front accent
  const apron = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.29, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xe6d9c2, roughness: 0.88 }),
  );
  apron.position.set(0, 0.32, 0.14);
  group.add(apron);

  // Neckerchief collar
  const scarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.12, 0.032, 8, 16),
    scarfMat,
  );
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.57;
  group.add(scarf);

  // Head group
  const head = new THREE.Group();
  head.position.set(0, 0.72, 0);
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 14), skinMat);
  cranium.castShadow = true;
  head.add(cranium);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), skinMat);
  nose.position.set(0, -0.01, 0.14);
  head.add(nose);

  const eyeGeo = new THREE.SphereGeometry(0.018, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, darkMat);
  eyeL.position.set(-0.045, 0.035, 0.128);
  const eyeR = new THREE.Mesh(eyeGeo, darkMat);
  eyeR.position.set(0.045, 0.035, 0.128);
  head.add(eyeL, eyeR);

  // Charming mustache
  const stache = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.03), darkMat);
  stache.position.set(0, -0.042, 0.13);
  head.add(stache);

  // Tall classic toque hat
  const hatBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.13, 0.12, 16),
    hatMat,
  );
  hatBand.position.y = 0.14;
  hatBand.castShadow = true;
  const hatPuff = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 12), hatMat);
  hatPuff.scale.set(1, 0.72, 1);
  hatPuff.position.y = 0.25;
  hatPuff.castShadow = true;
  head.add(hatBand, hatPuff);
  group.add(head);

  // Arms
  const armGeo = new THREE.CylinderGeometry(0.042, 0.038, 0.25, 10);
  const handGeo = new THREE.SphereGeometry(0.042, 8, 8);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.18, 0.52, 0);
  const lMesh = new THREE.Mesh(armGeo, coatMat);
  lMesh.position.y = -0.1;
  const lHand = new THREE.Mesh(handGeo, skinMat);
  lHand.position.y = -0.22;
  leftArm.add(lMesh, lHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.18, 0.52, 0);
  const rMesh = new THREE.Mesh(armGeo, coatMat);
  rMesh.position.y = -0.1;
  const rHand = new THREE.Mesh(handGeo, skinMat);
  rHand.position.y = -0.22;
  rightArm.add(rMesh, rHand);

  group.add(leftArm, rightArm);

  let roller: THREE.Group | undefined;
  if (withRoller) {
    roller = new THREE.Group();
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.85, 8),
      new THREE.MeshStandardMaterial({ color: 0xb6864d, roughness: 0.7 }),
    );
    handle.rotation.x = Math.PI / 2.6;
    handle.position.set(0, 0.28, 0.42);
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.22, 12),
      new THREE.MeshStandardMaterial({ color: 0xc82c21, roughness: 0.35 }),
    );
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(0, 0.08, 0.78);
    roller.add(handle, barrel);
    group.add(roller);
  }

  return { group, leftArm, rightArm, head, roller };
}

/**
 * Composite yellow tower crane lifting a spiced pepperoni slice.
 */
function buildMiniCrane(): {
  group: THREE.Group;
  turret: THREE.Group;
  cable: THREE.Mesh;
  hookGroup: THREE.Group;
} {
  const group = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0xe3a024,
    roughness: 0.42,
    metalness: 0.22,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x262220,
    roughness: 0.38,
    metalness: 0.78,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xaed2e8,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.65,
  });

  // Base chassis
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.18, 0.72), darkMetal);
  base.position.y = 0.18;
  base.castShadow = true;
  group.add(base);

  // Four rubber wheels
  const wheelGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.14, 14);
  wheelGeo.rotateX(Math.PI / 2);
  [
    [-0.28, 0.15, 0.38],
    [0.28, 0.15, 0.38],
    [-0.28, 0.15, -0.38],
    [0.28, 0.15, -0.38],
  ].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wheelGeo, darkMetal);
    w.position.set(x, y, z);
    w.castShadow = true;
    group.add(w);
  });

  // Rotating turret & boom
  const turret = new THREE.Group();
  turret.position.y = 0.28;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.56), yellowMat);
  cab.position.set(0.08, 0.24, 0);
  cab.castShadow = true;
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.44), glassMat);
  windshield.position.set(-0.2, 0.3, 0);
  const counterweight = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.28, 0.58),
    darkMetal,
  );
  counterweight.position.set(0.46, 0.18, 0);
  turret.add(cab, windshield, counterweight);

  // Angled boom reaching toward pizza
  const boomGroup = new THREE.Group();
  boomGroup.position.set(-0.08, 0.45, 0);
  boomGroup.rotation.z = 0.62;
  const boomMain = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.55, 0.16), yellowMat);
  boomMain.position.y = 1.25;
  boomMain.castShadow = true;
  boomGroup.add(boomMain);

  // Cross struts for realistic crane silhouette
  for (let i = 0; i < 6; i++) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.22), darkMetal);
    strut.position.y = 0.35 + i * 0.38;
    boomGroup.add(strut);
  }
  turret.add(boomGroup);

  // Hoist cable & suspended pepperoni slice
  const cable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 1, 8),
    darkMetal,
  );
  cable.position.set(-1.55, 2.05, 0);
  turret.add(cable);

  const hookGroup = new THREE.Group();
  hookGroup.position.set(-1.55, 1.45, 0);
  const hookRing = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 12), darkMetal);
  const pepSlice = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.045, 20),
    new THREE.MeshStandardMaterial({ color: 0xa6261d, roughness: 0.42 }),
  );
  pepSlice.position.y = -0.18;
  pepSlice.rotation.x = 0.16;
  pepSlice.castShadow = true;
  hookGroup.add(hookRing, pepSlice);
  turret.add(hookGroup);

  group.add(turret);
  return { group, turret, cable, hookGroup };
}

/**
 * Composite yellow forklift delivering fresh Fior di Latte mozzarella slab.
 */
function buildMiniForklift(): { group: THREE.Group; slab: THREE.Mesh } {
  const group = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0xe6a62a,
    roughness: 0.42,
    metalness: 0.18,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x241e1c,
    roughness: 0.45,
    metalness: 0.72,
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.32, 0.46), yellowMat);
  body.position.y = 0.28;
  body.castShadow = true;
  group.add(body);

  // Roll cage
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.44), darkMetal);
  roof.position.set(-0.04, 0.86, 0);
  group.add(roof);
  [
    [-0.24, 0.62, -0.19],
    [-0.24, 0.62, 0.19],
    [0.16, 0.62, -0.19],
    [0.16, 0.62, 0.19],
  ].forEach(([x, y, z]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.48, 8), darkMetal);
    post.position.set(x, y, z);
    group.add(post);
  });

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.1, 12);
  wheelGeo.rotateX(Math.PI / 2);
  [
    [-0.22, 0.12, 0.24],
    [0.24, 0.12, 0.24],
    [-0.22, 0.12, -0.24],
    [0.24, 0.12, -0.24],
  ].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wheelGeo, darkMetal);
    w.position.set(x, y, z);
    w.castShadow = true;
    group.add(w);
  });

  // Mast & forks
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.9, 0.36), darkMetal);
  mast.position.set(0.38, 0.56, 0);
  group.add(mast);

  const forkGeo = new THREE.BoxGeometry(0.5, 0.035, 0.08);
  const forkL = new THREE.Mesh(forkGeo, darkMetal);
  forkL.position.set(0.62, 0.24, -0.12);
  const forkR = new THREE.Mesh(forkGeo, darkMetal);
  forkR.position.set(0.62, 0.24, 0.12);
  group.add(forkL, forkR);

  // Mozzarella slab resting on forks
  const slab = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.16, 0.42),
    new THREE.MeshStandardMaterial({
      color: 0xfbf4e4,
      roughness: 0.32,
      metalness: 0.02,
    }),
  );
  slab.position.set(0.64, 0.34, 0);
  slab.castShadow = true;
  group.add(slab);

  return { group, slab };
}

export function PizzaWorkshop3D({
  progress,
  isPlaying,
  onTogglePlay,
  onSelectProgress,
}: PizzaWorkshop3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(progress);
  const presetRef = useRef<CameraPreset>('workshop');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('workshop');
  const [dockOpen, setDockOpen] = useState(true);
  const [webglError, setWebglError] = useState(false);

  progressRef.current = progress;

  const activeStageIdx = Math.min(
    PIZZA_STAGES.length - 1,
    Math.round(progress * (PIZZA_STAGES.length - 1)),
  );
  const activeStage = PIZZA_STAGES[activeStageIdx];

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL guard from GPU renderer string (rendering cost only)
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#130a06');
    scene.fog = new THREE.FogExp2('#130a06', 0.042);

    // Studio environment map for crisp metallic and glazed specular reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      60,
    );

    // 3-point warm/cool studio lighting + dynamic brick-oven firelight
    const hemiLight = new THREE.HemisphereLight(0xb9c6dd, 0x3b2010, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe0b2, 2.25);
    keyLight.position.set(5.2, 8.2, 5.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    const d = 6.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb170, 0.85);
    rimLight.position.set(-5.5, 4.5, -4.2);
    scene.add(rimLight);

    const ovenFireLight = new THREE.PointLight(0xff7224, 9.5, 11, 1.5);
    ovenFireLight.position.set(0, 1.15, -2.55);
    scene.add(ovenFireLight);

    // Procedural textures
    const woodTex = createWoodTableTexture(maxAnisotropy);
    const brickTex = createBrickTexture(maxAnisotropy);
    const crustTex = createCrustTexture(maxAnisotropy);

    // Rustically lit walnut workbench (top surface at y = 0)
    const table = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.5, 10),
      new THREE.MeshStandardMaterial({
        map: woodTex,
        roughness: 0.76,
        metalness: 0.04,
      }),
    );
    table.position.set(0, -0.25, -0.2);
    table.receiveShadow = true;
    scene.add(table);

    // Warm arched brick backdrop wall
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(16, 7, 0.6),
      new THREE.MeshStandardMaterial({
        map: brickTex,
        roughness: 0.92,
        metalness: 0.02,
      }),
    );
    backWall.position.set(0, 3.2, -4.2);
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Traditional domed brick pizza oven
    const ovenGroup = new THREE.Group();
    ovenGroup.position.set(0, 0, -3.1);

    const ovenBaseMat = new THREE.MeshStandardMaterial({
      color: 0x5c4c42,
      roughness: 0.9,
      metalness: 0.05,
    });
    const hearthStone = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.24, 2.2),
      ovenBaseMat,
    );
    hearthStone.position.set(0, 0.12, -0.1);
    hearthStone.receiveShadow = true;
    ovenGroup.add(hearthStone);

    // Brick dome shell
    const domeGeo = new THREE.SphereGeometry(1.92, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    const dome = new THREE.Mesh(
      domeGeo,
      new THREE.MeshStandardMaterial({
        map: brickTex,
        roughness: 0.88,
        metalness: 0.03,
      }),
    );
    dome.scale.set(1.12, 0.95, 0.88);
    dome.position.set(0, 0.2, -0.35);
    dome.castShadow = true;
    dome.receiveShadow = true;
    ovenGroup.add(dome);

    // Glowing dark hearth interior cavity behind the arch
    const interiorGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.18, 0.12, 20, 1, false, 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xff6218 }),
    );
    interiorGlow.rotation.z = Math.PI / 2;
    interiorGlow.rotation.y = Math.PI / 2;
    interiorGlow.position.set(0, 0.24, 0.35);
    ovenGroup.add(interiorGlow);

    // Archway opening dark backing
    const ovenBackGlow = new THREE.Mesh(
      new THREE.CircleGeometry(1.12, 24, 0, Math.PI),
      new THREE.MeshStandardMaterial({
        color: 0x451205,
        emissive: 0xd94311,
        emissiveIntensity: 0.95,
        roughness: 0.9,
      }),
    );
    ovenBackGlow.position.set(0, 0.24, 0.24);
    ovenGroup.add(ovenBackGlow);

    // Wedge arch bricks framing the oven mouth
    const wedgeMatA = new THREE.MeshStandardMaterial({ color: 0x9b4831, roughness: 0.86 });
    const wedgeMatB = new THREE.MeshStandardMaterial({ color: 0x7c3926, roughness: 0.88 });
    const brickCount = 13;
    for (let i = 0; i < brickCount; i++) {
      const angle = (i / (brickCount - 1)) * Math.PI;
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.22, 0.42),
        i % 2 === 0 ? wedgeMatA : wedgeMatB,
      );
      b.position.set(Math.cos(angle) * 1.24, 0.28 + Math.sin(angle) * 1.12, 0.72);
      b.rotation.z = angle - Math.PI / 2;
      b.castShadow = true;
      ovenGroup.add(b);
    }

    // Iron chimney hood accent
    const chimney = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.62, 1.8, 12),
      new THREE.MeshStandardMaterial({
        color: 0x221b18,
        roughness: 0.36,
        metalness: 0.82,
      }),
    );
    chimney.position.set(0, 2.55, -0.15);
    chimney.castShadow = true;
    ovenGroup.add(chimney);

    // Seasoned oak firewood logs glowing inside oven
    const logMat = new THREE.MeshStandardMaterial({
      color: 0x2e1b10,
      emissive: 0x8a2608,
      emissiveIntensity: 0.65,
      roughness: 0.92,
    });
    const log1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.9, 10), logMat);
    log1.position.set(-0.22, 0.36, 0.32);
    log1.rotation.z = Math.PI / 2.2;
    log1.rotation.y = 0.35;
    const log2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.82, 10), logMat);
    log2.position.set(0.24, 0.38, 0.3);
    log2.rotation.z = -Math.PI / 2.4;
    log2.rotation.y = -0.32;
    ovenGroup.add(log1, log2);

    // Multi-layered procedural flames
    const flameMeshes: THREE.Mesh[] = [];
    const flameConfigs = [
      { x: 0, z: 0.34, s: 1.0, c: 0xffd268 },
      { x: -0.28, z: 0.3, s: 0.78, c: 0xff7b24 },
      { x: 0.26, z: 0.32, s: 0.84, c: 0xff5a18 },
      { x: -0.12, z: 0.26, s: 0.92, c: 0xffa634 },
      { x: 0.12, z: 0.28, s: 0.72, c: 0xffe49c },
    ];
    flameConfigs.forEach((cfg) => {
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.c,
        transparent: true,
        opacity: 0.88,
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26 * cfg.s, 0.95 * cfg.s, 9), mat);
      cone.position.set(cfg.x, 0.65, cfg.z);
      ovenGroup.add(cone);
      flameMeshes.push(cone);
    });

    scene.add(ovenGroup);

    // Prop crates & flour sacks on left side of workbench
    const crateMat = new THREE.MeshStandardMaterial({ color: 0x8b5d34, roughness: 0.85 });
    const tomatoCrate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.38, 0.72), crateMat);
    tomatoCrate.position.set(-3.1, 0.19, -1.65);
    tomatoCrate.castShadow = true;
    scene.add(tomatoCrate);
    const tomatoSphereGeo = new THREE.SphereGeometry(0.095, 10, 10);
    const tomatoMat = new THREE.MeshStandardMaterial({ color: 0xc92b1d, roughness: 0.35 });
    for (let i = 0; i < 6; i++) {
      const t = new THREE.Mesh(tomatoSphereGeo, tomatoMat);
      t.position.set(
        -3.36 + (i % 3) * 0.24,
        0.4,
        -1.78 + Math.floor(i / 3) * 0.24,
      );
      scene.add(t);
    }

    const flourSack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.3, 0.62, 12),
      new THREE.MeshStandardMaterial({ color: 0xd9c3a2, roughness: 0.92 }),
    );
    flourSack.position.set(-3.2, 0.31, -0.78);
    flourSack.castShadow = true;
    scene.add(flourSack);

    // Stacked firewood logs on back-right
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3 - row; col++) {
        const wLog = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.12, 0.9, 10),
          new THREE.MeshStandardMaterial({ color: 0x6b4528, roughness: 0.9 }),
        );
        wLog.rotation.x = Math.PI / 2;
        wLog.position.set(2.9 + col * 0.24 + row * 0.12, 0.12 + row * 0.2, -1.75);
        wLog.castShadow = true;
        scene.add(wLog);
      }
    }

    // ---- HERO ANIMATED PIZZA ASSEMBLY GROUP ----
    const pizzaGroup = new THREE.Group();
    pizzaGroup.position.set(0, 0.08, 0.45);
    scene.add(pizzaGroup);

    // Wooden pizza peel (slides underneath and carries pizza into the oven)
    const peelGroup = new THREE.Group();
    const peelMat = new THREE.MeshStandardMaterial({ color: 0xc29258, roughness: 0.72 });
    const peelBlade = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.58, 0.05, 28), peelMat);
    peelBlade.position.y = -0.04;
    peelBlade.scale.set(1, 1, 1.04);
    peelBlade.receiveShadow = true;
    peelBlade.castShadow = true;
    const peelHandle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 2.35), peelMat);
    peelHandle.position.set(0, -0.04, 2.48);
    peelHandle.castShadow = true;
    peelGroup.add(peelBlade, peelHandle);
    pizzaGroup.add(peelGroup);

    // Dough disc & puffy cornicione rim
    const doughMat = new THREE.MeshStandardMaterial({
      map: crustTex,
      color: _colorDoughRaw.clone(),
      roughness: 0.85,
      metalness: 0.02,
    });
    const crustMat = new THREE.MeshStandardMaterial({
      map: crustTex,
      color: _colorCrustRaw.clone(),
      roughness: 0.82,
      metalness: 0.02,
    });
    const doughDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.42, 1.46, 0.11, 36),
      doughMat,
    );
    doughDisc.position.y = 0.05;
    doughDisc.castShadow = true;
    doughDisc.receiveShadow = true;
    pizzaGroup.add(doughDisc);

    const crustRim = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.14, 14, 42), crustMat);
    crustRim.rotation.x = Math.PI / 2;
    crustRim.position.y = 0.11;
    crustRim.castShadow = true;
    crustRim.receiveShadow = true;
    pizzaGroup.add(crustRim);

    // Tomato sauce spiral layer
    const sauceMat = new THREE.MeshStandardMaterial({
      color: 0xc22b1e,
      roughness: 0.34,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const sauceDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, 0.032, 34), sauceMat);
    sauceDisc.position.y = 0.118;
    sauceDisc.receiveShadow = true;
    pizzaGroup.add(sauceDisc);

    // Melted mozzarella cheese pools
    const cheeseMeshes: Array<{ mesh: THREE.Mesh; tx: number; tz: number; rot: number; delay: number }> = [];
    const cheeseMat = new THREE.MeshStandardMaterial({
      color: _colorCheeseRaw.clone(),
      roughness: 0.38,
      metalness: 0.02,
    });
    [
      [0, 0, 0.48],
      [-0.58, -0.35, 0.38],
      [0.56, -0.32, 0.36],
      [-0.54, 0.42, 0.37],
      [0.52, 0.45, 0.4],
      [0.04, -0.68, 0.34],
      [-0.08, 0.72, 0.34],
    ].forEach(([tx, tz, r], idx) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.06, 0.075, 18), cheeseMat);
      m.position.set(tx, 0.16, tz);
      m.castShadow = true;
      pizzaGroup.add(m);
      cheeseMeshes.push({ mesh: m, tx, tz, rot: idx * 0.6, delay: idx * 0.08 });
    });

    // Toppings (pepperoni slices + fresh basil leaves + olives)
    const toppingItems: Array<{
      mesh: THREE.Object3D;
      tx: number;
      tz: number;
      fromX: number;
      fromZ: number;
      delay: number;
    }> = [];
    const pepMat = new THREE.MeshStandardMaterial({ color: 0xa4241b, roughness: 0.4 });
    const pepCoords = [
      [0.0, 0.02],
      [-0.56, -0.22],
      [0.54, -0.26],
      [-0.48, 0.48],
      [0.52, 0.44],
      [0.02, -0.76],
      [0.04, 0.78],
      [-0.86, 0.12],
      [0.86, 0.14],
    ];
    pepCoords.forEach(([tx, tz], idx) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.035, 18), pepMat);
      p.castShadow = true;
      pizzaGroup.add(p);
      toppingItems.push({
        mesh: p,
        tx,
        tz,
        fromX: tx * 2.4 + (idx % 2 === 0 ? 1.4 : -1.4),
        fromZ: tz * 2.2 - 1.0,
        delay: idx * 0.05,
      });
    });

    // Fresh Genovese basil leaves
    const basilMat = new THREE.MeshStandardMaterial({ color: 0x397641, roughness: 0.56 });
    [
      [-0.26, -0.42],
      [0.32, -0.46],
      [-0.28, 0.28],
      [0.34, 0.24],
      [0.0, -0.22],
    ].forEach(([tx, tz], idx) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), basilMat);
      leaf.scale.set(1.35, 0.24, 0.85);
      leaf.rotation.y = idx * 1.1;
      pizzaGroup.add(leaf);
      toppingItems.push({
        mesh: leaf,
        tx,
        tz,
        fromX: tx * 2.1,
        fromZ: tz * 2.4 + 1.2,
        delay: 0.2 + idx * 0.06,
      });
    });

    // Tiny 3D animated chefs
    const chefLeft = buildTinyChef(0xfbf6ee, 0xb83227, true);
    chefLeft.group.position.set(-2.15, 0, 0.95);
    chefLeft.group.rotation.y = 1.05;
    scene.add(chefLeft.group);

    const chefRight = buildTinyChef(0xfbf6ee, 0xe07a2b, true);
    chefRight.group.position.set(1.95, 0, 1.35);
    chefRight.group.rotation.y = -2.25;
    scene.add(chefRight.group);

    const chefMaster = buildTinyChef(0xfbf6ee, 0x3e6b48, false);
    chefMaster.group.position.set(-1.95, 0, -0.35);
    chefMaster.group.rotation.y = 1.35;
    scene.add(chefMaster.group);

    const chefOven = buildTinyChef(0xe8a849, 0xb83227, false);
    chefOven.group.position.set(1.65, 0, -0.95);
    chefOven.group.rotation.y = -1.6;
    scene.add(chefOven.group);

    // Mini yellow construction crane & forklift
    const crane = buildMiniCrane();
    crane.group.position.set(2.55, 0, 0.15);
    crane.group.rotation.y = -0.35;
    scene.add(crane.group);

    const forklift = buildMiniForklift();
    forklift.group.position.set(-2.5, 0, 0.25);
    forklift.group.rotation.y = 0.25;
    scene.add(forklift.group);

    // Instanced ambient flour & rising ember particles inside the 3D scene
    const emberCount = 52;
    const emberGeo = new THREE.SphereGeometry(0.035, 6, 6);
    const emberMat = new THREE.MeshBasicMaterial({ color: 0xffa642 });
    const emberMesh = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
    emberMesh.frustumCulled = false;
    const emberSeeds = Array.from({ length: emberCount }, () => ({
      angle: Math.random() * Math.PI * 2,
      rad: Math.random() * 1.15,
      speed: 0.4 + Math.random() * 0.9,
      phase: Math.random() * 10,
      isFlour: Math.random() > 0.52,
    }));
    const dummy = new THREE.Object3D();
    for (let i = 0; i < emberCount; i++) {
      _tmpColor.setHex(emberSeeds[i].isFlour ? 0xfbf2e4 : 0xff9e38);
      emberMesh.setColorAt(i, _tmpColor);
    }
    if (emberMesh.instanceColor) emberMesh.instanceColor.needsUpdate = true;
    scene.add(emberMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Orbit interaction state with smooth exponential damping
    let orbitTheta = CAMERA_PRESETS.workshop.theta;
    let orbitPhi = CAMERA_PRESETS.workshop.phi;
    let orbitRadius = CAMERA_PRESETS.workshop.radius;
    let targetTheta = orbitTheta;
    let targetPhi = orbitPhi;
    let targetRadius = orbitRadius;
    let camTargetY = CAMERA_PRESETS.workshop.targetY;
    let camTargetZ = CAMERA_PRESETS.workshop.targetZ;
    let userDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let activePresetTrack: CameraPreset = 'workshop';

    const onPointerDown = (e: PointerEvent) => {
      userDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      renderer.domElement.style.cursor = 'grabbing';
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!userDragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      targetTheta -= dx * 0.0065;
      targetPhi = Math.max(0.32, Math.min(1.42, targetPhi - dy * 0.0055));
    };
    const onPointerUp = () => {
      userDragging = false;
      renderer.domElement.style.cursor = 'grab';
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with software WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick(now: number) {
      if (disposed) return;
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;
      const elapsed = now * 0.001;
      const p = progressRef.current;

      // Apply preset camera if changed
      if (activePresetTrack !== presetRef.current) {
        activePresetTrack = presetRef.current;
        const cfg = CAMERA_PRESETS[activePresetTrack];
        targetRadius = cfg.radius;
        targetTheta = cfg.theta;
        targetPhi = cfg.phi;
      }
      const presetCfg = CAMERA_PRESETS[presetRef.current];

      // Exponentially damp camera orbit
      const dampLambda = isSoftwareGl ? 18 : 6;
      orbitTheta = THREE.MathUtils.damp(orbitTheta, targetTheta, dampLambda, dt);
      orbitPhi = THREE.MathUtils.damp(orbitPhi, targetPhi, dampLambda, dt);
      orbitRadius = THREE.MathUtils.damp(orbitRadius, targetRadius, dampLambda, dt);
      camTargetY = THREE.MathUtils.damp(camTargetY, presetCfg.targetY, dampLambda, dt);
      camTargetZ = THREE.MathUtils.damp(camTargetZ, presetCfg.targetZ, dampLambda, dt);

      // Gentle breathing sway when user isn't dragging
      const idleSway = userDragging ? 0 : Math.sin(elapsed * 0.25) * 0.05;
      const tTheta = orbitTheta + idleSway;
      camera.position.set(
        Math.sin(tTheta) * Math.sin(orbitPhi) * orbitRadius,
        Math.cos(orbitPhi) * orbitRadius + 0.5,
        Math.cos(tTheta) * Math.sin(orbitPhi) * orbitRadius + camTargetZ,
      );
      _tmpVec.set(0, camTargetY, camTargetZ);
      camera.lookAt(_tmpVec);

      // ---- 9-STAGE TIMELINE CHOREOGRAPHY ----
      // Stage 1: Chefs arrive (0.0 -> 0.14)
      const arrivalT = smoothstep(rangeT(p, 0.0, 0.14));
      chefLeft.group.position.x = THREE.MathUtils.lerp(-3.1, -2.05, arrivalT);
      chefRight.group.position.x = THREE.MathUtils.lerp(2.9, 1.88, arrivalT);
      chefMaster.group.position.z = THREE.MathUtils.lerp(-1.4, -0.35, arrivalT);

      // Stage 2 & 3: Dough knead (0.12->0.24) + stretch & toss spin (0.20->0.34)
      const kneadT = smoothstep(rangeT(p, 0.08, 0.22));
      const spinArc = Math.sin(rangeT(p, 0.20, 0.34) * Math.PI);
      const doughScale = THREE.MathUtils.lerp(0.38, 1.0, kneadT);
      doughDisc.scale.set(doughScale, THREE.MathUtils.lerp(2.6, 1.0, kneadT), doughScale);
      crustRim.scale.set(doughScale, doughScale, THREE.MathUtils.lerp(1.4, 1.0, kneadT));
      doughDisc.position.y = 0.05 + spinArc * 1.15;
      crustRim.position.y = 0.11 + spinArc * 1.15;
      doughDisc.rotation.y = p * Math.PI * 6;

      // Stage 4: Tomato sauce spreads outward (0.31 -> 0.46)
      const sauceT = smoothstep(rangeT(p, 0.31, 0.46));
      sauceDisc.visible = sauceT > 0.01;
      sauceDisc.scale.set(Math.max(0.01, sauceT), 1, Math.max(0.01, sauceT));
      sauceDisc.position.y = 0.118 + spinArc * 1.15;

      // Roller chefs sweep playfully during stage 4
      const rollerActive = rangeT(p, 0.28, 0.48) > 0 && rangeT(p, 0.28, 0.48) < 1;
      const sweep = Math.sin(elapsed * 3.8) * (rollerActive ? 0.35 : 0.06);
      chefLeft.leftArm.rotation.x = -0.6 + sweep;
      chefLeft.rightArm.rotation.x = -0.6 - sweep;
      chefRight.leftArm.rotation.x = -0.55 - sweep;
      chefRight.rightArm.rotation.x = -0.55 + sweep;
      if (chefLeft.roller) chefLeft.roller.rotation.y = sweep * 0.6;
      if (chefRight.roller) chefRight.roller.rotation.y = -sweep * 0.6;

      // Stage 5: Forklift drives mozzarella slabs in & cheese melts (0.44 -> 0.60)
      const cheeseWindow = smoothstep(rangeT(p, 0.44, 0.58));
      const forkApproach = Math.sin(clamp01(rangeT(p, 0.42, 0.64)) * Math.PI);
      forklift.group.position.x = THREE.MathUtils.lerp(-2.75, -1.85, forkApproach);
      forklift.slab.visible = p < 0.52;

      cheeseMeshes.forEach((c) => {
        const localT = smoothstep(rangeT(p, 0.46 + c.delay * 0.5, 0.57 + c.delay * 0.5));
        c.mesh.visible = localT > 0.01;
        const heightDrop = (1 - localT) * 1.25;
        const meltScale = THREE.MathUtils.lerp(0.65, 1.08, localT);
        c.mesh.scale.set(meltScale, THREE.MathUtils.lerp(1.5, 0.45, cheeseWindow), meltScale);
        c.mesh.position.set(c.tx, 0.145 + heightDrop + spinArc * 1.15, c.tz);
      });

      // Stage 6: Yellow crane hoists pepperoni & veggies fly in (0.56 -> 0.72)
      const craneIn = Math.sin(rangeT(p, 0.53, 0.74) * Math.PI);
      crane.turret.rotation.y = THREE.MathUtils.lerp(0.15, -0.55, craneIn);
      crane.hookGroup.position.y = THREE.MathUtils.lerp(1.85, 0.85, craneIn);
      crane.cable.scale.y = Math.max(0.25, 2.5 - crane.hookGroup.position.y);
      crane.cable.position.y = 2.45 - crane.cable.scale.y * 0.5;

      toppingItems.forEach((t) => {
        const localT = smoothstep(rangeT(p, 0.57 + t.delay * 0.25, 0.68 + t.delay * 0.25));
        t.mesh.visible = localT > 0.01;
        const arcY = Math.sin(localT * Math.PI) * 1.15;
        t.mesh.position.set(
          THREE.MathUtils.lerp(t.fromX, t.tx, localT),
          0.195 + arcY,
          THREE.MathUtils.lerp(t.fromZ, t.tz, localT),
        );
      });

      // Stage 7 & 8 & 9: Peel carries pizza INTO oven, bakes in roaring fire, then glides OUT!
      const enterT = smoothstep(rangeT(p, 0.71, 0.83));
      const exitT = smoothstep(rangeT(p, 0.90, 1.0));
      const ovenDepth = enterT - exitT;
      pizzaGroup.position.z = THREE.MathUtils.lerp(0.45, -2.55, ovenDepth);
      pizzaGroup.position.y = THREE.MathUtils.lerp(0.08, 0.29, ovenDepth);
      peelGroup.position.z = THREE.MathUtils.lerp(0.0, 0.15, Math.sin(enterT * Math.PI));

      // Bake color shift (raw pale dough -> blistered golden brown crust & warm melted cheese)
      const bakeT = smoothstep(rangeT(p, 0.79, 0.92));
      doughMat.color.copy(_colorDoughRaw).lerp(_colorDoughBaked, bakeT);
      crustMat.color.copy(_colorCrustRaw).lerp(_colorCrustBaked, bakeT);
      cheeseMat.color.copy(_colorCheeseRaw).lerp(_colorCheeseMelted, bakeT);

      // Gentle celebration rotate at Stage 9 reveal
      if (exitT > 0.2) {
        pizzaGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.22 * exitT;
      } else {
        pizzaGroup.rotation.y = 0;
      }

      // Dynamic oven fire intensity & flicker (boosted during Stage 8!)
      const fireBoost = 1 + Math.sin(rangeT(p, 0.76, 0.93) * Math.PI) * 0.9;
      ovenFireLight.intensity =
        (8.8 + Math.sin(elapsed * 11) * 1.15 + Math.cos(elapsed * 19) * 0.65) * fireBoost;

      flameMeshes.forEach((cone, idx) => {
        const flick = 0.82 + Math.sin(elapsed * (9 + idx * 1.7) + idx) * 0.24;
        cone.scale.set(0.95 + Math.cos(elapsed * 7 + idx) * 0.1, flick * fireBoost * 0.8, 0.95);
        cone.rotation.z = Math.sin(elapsed * 5 + idx * 1.3) * 0.12;
      });

      // Chef idle head bobbing
      [chefLeft, chefRight, chefMaster, chefOven].forEach((c, idx) => {
        c.head.rotation.y = Math.sin(elapsed * 1.6 + idx * 1.2) * 0.2;
        c.group.position.y = Math.abs(Math.sin(elapsed * 2.4 + idx)) * 0.035;
      });

      // Rising oven sparks & floating flour particles
      for (let i = 0; i < emberCount; i++) {
        const s = emberSeeds[i];
        const cycle = (elapsed * s.speed + s.phase) % 4.0;
        const norm = cycle / 4.0;
        if (s.isFlour) {
          dummy.position.set(
            Math.cos(s.angle + elapsed * 0.25) * (s.rad * 2.8),
            2.6 - norm * 2.55,
            Math.sin(s.angle + elapsed * 0.25) * 1.8 + 0.3,
          );
          const sc = 0.45 + Math.sin(norm * Math.PI) * 0.5;
          dummy.scale.setScalar(sc);
        } else {
          dummy.position.set(
            Math.cos(s.angle) * (s.rad * 0.72),
            0.4 + norm * 2.4,
            -2.65 + Math.sin(s.angle) * 0.35,
          );
          const sc = Math.max(0.05, (1 - norm) * 0.95);
          dummy.scale.setScalar(sc);
        }
        dummy.updateMatrix();
        emberMesh.setMatrixAt(i, dummy.matrix);
      }
      emberMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      woodTex.dispose();
      brickTex.dispose();
      crustTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePreset = (preset: CameraPreset) => {
    presetRef.current = preset;
    setCameraPreset(preset);
  };

  if (webglError) {
    return (
      <div className="relative h-[500px] w-full overflow-hidden rounded-2xl border border-cream-200/15 bg-espresso-900">
        <img
          src={HERO_IMAGES.miniChefsWorkshop}
          alt="Miniature chefs constructing a wood-fired pizza"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/90 via-espresso-950/35 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 text-cream-100">
          <p className="text-xs uppercase tracking-[0.16em] text-gold-400">
            Stage {activeStage.number} · {activeStage.shortLabel}
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold">{activeStage.title}</h3>
          <p className="mt-1 max-w-xl text-sm text-cream-200/85">{activeStage.description}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[540px] w-full overflow-hidden rounded-2xl border border-cream-200/15 bg-espresso-950 shadow-2xl sm:h-[600px]">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="h-full w-full" aria-label="Interactive 3D miniature pizza workshop" />

      {/* Quiet minimal top-left stage label (solid dark backing, NO backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute left-4 top-4 rounded-lg bg-[#140a06]/88 px-3.5 py-2 border border-cream-200/15">
        <div className="flex items-center gap-2 text-[11px] font-mono text-gold-400 tabular-nums">
          <Flame className="h-3.5 w-3.5 text-ember-500" />
          <span>
            Stage {activeStage.number}/09 · {activeStage.durationLabel}
          </span>
        </div>
        <p className="mt-0.5 text-sm font-medium text-cream-50">{activeStage.shortLabel}</p>
      </div>

      {/* Collapsible unified bottom control dock (NO backdrop-blur over WebGL) */}
      <div className="absolute bottom-4 left-1/2 z-10 w-[min(900px,calc(100%-24px))] -translate-x-1/2 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((prev) => !prev)}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-md border border-b-0 border-cream-200/15 bg-[#1a0e08]/95 px-3 py-1 text-[11px] font-medium text-cream-200 hover:text-gold-400 transition-colors cursor-pointer"
        >
          {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
        </button>

        {dockOpen && (
          <div className="w-full rounded-xl border border-cream-200/15 bg-[#170c07]/95 p-3 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Play / Pause & Reset */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onTogglePlay}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-tomato-600 px-3 py-1.5 text-xs font-medium text-cream-50 hover:bg-tomato-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play Tour'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProgress(0)}
                  aria-label="Restart pizza making timeline"
                  className="inline-flex items-center justify-center rounded-lg border border-cream-200/20 p-1.5 text-cream-200 hover:border-gold-400/60 hover:text-gold-400 transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Scrubber slider */}
              <div className="flex min-w-[180px] flex-1 items-center gap-3">
                <span className="font-mono text-[11px] text-cream-300 tabular-nums whitespace-nowrap">
                  {Math.round(progress * 100)}%
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.002}
                  value={progress}
                  onChange={(e) => onSelectProgress(parseFloat(e.target.value))}
                  aria-label="Scrub pizza making stage"
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-cream-200/20 accent-[#e07a2b]"
                />
              </div>

              {/* Camera preset selector */}
              <div className="flex items-center gap-1 rounded-lg bg-espresso-950/90 p-1 shrink-0">
                <Eye className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-cream-300/70" />
                {(['workshop', 'overhead', 'oven'] as CameraPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handlePreset(preset)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cameraPreset === preset
                        ? 'bg-espresso-700 text-gold-400'
                        : 'text-cream-300 hover:text-cream-50'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* 9 quick stage jump buttons */}
            <div className="mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5">
              {PIZZA_STAGES.map((stage, idx) => {
                const isActive = idx === activeStageIdx;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => onSelectProgress(stage.progress)}
                    className={`flex-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-ember-500/25 text-gold-400 border border-ember-500/50'
                        : 'bg-espresso-900/70 text-cream-300/80 border border-transparent hover:text-cream-50'
                    }`}
                  >
                    <span className="font-mono text-[10px] mr-1 opacity-70">{stage.number}</span>
                    {stage.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
