import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  X,
  Layers,
  Sun,
  Sunset,
  Box,
  RotateCw,
  Pause,
  Eye,
  EyeOff,
  Camera,
  Sparkles,
  Footprints,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  Palette,
  Play,
  Puzzle,
} from 'lucide-react';
import { createTangMaterialPalette, type ArchMaterialPalette } from '../three/archMaterials';
import {
  buildFoguangTemple,
  wudianRoofY,
  type ArchLayerKey,
  type BuiltArchModel,
} from '../three/buildFoguangTemple';
import {
  buildDougongSpecimen,
  DOUGONG_ROLE_LEGEND,
  DOUGONG_STEPS,
  type BuiltDougongSpecimen,
} from '../three/buildDougongSpecimen';
import { FINE_3D_MODELS } from '../three/fineModelRegistry';

interface ArchStudio3DProps {
  siteId: string;
  onClose: () => void;
}

type LightingPreset = 'afternoon' | 'sunset' | 'maquette';

interface CameraPreset {
  id: string;
  label: string;
  pos: [number, number, number];
  target: [number, number, number];
  explode?: number;
  hideRoof?: boolean;
  hideCeiling?: boolean;
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'hero',
    label: '全景鸟瞰',
    pos: [26.0, 9.6, 27.0],
    target: [0, 6.2, 0],
    explode: 0,
    hideRoof: false,
  },
  {
    id: 'eaves',
    label: '檐下仰望',
    pos: [7.8, 2.7, 17.5],
    target: [0, 7.6, 5.5],
    explode: 0,
    hideRoof: false,
  },
  {
    id: 'dougong',
    label: '七铺作斗拱特写',
    pos: [4.6, 7.2, 13.8],
    target: [2.5, 7.1, 9.4],
    explode: 0,
    hideRoof: false,
  },
  {
    id: 'truss',
    label: '内部月梁与大叉手',
    pos: [19.5, 15.2, 15.5],
    target: [0, 9.2, 0],
    explode: 0.12,
    hideRoof: true,
    hideCeiling: true,
  },
  {
    id: 'interior',
    label: '殿内平闇天花',
    pos: [0, 3.2, 7.6],
    target: [0, 7.4, -2.0],
    explode: 0,
    hideRoof: false,
    hideCeiling: false,
  },
  {
    id: 'chiwei',
    label: '屋脊筒瓦与鸱尾',
    pos: [14.5, 16.8, 7.8],
    target: [6.5, 14.4, 0],
    explode: 0,
    hideRoof: false,
    hideCeiling: false,
  },
  {
    id: 'exploded',
    label: '六层立体拆解',
    pos: [34.0, 23.5, 36.0],
    target: [0, 13.5, 0],
    explode: 1,
    hideRoof: false,
    hideCeiling: false,
  },
];

const LAYER_LABELS: Array<{ key: ArchLayerKey; name: string; tag: string }> = [
  { key: 'roof', name: '举折庑殿顶 · 筒瓦鸱尾', tag: '屋盖层' },
  { key: 'truss', name: '月梁草栿 · 人字大叉手', tag: '梁架层' },
  { key: 'ceiling', name: '唐代平闇格栅 · 佛坛藻井', tag: '天花层' },
  { key: 'dougong', name: '七铺作双抄双下昂斗拱', tag: '铺作层' },
  { key: 'columns', name: '卷杀梭柱 · 版门直棂窗', tag: '柱网层' },
  { key: 'podium', name: '台明踏道 · 柱础与佛坛', tag: '台基层' },
];

export const ArchStudio3D: React.FC<ArchStudio3DProps> = ({ siteId, onClose }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modelRef = useRef<BuiltArchModel | null>(null);
  const specimenRef = useRef<BuiltDougongSpecimen | null>(null);
  const paletteRef = useRef<ArchMaterialPalette | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const lightsRef = useRef<{
    sun?: THREE.DirectionalLight;
    fill?: THREE.DirectionalLight;
    bounce?: THREE.PointLight;
    hemi?: THREE.HemisphereLight;
  }>({});
  const origMaterialsRef = useRef<Map<THREE.Mesh, THREE.Material | THREE.Material[]>>(new Map());

  // Animation refs for smooth camera & exploded-view transitions
  const explodeTargetRef = useRef<number>(0);
  const explodeCurrentRef = useRef<number>(0);
  const specimenExplodeTargetRef = useRef<number>(0.22);
  const specimenExplodeCurrentRef = useRef<number>(0.22);
  const specimenStepRef = useRef<number>(6);
  const studioTabRef = useRef<'hall' | 'dougong'>('hall');
  const camAnimRef = useRef<{
    active: boolean;
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    endTarget: THREE.Vector3;
    t: number;
  } | null>(null);
  const autoRotateRef = useRef<boolean>(false);
  const walkModeRef = useRef<boolean>(false);
  const walkStateRef = useRef({
    yaw: 0,      // 0 = looking north (-Z) straight at the Buddha altar
    pitch: 0.12, // slightly upward to take in statues + coffered ceiling
    dragging: false,
    lastX: 0,
    lastY: 0,
    keys: new Set<string>(),
  });

  const [studioTab, setStudioTab] = useState<'hall' | 'dougong'>('hall');
  const [explodePct, setExplodePct] = useState<number>(0);
  const [specimenStep, setSpecimenStep] = useState<number>(6);
  const [specimenExplodePct, setSpecimenExplodePct] = useState<number>(22);
  const [colorCoded, setColorCoded] = useState<boolean>(true);
  const [showEdges, setShowEdges] = useState<boolean>(true);
  const [playingSteps, setPlayingSteps] = useState<boolean>(false);
  const [activeCam, setActiveCam] = useState<string>('hero');
  const [walkMode, setWalkMode] = useState<boolean>(false);
  const [pointerLocked, setPointerLocked] = useState<boolean>(false);
  const [lighting, setLighting] = useState<LightingPreset>('afternoon');
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [partCount, setPartCount] = useState<number>(0);
  const [layerVis, setLayerVis] = useState<Record<ArchLayerKey, boolean>>({
    podium: true,
    columns: true,
    dougong: true,
    ceiling: true,
    truss: true,
    roof: true,
  });

  const meta = FINE_3D_MODELS[siteId] || FINE_3D_MODELS.foguangsi;

  // Escape key: in walkthrough mode Esc only releases pointer lock (never closes the whole 3D studio!)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (walkModeRef.current || document.pointerLockElement) return;
      onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Initialize Three.js Studio Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#16181d');
    scene.fog = new THREE.FogExp2('#16181d', 0.0085);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.35,
      220
    );
    camera.position.set(26.0, 9.6, 27.0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Physical studio IBL environment so wood, lacquer & gilded bronze gleam naturally
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.55;

    // 3-Point Architectural Daylight + Warm Eave Underside Bounce
    const hemi = new THREE.HemisphereLight('#c8dcff', '#5c4938', 0.62);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#fff0d6', 2.45);
    sun.position.set(26, 32, 24);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 5;
    sun.shadow.camera.far = 95;
    sun.shadow.camera.left = -28;
    sun.shadow.camera.right = 28;
    sun.shadow.camera.top = 24;
    sun.shadow.camera.bottom = -18;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    scene.add(sun);

    const fill = new THREE.DirectionalLight('#9bc2f0', 0.72);
    fill.position.set(-24, 16, -20);
    scene.add(fill);

    // Warm upward stone-podium bounce lights to illuminate the underside of the 4m Tang eaves & 7-puzuo dougong!
    const bounce = new THREE.PointLight('#ffca8a', 2.2, 42, 1.3);
    bounce.position.set(0, 3.8, 13.5);
    scene.add(bounce);

    const bounceLeft = new THREE.PointLight('#ffd29b', 1.4, 34, 1.4);
    bounceLeft.position.set(-12, 4.2, 12.2);
    scene.add(bounceLeft);

    const bounceRight = new THREE.PointLight('#ffd29b', 1.4, 34, 1.4);
    bounceRight.position.set(12, 4.2, 12.2);
    scene.add(bounceRight);

    // Warm sanctuary interior lights illuminating the Tang coffered ceiling (平闇), gilded statues & inner columns!
    const interiorGlow = new THREE.PointLight('#ffd492', 3.4, 30, 1.25);
    interiorGlow.position.set(0, 4.6, 2.2);
    scene.add(interiorGlow);

    const altarLightLeft = new THREE.PointLight('#ffc875', 2.2, 22, 1.3);
    altarLightLeft.position.set(-7.5, 4.8, 1.8);
    scene.add(altarLightLeft);

    const altarLightRight = new THREE.PointLight('#ffc875', 2.2, 22, 1.3);
    altarLightRight.position.set(7.5, 4.8, 1.8);
    scene.add(altarLightRight);

    // Soft attic light above the coffered ceiling so rising into the 草栿 dark attic shows the Tang trusses!
    const atticLight = new THREE.PointLight('#ffdfad', 2.2, 28, 1.3);
    atticLight.position.set(0, 10.6, 0);
    scene.add(atticLight);

    lightsRef.current = { sun, fill, bounce, hemi };

    // Build Foguang Temple Architectural Model + Single 7-Puzuo Dougong Specimen Lab
    const palette = createTangMaterialPalette();
    paletteRef.current = palette;
    const built = buildFoguangTemple(palette);
    modelRef.current = built;
    setPartCount(built.partCount);
    scene.add(built.root);

    const specimen = buildDougongSpecimen();
    specimen.root.visible = false;
    specimen.setColorCoded(true, true);
    specimen.setProgress(6, 0.22);
    specimenRef.current = specimen;
    scene.add(specimen.root);

    // Record original materials for instant Maquette (营造白模) toggle
    origMaterialsRef.current.clear();
    built.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        origMaterialsRef.current.set(m, m.material);
      }
    });

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 6.2, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.minDistance = 4.2;
    controls.maxDistance = 72;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.update();
    controlsRef.current = controls;

    // Cancel camera tween if user grabs the canvas
    const onControlStart = () => {
      camAnimRef.current = null;
    };
    controls.addEventListener('start', onControlStart);

    // First-person indoor walkthrough: native Pointer Lock (keeps cursor locked inside 3D space!) + drag fallback
    const dom = renderer.domElement;
    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === dom;
      setPointerLocked(locked);
      if (!locked) {
        walkStateRef.current.dragging = false;
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!walkModeRef.current) return;
      // Request Pointer Lock on canvas click so cursor stays confined inside the 3D hall
      if (document.pointerLockElement !== dom && dom.requestPointerLock) {
        try {
          const maybePromise = dom.requestPointerLock() as unknown as Promise<void> | undefined;
          maybePromise?.catch?.(() => {});
        } catch {
          // fallback to drag if browser declines pointer lock
        }
      }
      walkStateRef.current.dragging = true;
      walkStateRef.current.lastX = e.clientX;
      walkStateRef.current.lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!walkModeRef.current) return;
      if (document.pointerLockElement === dom) {
        // Locked FPS mouse-look using relative movementX/Y (cursor never leaves 3D canvas!)
        walkStateRef.current.yaw -= e.movementX * 0.0028;
        walkStateRef.current.pitch = Math.max(
          -1.3,
          Math.min(1.42, walkStateRef.current.pitch - e.movementY * 0.0028)
        );
        return;
      }
      if (!walkStateRef.current.dragging) return;
      const dx = e.clientX - walkStateRef.current.lastX;
      const dy = e.clientY - walkStateRef.current.lastY;
      walkStateRef.current.lastX = e.clientX;
      walkStateRef.current.lastY = e.clientY;
      walkStateRef.current.yaw -= dx * 0.0042;
      walkStateRef.current.pitch = Math.max(
        -1.3,
        Math.min(1.42, walkStateRef.current.pitch - dy * 0.0042)
      );
    };
    const onPointerUp = () => {
      walkStateRef.current.dragging = false;
    };
    const onWheelWalk = (e: WheelEvent) => {
      if (!walkModeRef.current) return;
      e.preventDefault();
      // Wheel moves forward/backward smoothly inside the hall for easy trackpad strolling
      const step = -Math.sign(e.deltaY) * 0.75;
      const yaw = walkStateRef.current.yaw;
      camera.position.x = Math.max(-16.0, Math.min(16.0, camera.position.x - Math.sin(yaw) * step));
      camera.position.z = Math.max(-7.8, Math.min(15.0, camera.position.z - Math.cos(yaw) * step));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!walkModeRef.current) return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        e.preventDefault();
        walkStateRef.current.keys.add(k);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      walkStateRef.current.keys.delete(e.key.toLowerCase());
    };

    document.addEventListener('pointerlockchange', onPointerLockChange);
    dom.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheelWalk, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let rafId = 0;
    let lastTime = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Smooth Exploded-View interpolation (Full Hall)
      if (modelRef.current) {
        const diff = explodeTargetRef.current - explodeCurrentRef.current;
        if (Math.abs(diff) > 0.0005) {
          explodeCurrentRef.current += diff * Math.min(1, dt * 7.5);
        } else {
          explodeCurrentRef.current = explodeTargetRef.current;
        }
        const k = explodeCurrentRef.current;
        (Object.keys(modelRef.current.layers) as ArchLayerKey[]).forEach((lk) => {
          modelRef.current!.layers[lk].position.y =
            modelRef.current!.baseOffsets[lk] + modelRef.current!.explodeDistances[lk] * k;
        });
      }

      // Smooth Exploded-View interpolation (Single Dougong Specimen Lab)
      if (specimenRef.current && studioTabRef.current === 'dougong') {
        const sDiff = specimenExplodeTargetRef.current - specimenExplodeCurrentRef.current;
        if (Math.abs(sDiff) > 0.0005) {
          specimenExplodeCurrentRef.current += sDiff * Math.min(1, dt * 8.0);
        } else {
          specimenExplodeCurrentRef.current = specimenExplodeTargetRef.current;
        }
        specimenRef.current.setProgress(specimenStepRef.current, specimenExplodeCurrentRef.current);
      }

      if (walkModeRef.current) {
        // First-Person Indoor Walkthrough update (WASD / Arrow keys + Q/E elevation + 360° look)
        const ws = walkStateRef.current;
        const speed = 5.2 * dt;
        const fwdX = -Math.sin(ws.yaw);
        const fwdZ = -Math.cos(ws.yaw);
        const rightX = Math.cos(ws.yaw);
        const rightZ = -Math.sin(ws.yaw);

        if (ws.keys.has('w') || ws.keys.has('arrowup')) {
          camera.position.x += fwdX * speed;
          camera.position.z += fwdZ * speed;
        }
        if (ws.keys.has('s') || ws.keys.has('arrowdown')) {
          camera.position.x -= fwdX * speed;
          camera.position.z -= fwdZ * speed;
        }
        if (ws.keys.has('a') || ws.keys.has('arrowleft')) {
          camera.position.x -= rightX * speed;
          camera.position.z -= rightZ * speed;
        }
        if (ws.keys.has('d') || ws.keys.has('arrowright')) {
          camera.position.x += rightX * speed;
          camera.position.z += rightZ * speed;
        }
        if (ws.keys.has('e')) {
          camera.position.y += 3.2 * dt;
        }
        if (ws.keys.has('q')) {
          camera.position.y -= 3.2 * dt;
        }

        // Keep explorer smoothly within hall + attic bounds AND strictly below the curved Wudian roof envelope!
        const prevX = camera.position.x;
        const prevZ = camera.position.z;
        const nextX = Math.max(-15.9, Math.min(15.9, prevX));
        const nextZ = Math.max(-7.8, Math.min(16.0, prevZ));
        const inAttic = camera.position.y > 8.15;

        if (inAttic) {
          // Inside the dark attic above 平闇 ceiling: clamp strictly under the concave hip roof slope!
          const atticX = Math.max(-11.2, Math.min(11.2, nextX));
          const atticZ = Math.max(-4.8, Math.min(4.8, nextZ));
          const roofClearY = wudianRoofY(atticX, atticZ) - 1.05;
          camera.position.x = atticX;
          camera.position.z = atticZ;
          camera.position.y = Math.max(8.55, Math.min(roofClearY, camera.position.y));
        } else {
          camera.position.x = nextX;
          camera.position.z = nextZ;
          const maxHallY = nextZ < 8.4 ? 7.45 : 11.5;
          camera.position.y = Math.max(2.3, Math.min(maxHallY, camera.position.y));
        }

        const lookDir = new THREE.Vector3(
          -Math.sin(ws.yaw) * Math.cos(ws.pitch),
          Math.sin(ws.pitch),
          -Math.cos(ws.yaw) * Math.cos(ws.pitch)
        );
        camera.lookAt(camera.position.clone().add(lookDir));
      } else {
        // Smooth Camera Preset Tween (Orbit mode)
        if (camAnimRef.current?.active) {
          const a = camAnimRef.current;
          a.t = Math.min(1, a.t + dt * 1.65);
          const ease = 1 - Math.pow(1 - a.t, 3);
          camera.position.lerpVectors(a.startPos, a.endPos, ease);
          controls.target.lerpVectors(a.startTarget, a.endTarget, ease);
          if (a.t >= 1) camAnimRef.current = null;
        }

        controls.autoRotate = autoRotateRef.current;
        controls.autoRotateSpeed = 0.85;
        controls.update();
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      if (document.pointerLockElement === dom) {
        document.exitPointerLock?.();
      }
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      dom.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheelWalk);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      built.dispose();
      specimen.dispose();
      palette.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      modelRef.current = null;
      specimenRef.current = null;
      paletteRef.current = null;
      controlsRef.current = null;
      cameraRef.current = null;
    };
  }, [siteId]);

  // Sync explode slider -> ref
  useEffect(() => {
    explodeTargetRef.current = explodePct / 100;
  }, [explodePct]);

  // Sync Single Dougong Specimen controls
  useEffect(() => {
    specimenStepRef.current = specimenStep;
    specimenExplodeTargetRef.current = specimenExplodePct / 100;
    specimenRef.current?.setProgress(specimenStep, specimenExplodeCurrentRef.current);
  }, [specimenStep, specimenExplodePct]);

  useEffect(() => {
    specimenRef.current?.setColorCoded(colorCoded, showEdges);
  }, [colorCoded, showEdges]);

  // Auto-play 6-step Dougong assembly demonstration
  useEffect(() => {
    if (!playingSteps || studioTab !== 'dougong') return;
    const timer = window.setInterval(() => {
      setSpecimenStep((prev) => {
        if (prev >= 6) {
          setPlayingSteps(false);
          return 6;
        }
        return prev + 1;
      });
    }, 1200);
    return () => window.clearInterval(timer);
  }, [playingSteps, studioTab]);

  // Switch between Full Hall Mode and Single 7-Puzuo Dougong Specimen Mode
  const switchStudioTab = (nextTab: 'hall' | 'dougong') => {
    studioTabRef.current = nextTab;
    setStudioTab(nextTab);
    setPlayingSteps(false);
    if (modelRef.current) modelRef.current.root.visible = nextTab === 'hall';
    if (specimenRef.current) specimenRef.current.root.visible = nextTab === 'dougong';

    if (nextTab === 'dougong') {
      setWalkMode(false);
      if (cameraRef.current && controlsRef.current) {
        camAnimRef.current = {
          active: true,
          startPos: cameraRef.current.position.clone(),
          endPos: new THREE.Vector3(11.5, 5.4, 14.2),
          startTarget: controlsRef.current.target.clone(),
          endTarget: new THREE.Vector3(0, 3.1, 2.2),
          t: 0,
        };
      }
    } else {
      applyCameraPreset(CAMERA_PRESETS[0]);
    }
  };

  // Sync autoRotate -> ref
  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  // Sync layer visibility -> Three.js layer groups
  useEffect(() => {
    if (!modelRef.current) return;
    (Object.keys(layerVis) as ArchLayerKey[]).forEach((k) => {
      modelRef.current!.layers[k].visible = layerVis[k];
    });
  }, [layerVis]);

  // Sync lighting / Maquette (营造白模) mode
  useEffect(() => {
    const scene = sceneRef.current;
    const palette = paletteRef.current;
    const { sun, fill, bounce, hemi } = lightsRef.current;
    if (!scene || !palette || !sun || !fill || !bounce || !hemi) return;

    if (lighting === 'afternoon') {
      scene.background = new THREE.Color('#161920');
      scene.fog = new THREE.FogExp2('#161920', 0.008);
      sun.color.set('#fff1d6');
      sun.intensity = 2.45;
      sun.position.set(26, 32, 24);
      fill.color.set('#9bc2f0');
      fill.intensity = 0.72;
      bounce.color.set('#ffbe78');
      bounce.intensity = 1.35;
      hemi.intensity = 0.62;
    } else if (lighting === 'sunset') {
      scene.background = new THREE.Color('#1b1412');
      scene.fog = new THREE.FogExp2('#1b1412', 0.0095);
      sun.color.set('#ff9955');
      sun.intensity = 2.95;
      sun.position.set(34, 14, 20);
      fill.color.set('#6d83c4');
      fill.intensity = 0.55;
      bounce.color.set('#ff9248');
      bounce.intensity = 1.65;
      hemi.intensity = 0.48;
    } else {
      // Museum Architectural Plaster Maquette (营造法式白模)
      scene.background = new THREE.Color('#1c1b1a');
      scene.fog = new THREE.FogExp2('#1c1b1a', 0.0075);
      sun.color.set('#fffaf0');
      sun.intensity = 2.2;
      sun.position.set(24, 34, 22);
      fill.color.set('#cad6e8');
      fill.intensity = 0.85;
      bounce.color.set('#fff0dc');
      bounce.intensity = 1.1;
      hemi.intensity = 0.75;
    }

    // Swap materials for Maquette mode vs PBR realism
    origMaterialsRef.current.forEach((origMat, mesh) => {
      if (lighting === 'maquette') {
        mesh.material = palette.clayMaquette;
      } else {
        mesh.material = origMat;
      }
    });
  }, [lighting]);

  const prevWalkModeRef = useRef<boolean>(false);

  // Sync walkMode -> ref + toggle OrbitControls enabled + wider interior FOV
  useEffect(() => {
    const wasWalking = prevWalkModeRef.current;
    prevWalkModeRef.current = walkMode;
    walkModeRef.current = walkMode;
    const controls = controlsRef.current;
    const camera = cameraRef.current;
    if (controls) {
      controls.enabled = !walkMode;
    }
    if (camera) {
      camera.fov = walkMode ? 62 : 36;
      camera.updateProjectionMatrix();
    }
    if (walkMode) {
      camAnimRef.current = null;
      setAutoRotate(false);
    } else if (wasWalking) {
      if (document.pointerLockElement) {
        document.exitPointerLock?.();
      }
      // Only synthesize a fallback target if no camera preset tween is already driving the camera
      if (!camAnimRef.current?.active && camera && controls) {
        controls.target.set(0, 6.2, 0);
        controls.update();
      }
    }
  }, [walkMode]);

  const enterIndoorWalkthrough = (spot: 'hall' | 'attic' = 'hall') => {
    setActiveCam(spot === 'attic' ? 'walk-attic' : 'walk-hall');
    setExplodePct(0);
    setLayerVis({ podium: true, columns: true, dougong: true, ceiling: true, truss: true, roof: true });
    setWalkMode(true);
    const camera = cameraRef.current;
    if (camera) {
      if (spot === 'attic') {
        // Spawn right in the spacious central ridge gallery above the 平闇 ceiling (5m headroom, diagonal view down all 4 人字大叉手!)
        camera.position.set(-4.8, 9.45, 0.85);
        walkStateRef.current.yaw = -1.35;
        walkStateRef.current.pitch = 0.14;
      } else {
        camera.position.set(0, 2.9, 6.4);
        walkStateRef.current.yaw = 0;
        walkStateRef.current.pitch = 0.14;
      }
    }
    // Immediately lock mouse inside the 3D canvas directly inside the user click gesture!
    const canvas = mountRef.current?.querySelector('canvas');
    if (canvas?.requestPointerLock) {
      try {
        const p = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
        p?.catch?.(() => {});
      } catch {
        // user can click canvas again to lock
      }
    }
  };

  const stepWalkPad = (key: string, down: boolean) => {
    if (down) walkStateRef.current.keys.add(key);
    else walkStateRef.current.keys.delete(key);
  };

  const applyCameraPreset = (preset: CameraPreset) => {
    setWalkMode(false);
    setActiveCam(preset.id);
    if (typeof preset.explode === 'number') {
      setExplodePct(Math.round(preset.explode * 100));
    }
    if (typeof preset.hideRoof === 'boolean' || typeof preset.hideCeiling === 'boolean') {
      setLayerVis((prev) => ({
        ...prev,
        roof: typeof preset.hideRoof === 'boolean' ? !preset.hideRoof : prev.roof,
        ceiling: typeof preset.hideCeiling === 'boolean' ? !preset.hideCeiling : true,
      }));
    }
    if (cameraRef.current && controlsRef.current) {
      camAnimRef.current = {
        active: true,
        startPos: cameraRef.current.position.clone(),
        endPos: new THREE.Vector3(...preset.pos),
        startTarget: controlsRef.current.target.clone(),
        endTarget: new THREE.Vector3(...preset.target),
        t: 0,
      };
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-5">
      <div className="relative w-full max-w-[1380px] h-[92vh] rounded-2xl border border-[#d4af73]/35 bg-[#141519] overflow-hidden shadow-2xl flex flex-col">
        {/* Top Studio Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-[#191817]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#f0c059] to-[#b7741c] flex items-center justify-center text-[#181410] shadow shrink-0">
              <Box className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-[#faf3e6] truncate">
                  {meta.title}
                </h2>
                <span className="text-[10.5px] font-mono px-2 py-0.5 rounded-full bg-[#d4af73]/15 text-[#f2ca74] border border-[#d4af73]/35">
                  {partCount.toLocaleString()} 个独立木石构件
                </span>
              </div>
              <p className="text-[11px] text-[#9f9585] truncate">
                {meta.subtitle} · {meta.scaleNote}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Primary Studio Mode Switch: Full Hall vs Single 7-Puzuo Dougong Specimen */}
            <div className="flex items-center gap-0.5 bg-[#11100e] p-1 rounded-lg border border-[#d4af73]/40 text-xs">
              <button
                onClick={() => switchStudioTab('hall')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-semibold transition ${
                  studioTab === 'hall'
                    ? 'bg-[#d4af73] text-[#181410]'
                    : 'text-[#bfb4a2] hover:text-white'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>整殿营造</span>
              </button>
              <button
                onClick={() => switchStudioTab('dougong')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-semibold transition ${
                  studioTab === 'dougong'
                    ? 'bg-gradient-to-r from-[#4ea8de] to-[#34d399] text-[#0d161b]'
                    : 'text-[#a8d6f0] hover:text-white'
                }`}
              >
                <Puzzle className="w-3.5 h-3.5" />
                <span>单朵斗拱拆解专场</span>
              </button>
            </div>

            {/* Lighting / Maquette Switcher */}
            <div className="flex items-center gap-0.5 bg-[#11100e] p-1 rounded-lg border border-white/10 text-[11px]">
              <button
                onClick={() => setLighting('afternoon')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded font-medium transition ${
                  lighting === 'afternoon'
                    ? 'bg-[#d4af73] text-[#181410] font-semibold'
                    : 'text-[#b5aa98] hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>午后暖阳</span>
              </button>
              <button
                onClick={() => setLighting('sunset')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded font-medium transition ${
                  lighting === 'sunset'
                    ? 'bg-[#d4af73] text-[#181410] font-semibold'
                    : 'text-[#b5aa98] hover:text-white'
                }`}
              >
                <Sunset className="w-3.5 h-3.5" />
                <span>夕照余晖</span>
              </button>
              <button
                onClick={() => setLighting('maquette')}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded font-medium transition ${
                  lighting === 'maquette'
                    ? 'bg-[#d4af73] text-[#181410] font-semibold'
                    : 'text-[#b5aa98] hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>营造白模</span>
              </button>
            </div>

            <button
              onClick={() => setAutoRotate((r) => !r)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition ${
                autoRotate
                  ? 'bg-[#d4af73]/20 border-[#d4af73] text-[#f5d284]'
                  : 'bg-[#1f1d1a] border-white/10 text-[#d4cab8] hover:text-white'
              }`}
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <RotateCw className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{autoRotate ? '暂停旋转' : '展台旋转'}</span>
            </button>

            <button
              onClick={onClose}
              title="退出 3D 营造工坊 (Esc)"
              className="p-1.5 rounded-lg bg-white/8 hover:bg-white/18 text-[#efe7da] transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Studio Body: Left 3D Canvas + Right Disassembly & Dossier Sidebar */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          {/* 3D WebGL Canvas */}
          <div className="lg:col-span-8 xl:col-span-9 relative min-h-[360px] bg-[#14161b]">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

            {/* Top-Left Camera Presets (Full Hall) OR Specimen Display Toggles (Dougong Lab) */}
            {studioTab === 'hall' ? (
              <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 max-w-[calc(100%-24px)]">
                <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-black/75 backdrop-blur-md border border-white/10 text-[11px] flex-wrap">
                  <button
                    onClick={() => enterIndoorWalkthrough('hall')}
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md font-bold transition ${
                      walkMode && activeCam === 'walk-hall'
                        ? 'bg-[#34d399] text-[#0d1c15]'
                        : 'bg-[#173d2e] hover:bg-[#1f523e] text-[#6ee7b7] border border-[#34d399]/50'
                    }`}
                  >
                    <Footprints className="w-3 h-3" />
                    <span>进殿漫游</span>
                  </button>
                  <button
                    onClick={() => enterIndoorWalkthrough('attic')}
                    title="升上天花板暗阁，像梁思成一样近距离巡查草栿与人字大叉手"
                    className={`px-2 py-0.5 rounded-md font-semibold transition ${
                      walkMode && activeCam === 'walk-attic'
                        ? 'bg-[#f0c059] text-[#181410]'
                        : 'bg-white/10 text-[#f3d182] hover:bg-white/18'
                    }`}
                  >
                    钻天花暗阁
                  </button>
                  <span className="w-px h-3.5 bg-white/15 mx-0.5" />
                  <Camera className="w-3.5 h-3.5 text-[#f0c568] mr-0.5" />
                  {CAMERA_PRESETS.map((cp) => (
                    <button
                      key={cp.id}
                      onClick={() => applyCameraPreset(cp)}
                      className={`px-2 py-0.5 rounded-md font-medium transition ${
                        !walkMode && activeCam === cp.id
                          ? 'bg-[#d4af73] text-[#181410] font-semibold'
                          : 'bg-white/8 text-[#ded4c3] hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      {cp.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 max-w-[calc(100%-24px)]">
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black/78 backdrop-blur-md border border-[#4ea8de]/35 text-[11px] flex-wrap">
                  <button
                    onClick={() => setColorCoded((c) => !c)}
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md font-semibold transition ${
                      colorCoded
                        ? 'bg-[#4ea8de] text-[#0c1620]'
                        : 'bg-white/10 text-[#e4dac8] hover:bg-white/18'
                    }`}
                  >
                    <Palette className="w-3 h-3" />
                    <span>{colorCoded ? '结构分色：开' : '真实朱漆木色'}</span>
                  </button>
                  <button
                    onClick={() => setShowEdges((e) => !e)}
                    className={`px-2.5 py-0.5 rounded-md font-semibold transition ${
                      showEdges
                        ? 'bg-[#d4af73] text-[#181410]'
                        : 'bg-white/10 text-[#e4dac8] hover:bg-white/18'
                    }`}
                  >
                    {showEdges ? '建筑勾边：开' : '建筑勾边：关'}
                  </button>
                  <button
                    onClick={() => {
                      if (playingSteps) {
                        setPlayingSteps(false);
                      } else {
                        setSpecimenStep(1);
                        setSpecimenExplodePct(18);
                        setPlayingSteps(true);
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#173d2e] hover:bg-[#1f523e] border border-[#34d399]/50 text-[#6ee7b7] font-semibold transition"
                  >
                    {playingSteps ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{playingSteps ? '暂停演示' : '自动演示 6 步搭积木'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Center Crosshair Dot + Lock Status Banner in Walkthrough Mode */}
            {walkMode && (
              <>
                {pointerLocked && (
                  <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#f5d284]/80 ring-2 ring-black/50" />
                  </div>
                )}
                <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-[#34d399]/40 text-[11px] text-[#a7f3d0] whitespace-nowrap shadow-lg">
                  {pointerLocked
                    ? '鼠标已锁定在殿内 · 移动鼠标 360° 环视 · WASD 行走 · E/Q 升降 · 按 Esc 释放鼠标'
                    : '点击画面任意位置即可锁定鼠标 · 移动即可 360° 自由环视'}
                </div>
              </>
            )}

            {/* On-Screen Walkthrough Controls when Inside the Hall */}
            {walkMode && (
              <div className="absolute bottom-16 left-3 z-10 flex items-center gap-2 px-3 py-2 rounded-xl bg-black/80 backdrop-blur-md border border-[#34d399]/40 text-[11px] text-[#d9f3e7] shadow-xl">
                <div className="grid grid-cols-3 gap-1">
                  <span />
                  <button
                    onPointerDown={() => stepWalkPad('w', true)}
                    onPointerUp={() => stepWalkPad('w', false)}
                    onPointerLeave={() => stepWalkPad('w', false)}
                    className="p-1.5 rounded bg-white/10 hover:bg-white/20 active:bg-[#34d399]/40"
                    title="前进 (W)"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <span />
                  <button
                    onPointerDown={() => stepWalkPad('a', true)}
                    onPointerUp={() => stepWalkPad('a', false)}
                    onPointerLeave={() => stepWalkPad('a', false)}
                    className="p-1.5 rounded bg-white/10 hover:bg-white/20 active:bg-[#34d399]/40"
                    title="左移 (A)"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onPointerDown={() => stepWalkPad('s', true)}
                    onPointerUp={() => stepWalkPad('s', false)}
                    onPointerLeave={() => stepWalkPad('s', false)}
                    className="p-1.5 rounded bg-white/10 hover:bg-white/20 active:bg-[#34d399]/40"
                    title="后退 (S)"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onPointerDown={() => stepWalkPad('d', true)}
                    onPointerUp={() => stepWalkPad('d', false)}
                    onPointerLeave={() => stepWalkPad('d', false)}
                    className="p-1.5 rounded bg-white/10 hover:bg-white/20 active:bg-[#34d399]/40"
                    title="右移 (D)"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    onPointerDown={() => stepWalkPad('e', true)}
                    onPointerUp={() => stepWalkPad('e', false)}
                    onPointerLeave={() => stepWalkPad('e', false)}
                    className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-white/10 hover:bg-white/20 active:bg-[#f0c059]/40 text-[#f4d484]"
                    title="升高视角 (E)"
                  >
                    <ChevronUp className="w-3 h-3" />
                    <span>升高</span>
                  </button>
                  <button
                    onPointerDown={() => stepWalkPad('q', true)}
                    onPointerUp={() => stepWalkPad('q', false)}
                    onPointerLeave={() => stepWalkPad('q', false)}
                    className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-white/10 hover:bg-white/20 active:bg-[#f0c059]/40 text-[#f4d484]"
                    title="降低视角 (Q)"
                  >
                    <ChevronDown className="w-3 h-3" />
                    <span>降低</span>
                  </button>
                </div>
                <div className="hidden sm:block pl-2 border-l border-white/15 leading-snug text-[10.5px] text-[#b9d9ca]">
                  <div>左键拖拽：360° 环视 / 抬头看藻井</div>
                  <div>WASD / 滚轮：殿内走动 · E/Q 升降</div>
                </div>
                <button
                  onClick={() => applyCameraPreset(CAMERA_PRESETS[0])}
                  className="ml-1 px-2 py-1 rounded-lg bg-white/12 hover:bg-white/22 text-white font-semibold"
                >
                  退出漫游
                </button>
              </div>
            )}

            {/* Bottom Interactive Exploded-View Slider (Full Hall OR Single Dougong) */}
            {studioTab === 'hall' ? (
              <div className="absolute bottom-3 inset-x-3 z-10 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-black/78 backdrop-blur-md border border-[#d4af73]/30">
                <div className="flex items-center gap-3 flex-1 min-w-[220px]">
                  <Layers className="w-4 h-4 text-[#f0c568] shrink-0" />
                  <span className="text-xs font-semibold text-[#f4ecde] shrink-0">六层爆炸拆解</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={explodePct}
                    onChange={(e) => setExplodePct(Number(e.target.value))}
                    className="flex-1 accent-[#d4af73] cursor-pointer"
                  />
                  <span className="font-mono text-xs text-[#f2ca74] w-9 text-right">
                    {explodePct}%
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-[11px]">
                  <button
                    onClick={() => setExplodePct(explodePct > 50 ? 0 : 100)}
                    className="px-2.5 py-1 rounded-lg bg-[#d4af73]/20 hover:bg-[#d4af73]/30 border border-[#d4af73]/45 text-[#f7d88f] font-semibold transition"
                  >
                    {explodePct > 50 ? '一键合拢' : '一键分层展开'}
                  </button>
                  <span className="hidden md:inline text-[#9b9181] ml-1">
                    左键旋转 · 右键平移 · 滚轮推近看斗拱
                  </span>
                </div>
              </div>
            ) : (
              <div className="absolute bottom-3 inset-x-3 z-10 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-black/82 backdrop-blur-md border border-[#4ea8de]/40">
                <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                  <Layers className="w-4 h-4 text-[#4ea8de] shrink-0" />
                  <span className="text-xs font-semibold text-[#eef6fc] shrink-0">三维爆炸间距</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={specimenExplodePct}
                    onChange={(e) => setSpecimenExplodePct(Number(e.target.value))}
                    className="flex-1 accent-[#4ea8de] cursor-pointer"
                  />
                  <span className="font-mono text-xs text-[#7dd3fc] w-9 text-right">
                    {specimenExplodePct}%
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px]">
                  <span className="text-[#9fb3c8] mr-1">逐层搭建:</span>
                  {[1, 2, 3, 4, 5, 6].map((st) => (
                    <button
                      key={st}
                      onClick={() => {
                        setPlayingSteps(false);
                        setSpecimenStep(st);
                      }}
                      className={`w-6 h-6 rounded-md font-mono font-bold transition ${
                        specimenStep === st
                          ? 'bg-[#4ea8de] text-[#0b1622]'
                          : st < specimenStep
                            ? 'bg-white/15 text-[#dbeafe]'
                            : 'bg-white/5 text-[#7d8a99] hover:bg-white/12'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                  <button
                    onClick={() => setSpecimenExplodePct(specimenExplodePct > 45 ? 0 : 75)}
                    className="ml-1 px-2.5 py-1 rounded-lg bg-[#4ea8de]/20 hover:bg-[#4ea8de]/30 border border-[#4ea8de]/45 text-[#93d5fa] font-semibold transition"
                  >
                    {specimenExplodePct > 45 ? '合拢咬合' : '三维拆散'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Hall Layers OR Single Dougong Color Legend & 6-Step Assembly Guide */}
          <aside className="lg:col-span-4 xl:col-span-3 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#181614] p-4 overflow-y-auto space-y-4">
            {studioTab === 'hall' ? (
              <>
                {/* Layer Visibility Toggles */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#e7c47d] uppercase tracking-wider">
                      大木作结构图层（可单独显隐）
                    </h3>
                    <button
                      onClick={() =>
                        setLayerVis({
                          podium: true,
                          columns: true,
                          dougong: true,
                          ceiling: true,
                          truss: true,
                          roof: true,
                        })
                      }
                      className="text-[11px] text-[#a79c8a] hover:text-white"
                    >
                      全部显示
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {LAYER_LABELS.map((item) => {
                      const visible = layerVis[item.key];
                      return (
                        <button
                          key={item.key}
                          onClick={() =>
                            setLayerVis((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                          }
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition ${
                            visible
                              ? 'bg-[#221f1b] border-[#d4af73]/35 text-[#f4ecde]'
                              : 'bg-[#151412] border-white/6 text-[#787064]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                                  visible
                                    ? 'bg-[#d4af73]/18 text-[#f2c86b]'
                                    : 'bg-white/5 text-[#6d665b]'
                                }`}
                              >
                                {item.tag}
                              </span>
                              <span className="text-xs font-semibold truncate">{item.name}</span>
                            </div>
                          </div>
                          {visible ? (
                            <Eye className="w-3.5 h-3.5 text-[#34d399] shrink-0" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-[#6d665b] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Architectural Study Notes */}
                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <h3 className="text-xs font-bold text-[#e7c47d] uppercase tracking-wider">
                    营造法式 · 逐层看点解读
                  </h3>
                  <div className="space-y-2">
                    {meta.architecturalNotes.map((note) => (
                      <div
                        key={note.layer}
                        className="p-2.5 rounded-xl bg-[#131210] border border-white/8 space-y-1"
                      >
                        <div className="text-xs font-bold text-[#f2e8d6]">{note.title}</div>
                        <p className="text-[11px] leading-relaxed text-[#b2a796]">{note.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Structural Color-Coding Legend */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-[#7dd3fc] uppercase tracking-wider">
                    七铺作构件结构分色图例
                  </h3>
                  <div className="space-y-1.5 rounded-xl bg-[#131210] border border-white/10 p-3">
                    {DOUGONG_ROLE_LEGEND.map((it) => (
                      <div key={it.role} className="flex items-center gap-2 text-xs text-[#e8dfd0]">
                        <span
                          className="w-3 h-3 rounded-sm shrink-0 border border-black/40"
                          style={{ backgroundColor: it.color }}
                        />
                        <span>{it.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6-Step Interactive Assembly Guide */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#e7c47d] uppercase tracking-wider">
                      六步榫卯组装（点击跳至该层）
                    </h3>
                    <span className="text-[11px] font-mono text-[#7dd3fc]">{specimenStep} / 6</span>
                  </div>
                  <div className="space-y-1.5">
                    {DOUGONG_STEPS.map((st) => {
                      const active = specimenStep === st.step;
                      const builtYet = st.step <= specimenStep;
                      return (
                        <button
                          key={st.step}
                          onClick={() => {
                            setPlayingSteps(false);
                            setSpecimenStep(st.step);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border transition space-y-1 ${
                            active
                              ? 'bg-[#1c2633] border-[#4ea8de] shadow-md'
                              : builtYet
                                ? 'bg-[#161513] border-white/10 hover:border-[#4ea8de]/45'
                                : 'bg-[#121110] border-white/5 opacity-55 hover:opacity-90'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#f6efe2]">{st.title}</span>
                          </div>
                          <div className="text-[10.5px] font-mono text-[#7dd3fc]">{st.parts}</div>
                          <p className="text-[11px] leading-relaxed text-[#b6ab9a]">{st.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};
