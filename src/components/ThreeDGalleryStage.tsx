import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowLeft, ArrowRight, Pause, Play, ArrowUpRight, Box, Maximize2, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { StudioButton } from './StudioButton';

export interface ThreeDGalleryItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  imageUrl: string;
  accentColor?: string;
}

interface ThreeDGalleryStageProps {
  items: ThreeDGalleryItem[];
  heading?: string;
  eyebrow?: string;
  autoAdvanceMs?: number;
  enableGlobalKeyboard?: boolean;
  heightClass?: string;
  onSelectItem?: (item: ThreeDGalleryItem, index: number) => void;
  actionLabel?: string;
  headerControlsSlot?: React.ReactNode;
}

function buildProceduralFallbackTexture(
  title: string,
  subtitle: string,
  category: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 1024, 1280);
    grad.addColorStop(0, '#181b22');
    grad.addColorStop(1, '#262b36');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1280);

    ctx.strokeStyle = accentHex || '#D8C7A5';
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, 928, 1184);

    ctx.fillStyle = accentHex || '#D8C7A5';
    ctx.font = '600 30px monospace';
    ctx.fillText((category || 'ZYNTHE STUDIO').toUpperCase(), 96, 150);

    ctx.fillStyle = '#FAF8F5';
    ctx.font = '400 76px Georgia, serif';
    const words = (title || 'Zynthe Studio').split(' ');
    let y = 560;
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 820) {
        ctx.fillText(line, 96, y);
        y += 92;
        line = w;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 96, y);

    ctx.fillStyle = '#D5D8E0';
    ctx.font = '300 32px sans-serif';
    ctx.fillText((subtitle || '').slice(0, 48), 96, y + 84);

    ctx.fillStyle = accentHex || '#D8C7A5';
    ctx.font = '500 24px monospace';
    ctx.fillText('ZYNTHE DESIGNERS & STUDIOS', 96, 1150);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildPlaqueTexture(title: string, subtitle: string, isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = isDark ? '#14171E' : '#FFFFFF';
    ctx.fillRect(0, 0, 768, 160);
    ctx.strokeStyle = isDark ? '#D8C7A5' : '#A58B55';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 760, 152);

    ctx.fillStyle = isDark ? '#D8C7A5' : '#8C6E33';
    ctx.font = '600 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText((subtitle || 'ZYNTHE STUDIO').toUpperCase().slice(0, 32), 384, 54);

    ctx.fillStyle = isDark ? '#FAF8F5' : '#14171A';
    ctx.font = '600 40px Georgia, serif';
    ctx.fillText((title || 'Project').slice(0, 24), 384, 116);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

type StageMode = 'single' | 'cassette' | 'turntable';

export const ThreeDGalleryStage: React.FC<ThreeDGalleryStageProps> = ({
  items,
  heading = 'Interactive 3D Gallery',
  eyebrow = 'ARCHITECTURAL 3D SHOWCASE',
  enableGlobalKeyboard = false,
  heightClass = 'h-[340px] sm:h-[520px] lg:h-[580px]',
  onSelectItem,
  actionLabel = 'Open',
  headerControlsSlot,
}) => {
  const { isDark } = useTheme();
  const mountRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const safeCount = items.length;
  const mode: StageMode = safeCount <= 1 ? 'single' : safeCount <= 3 ? 'cassette' : 'turntable';

  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isHoveredOnArt, setIsHoveredOnArt] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const isAutoPlayingRef = useRef(true);
  isAutoPlayingRef.current = isAutoPlaying;

  const onSelectItemRef = useRef(onSelectItem);
  onSelectItemRef.current = onSelectItem;

  const itemsRef = useRef(items);
  itemsRef.current = items;

  // Shared animation progress / angle refs
  const turntableAngleRef = useRef(0);
  const snapTargetAngleRef = useRef<number | null>(null);
  const cassetteFlowRef = useRef(0);
  const cassetteTargetRef = useRef<number | null>(null);
  const singleHoverTiltRef = useRef({ x: 0, y: 0 });

  const isDraggingRef = useRef(false);
  const pointerDownPosRef = useRef({ x: 0, y: 0 });
  const totalDragDistRef = useRef(0);
  const lastPointerXRef = useRef(0);
  const lastRaycastHoverTimeRef = useRef(0);

  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseVecRef = useRef(new THREE.Vector2());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const clickablesRef = useRef<THREE.Object3D[]>([]);

  const activeItem = items[activeIndex] || items[0];

  const openPickedItem = useCallback(
    (idx: number) => {
      const currentItems = itemsRef.current;
      if (!currentItems || currentItems.length === 0) return;
      const bounded = ((idx % currentItems.length) + currentItems.length) % currentItems.length;
      const picked = currentItems[bounded];
      if (onSelectItemRef.current) {
        onSelectItemRef.current(picked, bounded);
      } else {
        setLightboxIdx(bounded);
      }
    },
    []
  );

  const focusIndex = useCallback(
    (idx: number) => {
      if (safeCount === 0) return;
      const bounded = ((idx % safeCount) + safeCount) % safeCount;
      setActiveIndex(bounded);

      if (safeCount >= 4) {
        const desiredBase = -bounded * ((Math.PI * 2) / safeCount);
        const current = turntableAngleRef.current;
        const twoPi = Math.PI * 2;
        const diff = ((desiredBase - current) % twoPi + twoPi * 1.5) % twoPi - Math.PI;
        snapTargetAngleRef.current = current + diff;
      } else if (safeCount >= 2) {
        // Step cassette flow to the nearest occurrence of bounded mod safeCount
        const current = cassetteFlowRef.current;
        const currentMod = ((current % safeCount) + safeCount) % safeCount;
        let delta = bounded - currentMod;
        if (delta > safeCount / 2) delta -= safeCount;
        if (delta < -safeCount / 2) delta += safeCount;
        cassetteTargetRef.current = current + delta;
      }
    },
    [safeCount]
  );

  const goNext = useCallback(() => {
    if (safeCount <= 1) return;
    if (safeCount <= 3) {
      const current = Math.round(cassetteFlowRef.current);
      cassetteTargetRef.current = current + 1;
      setActiveIndex(((current + 1) % safeCount + safeCount) % safeCount);
    } else {
      focusIndex((activeIndex + 1) % safeCount);
    }
  }, [safeCount, activeIndex, focusIndex]);

  const goPrev = useCallback(() => {
    if (safeCount <= 1) return;
    if (safeCount <= 3) {
      const current = Math.round(cassetteFlowRef.current);
      cassetteTargetRef.current = current - 1;
      setActiveIndex(((current - 1) % safeCount + safeCount) % safeCount);
    } else {
      focusIndex((activeIndex - 1 + safeCount) % safeCount);
    }
  }, [safeCount, activeIndex, focusIndex]);

  useEffect(() => {
    setActiveIndex(0);
    setLightboxIdx(null);
    turntableAngleRef.current = 0;
    snapTargetAngleRef.current = null;
    cassetteFlowRef.current = 0;
    cassetteTargetRef.current = null;
  }, [items]);

  // Keyboard navigation (Left/Right arrows + Escape for lightbox)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxIdx !== null) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setLightboxIdx(null);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setLightboxIdx((prev) => (prev !== null ? (prev + 1) % safeCount : null));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setLightboxIdx((prev) => (prev !== null ? (prev - 1 + safeCount) % safeCount : null));
        }
        return;
      }

      if (safeCount <= 1) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      const isFocusedInside = stageRef.current?.contains(document.activeElement);
      if (!enableGlobalKeyboard && !isFocusedInside) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enableGlobalKeyboard, goNext, goPrev, safeCount, lightboxIdx]);

  // Main Three.js WebGL Stage (Adaptive: Static 1-Pic Pedestal / 2-3 Pic Cassette Waterfall / Revolving Table)
  useEffect(() => {
    const container = mountRef.current;
    if (!container || items.length === 0) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let frameId = 0;
    let disposed = false;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    rendererRef.current = renderer;
    const canvas = renderer.domElement;
    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 900;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const bgHex = isDark ? 0x0e1015 : 0xf6f2ea;
    scene.background = new THREE.Color(bgHex);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    cameraRef.current = camera;

    if (mode === 'single') {
      camera.position.set(0, 1.38, 6.2);
      camera.lookAt(0, 0.92, 0);
    } else if (mode === 'cassette') {
      camera.position.set(0, 2.25, 7.6);
      camera.lookAt(0, 1.1, -0.6);
    } else {
      const camZ = safeCount >= 10 ? 12.2 : safeCount >= 7 ? 10.6 : 9.4;
      const camY = safeCount >= 10 ? 2.75 : 2.35;
      camera.position.set(0, camY, camZ);
      camera.lookAt(0, 1.0, 0);
    }

    const ambientLight = new THREE.AmbientLight(0xffffff, isDark ? 0.95 : 1.15);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    keyLight.position.set(5, 9, 8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 30;
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 8;
      keyLight.shadow.camera.bottom = -6;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeef3ff, 1.0);
    fillLight.position.set(-6, 5, 4);
    scene.add(fillLight);

    const disposables: Array<{ dispose: () => void }> = [envTarget];
    const clickableMeshes: THREE.Object3D[] = [];
    clickablesRef.current = clickableMeshes;

    // Gallery Floor
    const floorGeo = new THREE.CircleGeometry(22, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x101218 : 0xebe4d6,
      roughness: 0.72,
      metalness: 0.12,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.82;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);
    disposables.push(floorGeo, floorMat);

    // Shared Sculpted Frame Materials & Geometries (6-part composite pedestals)
    const brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8c7a5,
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 0.4,
    });
    const stoneMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x202430 : 0xe9e1d2,
      roughness: 0.6,
      metalness: 0.15,
    });
    const frameBackMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x12151b : 0x272b34,
      roughness: 0.4,
      metalness: 0.4,
    });

    const plinthBaseGeo = new THREE.BoxGeometry(2.15, 0.18, 0.86);
    const plinthStepGeo = new THREE.BoxGeometry(1.9, 0.12, 0.68);
    const slabBackGeo = new THREE.BoxGeometry(2.08, 2.62, 0.12);
    const frameBarHGeo = new THREE.BoxGeometry(2.18, 0.065, 0.16);
    const frameBarVGeo = new THREE.BoxGeometry(0.065, 2.62, 0.16);
    const crestGeo = new THREE.OctahedronGeometry(0.095, 0);
    const artworkPlaneGeo = new THREE.PlaneGeometry(1.92, 2.44);
    const plaqueGeo = new THREE.PlaneGeometry(1.66, 0.34);

    disposables.push(
      brassMat,
      stoneMat,
      frameBackMat,
      plinthBaseGeo,
      plinthStepGeo,
      slabBackGeo,
      frameBarHGeo,
      frameBarVGeo,
      crestGeo,
      artworkPlaneGeo,
      plaqueGeo
    );

    const textureLoader = new THREE.TextureLoader();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Helper: preload one material per unique item index
    const loadedArtTextures: Array<THREE.Texture | null> = new Array(items.length).fill(null);
    const fallbackArtTextures: THREE.CanvasTexture[] = items.map((item) => {
      const f = buildProceduralFallbackTexture(
        item.title,
        item.subtitle,
        item.category,
        item.accentColor || '#D8C7A5'
      );
      f.anisotropy = maxAniso;
      disposables.push(f);
      return f;
    });
    const plaqueTextures: THREE.CanvasTexture[] = items.map((item) => {
      const p = buildPlaqueTexture(item.title, item.category, isDark);
      p.anisotropy = maxAniso;
      disposables.push(p);
      return p;
    });

    const artMaterialsPerSlot: Array<{ itemIdx: number; mat: THREE.MeshBasicMaterial }> = [];

    items.forEach((item, idx) => {
      if (!item.imageUrl) return;
      textureLoader.load(
        item.imageUrl,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = maxAniso;
          loadedArtTextures[idx] = tex;
          disposables.push(tex);
          artMaterialsPerSlot.forEach((entry) => {
            if (entry.itemIdx === idx) {
              entry.mat.map = tex;
              entry.mat.needsUpdate = true;
            }
          });
        },
        undefined,
        () => {
          // Keep procedural fallback texture
        }
      );
    });

    const buildArtworkMonolith = (itemIdx: number, includePlinth: boolean) => {
      const monolith = new THREE.Group();

      if (includePlinth) {
        const plinthBase = new THREE.Mesh(plinthBaseGeo, stoneMat);
        plinthBase.position.y = -0.49;
        plinthBase.castShadow = true;
        plinthBase.receiveShadow = true;
        monolith.add(plinthBase);

        const plinthStep = new THREE.Mesh(plinthStepGeo, brassMat);
        plinthStep.position.y = -0.34;
        monolith.add(plinthStep);

        const plaqueMat = new THREE.MeshBasicMaterial({
          map: plaqueTextures[itemIdx],
          toneMapped: false,
          transparent: true,
        });
        const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
        plaqueMesh.position.set(0, -0.43, 0.44);
        plaqueMesh.rotation.x = -0.2;
        plaqueMesh.userData.itemIdx = itemIdx;
        clickableMeshes.push(plaqueMesh);
        monolith.add(plaqueMesh);
        disposables.push(plaqueMat);
      }

      const frameGroup = new THREE.Group();
      frameGroup.position.set(0, 1.06, 0);
      frameGroup.rotation.x = -0.05;
      monolith.add(frameGroup);

      const slabBack = new THREE.Mesh(slabBackGeo, frameBackMat);
      slabBack.castShadow = true;
      slabBack.userData.itemIdx = itemIdx;
      frameGroup.add(slabBack);

      const topRail = new THREE.Mesh(frameBarHGeo, brassMat);
      topRail.position.y = 1.32;
      const botRail = new THREE.Mesh(frameBarHGeo, brassMat);
      botRail.position.y = -1.32;
      const leftRail = new THREE.Mesh(frameBarVGeo, brassMat);
      leftRail.position.x = -1.05;
      const rightRail = new THREE.Mesh(frameBarVGeo, brassMat);
      rightRail.position.x = 1.05;
      frameGroup.add(topRail, botRail, leftRail, rightRail);

      const artMat = new THREE.MeshBasicMaterial({
        map: loadedArtTextures[itemIdx] || fallbackArtTextures[itemIdx],
        toneMapped: false,
        transparent: true,
      });
      artMaterialsPerSlot.push({ itemIdx, mat: artMat });
      disposables.push(artMat);

      const artPlane = new THREE.Mesh(artworkPlaneGeo, artMat);
      artPlane.position.z = 0.068;
      artPlane.userData.itemIdx = itemIdx;
      clickableMeshes.push(artPlane);
      frameGroup.add(artPlane);

      const crest = new THREE.Mesh(crestGeo, brassMat);
      crest.position.set(0, 2.58, 0.04);
      monolith.add(crest);

      return { monolith, crest, artMat, slabBack };
    };

    // Scene state variables per mode
    let singlePedestalGroup: THREE.Group | null = null;
    let singleCrest: THREE.Mesh | null = null;

    const cassetteSlots: Array<{
      slotIdx: number;
      itemIdx: number;
      side: number;
      group: THREE.Group;
      crest: THREE.Mesh;
      artMat: THREE.MeshBasicMaterial;
    }> = [];

    let turntableGroup: THREE.Group | null = null;
    let centerCrown: THREE.Mesh | null = null;
    const turntableStructures: Array<{ crest: THREE.Mesh; group: THREE.Group }> = [];
    const turntableCount = Math.max(items.length, 1);

    if (mode === 'single') {
      // =========================================================================
      // MODE 1: STATIC 3D SCULPTED PEDESTAL (e.g., Muse Beauty London - 1 Photo)
      // Zero rotation; timeless architectural framing + hover parallax depth
      // =========================================================================
      const baseRingGeo = new THREE.CylinderGeometry(1.75, 1.92, 0.24, 64);
      const brassCollarGeo = new THREE.TorusGeometry(1.76, 0.042, 16, 80);
      const baseDisc = new THREE.Mesh(baseRingGeo, stoneMat);
      baseDisc.position.y = -0.7;
      baseDisc.receiveShadow = true;
      baseDisc.castShadow = true;
      scene.add(baseDisc);

      const brassCollar = new THREE.Mesh(brassCollarGeo, brassMat);
      brassCollar.rotation.x = Math.PI / 2;
      brassCollar.position.y = -0.58;
      scene.add(brassCollar);
      disposables.push(baseRingGeo, brassCollarGeo);

      const built = buildArtworkMonolith(0, true);
      built.monolith.rotation.y = -0.14;
      scene.add(built.monolith);
      singlePedestalGroup = built.monolith;
      singleCrest = built.crest;
    } else if (mode === 'cassette') {
      // =========================================================================
      // MODE 2: CONTINUOUS LEFT-RIGHT 3D CASSETTE WATERFALL (2-3 Photos)
      // 6 cyclic cassette slots falling back to back (after pic 3 comes pic 1 again!)
      // Alternates right (+1) and left (-1) continuously without ever breaking parity
      // =========================================================================
      const runnerGeo = new THREE.BoxGeometry(6.8, 0.22, 13.5);
      const runnerMesh = new THREE.Mesh(runnerGeo, stoneMat);
      runnerMesh.position.set(0, -0.71, -1.6);
      runnerMesh.receiveShadow = true;
      scene.add(runnerMesh);

      const railGeo = new THREE.BoxGeometry(0.06, 0.08, 13.5);
      const leftGuide = new THREE.Mesh(railGeo, brassMat);
      leftGuide.position.set(-3.4, -0.58, -1.6);
      const rightGuide = new THREE.Mesh(railGeo, brassMat);
      rightGuide.position.set(3.4, -0.58, -1.6);
      scene.add(leftGuide, rightGuide);
      disposables.push(runnerGeo, railGeo);

      const SLOT_COUNT = 6;
      for (let k = 0; k < SLOT_COUNT; k++) {
        const itemIdx = k % items.length;
        const side = k % 2 === 0 ? 1 : -1;
        const built = buildArtworkMonolith(itemIdx, true);
        scene.add(built.monolith);
        cassetteSlots.push({
          slotIdx: k,
          itemIdx,
          side,
          group: built.monolith,
          crest: built.crest,
          artMat: built.artMat,
        });
      }
    } else {
      // =========================================================================
      // MODE 3: REVOLVING 3D CIRCULAR EXHIBITION TABLE (4+ Photos — all home pics)
      // =========================================================================
      turntableGroup = new THREE.Group();
      scene.add(turntableGroup);

      const tableRadius =
        turntableCount <= 5
          ? 3.15
          : turntableCount <= 8
          ? 4.05
          : turntableCount <= 11
          ? 4.85
          : 5.55;

      const tableDiscGeo = new THREE.CylinderGeometry(tableRadius + 1.2, tableRadius + 1.38, 0.24, 72);
      const tableDiscMat = new THREE.MeshStandardMaterial({
        color: isDark ? 0x181c25 : 0xfaf7f2,
        roughness: 0.55,
        metalness: 0.18,
      });
      const tableDisc = new THREE.Mesh(tableDiscGeo, tableDiscMat);
      tableDisc.position.y = -0.7;
      tableDisc.receiveShadow = true;
      tableDisc.castShadow = true;
      turntableGroup.add(tableDisc);
      disposables.push(tableDiscGeo, tableDiscMat);

      const rimTorusGeo = new THREE.TorusGeometry(tableRadius + 1.22, 0.048, 16, 96);
      const rimTorus = new THREE.Mesh(rimTorusGeo, brassMat);
      rimTorus.rotation.x = Math.PI / 2;
      rimTorus.position.y = -0.58;
      turntableGroup.add(rimTorus);
      disposables.push(rimTorusGeo);

      const centerColumnGeo = new THREE.CylinderGeometry(0.45, 0.65, 2.2, 32);
      const centerMat = new THREE.MeshStandardMaterial({
        color: isDark ? 0x1f2430 : 0xe3dac9,
        roughness: 0.45,
        metalness: 0.35,
      });
      const centerColumn = new THREE.Mesh(centerColumnGeo, centerMat);
      centerColumn.position.y = 0.52;
      centerColumn.castShadow = true;
      turntableGroup.add(centerColumn);

      const centerCrownGeo = new THREE.OctahedronGeometry(0.34, 0);
      centerCrown = new THREE.Mesh(centerCrownGeo, brassMat);
      centerCrown.position.y = 1.98;
      turntableGroup.add(centerCrown);
      disposables.push(centerColumnGeo, centerMat, centerCrownGeo);

      items.forEach((_, idx) => {
        const built = buildArtworkMonolith(idx, true);
        const theta = (idx / turntableCount) * Math.PI * 2;
        built.monolith.position.set(
          Math.sin(theta) * tableRadius,
          0,
          Math.cos(theta) * tableRadius
        );
        built.monolith.rotation.y = theta;
        turntableGroup!.add(built.monolith);
        turntableStructures.push({ crest: built.crest, group: built.monolith });
      });
    }

    const clock = new THREE.Clock();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastSyncedFrontIdx = -1;

    const updateStage = (delta: number, elapsed: number) => {
      if (mode === 'single' && singlePedestalGroup) {
        // Gentle non-rotating 3D sculptural parallax
        const targetY = -0.14 + singleHoverTiltRef.current.x * 0.12;
        const targetX = singleHoverTiltRef.current.y * 0.05;
        singlePedestalGroup.rotation.y = THREE.MathUtils.damp(
          singlePedestalGroup.rotation.y,
          targetY,
          5,
          delta
        );
        singlePedestalGroup.rotation.x = THREE.MathUtils.damp(
          singlePedestalGroup.rotation.x,
          targetX,
          5,
          delta
        );
        if (singleCrest) {
          singleCrest.rotation.y = elapsed * 0.45;
        }
        return;
      }

      if (mode === 'cassette') {
        if (cassetteTargetRef.current !== null && !isDraggingRef.current) {
          const diff = cassetteTargetRef.current - cassetteFlowRef.current;
          cassetteFlowRef.current += diff * (1 - Math.exp(-7 * delta));
          if (Math.abs(diff) < 0.004) {
            cassetteFlowRef.current = cassetteTargetRef.current;
            cassetteTargetRef.current = null;
          }
        } else if (isAutoPlayingRef.current && !isDraggingRef.current && !prefersReduced) {
          // Continuously glide cassette waterfall back-to-back (1 -> 2 -> 3 -> 1)
          cassetteFlowRef.current += delta * 0.42;
        }

        const SLOT_COUNT = 6;
        let closestDist = Infinity;
        let frontItemIdx = 0;

        cassetteSlots.forEach((slot) => {
          let t = ((slot.slotIdx - cassetteFlowRef.current) % SLOT_COUNT + SLOT_COUNT) % SLOT_COUNT;
          if (t > SLOT_COUNT - 1.35) {
            t -= SLOT_COUNT;
          }
          // t range: [-1.35, 4.65)
          const absFrontDist = Math.abs(t);
          if (absFrontDist < closestDist) {
            closestDist = absFrontDist;
            frontItemIdx = slot.itemIdx;
          }

          if (t >= 0) {
            // Upcoming cassette cards behind: alternate subtly Right (+1) and Left (-1)
            const xSpread = Math.min(t, 1.3) * 0.96;
            const targetX = slot.side * (0.24 + xSpread);
            const targetY = 0.02 + t * 0.36;
            const targetZ = 2.25 - t * 1.38;

            slot.group.position.set(targetX, targetY, targetZ);
            slot.group.rotation.y = -slot.side * Math.min(t, 1) * 0.14;
            slot.group.rotation.x = -0.04;

            const fadeIn = t > 3.7 ? Math.max(0.01, (4.65 - t) / 0.95) : 1;
            const s = (1 - Math.min(t, 3.6) * 0.065) * (t > 3.7 ? fadeIn : 1);
            slot.group.scale.setScalar(Math.max(0.01, s));
            slot.group.visible = fadeIn > 0.04;
            slot.artMat.opacity = fadeIn;
          } else {
            // Cassette card falling smoothly out at front
            const fallProgress = -t; // 0 -> 1.35
            slot.group.position.set(
              slot.side * 0.24,
              0.02 - fallProgress * 1.35,
              2.25 + fallProgress * 1.05
            );
            slot.group.rotation.y = -slot.side * 0.04;
            slot.group.rotation.x = fallProgress * 0.26;
            const fadeOut = Math.max(0, 1 - fallProgress * 1.05);
            slot.group.scale.setScalar(Math.max(0.01, fadeOut));
            slot.group.visible = fadeOut > 0.04;
            slot.artMat.opacity = fadeOut;
          }

          slot.crest.rotation.y = elapsed * 0.75 + slot.slotIdx;
        });

        if (frontItemIdx !== lastSyncedFrontIdx) {
          lastSyncedFrontIdx = frontItemIdx;
          setActiveIndex(frontItemIdx);
        }
        return;
      }

      // Turntable Mode (4+ Photos)
      if (turntableGroup) {
        if (snapTargetAngleRef.current !== null && !isDraggingRef.current) {
          const diff = snapTargetAngleRef.current - turntableAngleRef.current;
          turntableAngleRef.current += diff * (1 - Math.exp(-7 * delta));
          if (Math.abs(diff) < 0.004) {
            turntableAngleRef.current = snapTargetAngleRef.current;
            snapTargetAngleRef.current = null;
          }
        } else if (isAutoPlayingRef.current && !isDraggingRef.current && !prefersReduced) {
          turntableAngleRef.current -= delta * 0.26;
        }

        turntableGroup.rotation.y = turntableAngleRef.current;
        if (centerCrown) centerCrown.rotation.y = elapsed * 0.85;

        let frontIdx = 0;
        let maxZ = -Infinity;
        turntableStructures.forEach((st, idx) => {
          st.crest.rotation.y = elapsed * 0.9 + idx;
          const theta = (idx / turntableCount) * Math.PI * 2 + turntableAngleRef.current;
          const worldZ = Math.cos(theta);
          if (worldZ > maxZ) {
            maxZ = worldZ;
            frontIdx = idx;
          }
        });

        if (frontIdx !== lastSyncedFrontIdx) {
          lastSyncedFrontIdx = frontIdx;
          setActiveIndex(frontIdx);
        }
      }
    };

    updateStage(0.016, 0);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let syncTimerId = 0;
    const afterDraw = (cb: () => void) => {
      if (disposed || !renderer) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl?.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl?.flush?.();
      const poll = () => {
        if (disposed) {
          if (sync && gl?.deleteSync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          syncTimerId = window.setTimeout(poll, 5);
        } else {
          if (sync && gl?.deleteSync) gl.deleteSync(sync);
          syncTimerId = window.setTimeout(cb, 80);
        }
      };
      syncTimerId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed || !renderer) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      updateStage(delta, elapsed);
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || 900;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(syncTimerId);
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      cameraRef.current = null;
      rendererRef.current = null;
      clickablesRef.current = [];
      disposables.forEach((d) => {
        try {
          d.dispose();
        } catch {
          // ignore
        }
      });
      renderer?.dispose();
    };
  }, [items, isDark, mode, safeCount]);

  // Raycast helper for hover feedback & click-to-open directly on 3D artwork plates
  const pick3DItemAtClientXY = (clientX: number, clientY: number): number | null => {
    const renderer = rendererRef.current;
    const camera = cameraRef.current;
    const clickables = clickablesRef.current;
    if (!renderer || !camera || clickables.length === 0) return null;

    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    mouseVecRef.current.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouseVecRef.current.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycasterRef.current.setFromCamera(mouseVecRef.current, camera);

    const intersects = raycasterRef.current.intersectObjects(clickables, false);
    for (const hit of intersects) {
      if (!hit.object.visible) continue;
      // Ignore ancestors that are hidden in cassette mode
      let parentVis = true;
      let p: THREE.Object3D | null = hit.object;
      while (p) {
        if (!p.visible) {
          parentVis = false;
          break;
        }
        p = p.parent;
      }
      if (!parentVis) continue;
      if (typeof hit.object.userData.itemIdx === 'number') {
        return hit.object.userData.itemIdx;
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    snapTargetAngleRef.current = null;
    cassetteTargetRef.current = null;
    lastPointerXRef.current = e.clientX;
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
    totalDragDistRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode === 'single') {
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        singleHoverTiltRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        singleHoverTiltRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      }
    }

    if (isDraggingRef.current) {
      const dx = e.clientX - lastPointerXRef.current;
      const dy = e.clientY - pointerDownPosRef.current.y;
      totalDragDistRef.current = Math.max(
        totalDragDistRef.current,
        Math.hypot(e.clientX - pointerDownPosRef.current.x, dy)
      );
      lastPointerXRef.current = e.clientX;

      if (mode === 'turntable') {
        turntableAngleRef.current += dx * 0.008;
      } else if (mode === 'cassette') {
        cassetteFlowRef.current -= dx * 0.0065;
      }
      return;
    }

    // Throttle pointermove hover raycast checks (per Three.js interaction guide)
    const now = performance.now();
    if (now - lastRaycastHoverTimeRef.current > 65) {
      lastRaycastHoverTimeRef.current = now;
      const hitIdx = pick3DItemAtClientXY(e.clientX, e.clientY);
      setIsHoveredOnArt(hitIdx !== null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const moved = Math.hypot(
      e.clientX - pointerDownPosRef.current.x,
      e.clientY - pointerDownPosRef.current.y
    );
    isDraggingRef.current = false;

    // Clean click (dragged < 6px) -> Raycast and immediately open the clicked 3D pic!
    if (moved < 6 && totalDragDistRef.current < 6) {
      const hitIdx = pick3DItemAtClientXY(e.clientX, e.clientY);
      if (hitIdx !== null) {
        openPickedItem(hitIdx);
      }
    }
  };

  const handlePointerLeave = () => {
    isDraggingRef.current = false;
    setIsHoveredOnArt(false);
    singleHoverTiltRef.current = { x: 0, y: 0 };
  };

  if (!items || items.length === 0) return null;

  const lightboxItem = lightboxIdx !== null ? items[lightboxIdx] : null;

  return (
    <>
      <div
        ref={stageRef}
        tabIndex={0}
        className={`relative border overflow-hidden select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A46A] transition-colors ${
          isDark
            ? 'bg-[#0e1015] border-white/[0.09]'
            : 'bg-[#F6F2EA] border-[#14171A]/[0.1]'
        }`}
      >
        {/* Top Bar */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-inherit">
          <div>
            <span className="text-[10px] font-mono tracking-[0.26em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] font-semibold block">
              {eyebrow}
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-normal tracking-tight">
              {heading}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {headerControlsSlot}

            {safeCount > 1 && (
              <>
                <span className="text-[11px] font-mono tabular-nums tracking-widest opacity-70 mr-1 hidden sm:inline">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(safeCount).padStart(2, '0')}
                </span>

                <StudioButton
                  type="button"
                  shape="ticket"
                  variant="outline"
                  onClick={() => setIsAutoPlaying((p) => !p)}
                  aria-label={isAutoPlaying ? 'Pause showcase motion' : 'Resume showcase motion'}
                  className="!px-3.5 !py-2 !min-h-[38px] text-[10px]"
                >
                  {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>
                    {mode === 'cassette'
                      ? isAutoPlaying
                        ? 'CASSETTE FLOW'
                        : 'PAUSED'
                      : isAutoPlaying
                      ? 'ROTATING'
                      : 'PAUSED'}
                  </span>
                </StudioButton>

                <StudioButton
                  type="button"
                  shape="octagon"
                  variant="outline"
                  onClick={goPrev}
                  aria-label="Previous work"
                  className="!px-0 !w-10 !h-10 !min-h-[40px]"
                >
                  <ArrowLeft className="w-4 h-4" />
                </StudioButton>

                <StudioButton
                  type="button"
                  shape="wing"
                  variant="gold"
                  onClick={goNext}
                  aria-label="Next work"
                  className="!py-2 !min-h-[40px]"
                >
                  <span>NEXT</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </StudioButton>
              </>
            )}
          </div>
        </div>

        {/* Central Interactive 3D Viewport (Click ANY Pic Directly Inside 3D Space to Open It) */}
        <div
          className={`relative w-full ${heightClass} ${
            isHoveredOnArt
              ? 'cursor-pointer'
              : mode === 'single'
              ? 'cursor-pointer'
              : 'cursor-grab active:cursor-grabbing'
          }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
        >
          {!webglFailed ? (
            <div ref={mountRef} className="w-full h-full" />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 perspective-[1100px]">
              <div
                onClick={() => openPickedItem(activeIndex)}
                className={`w-64 sm:w-80 aspect-[3/4] border p-2 transition-transform duration-500 shadow-2xl cursor-pointer ${
                  isDark ? 'bg-[#14171d] border-[#D8C7A5]/60' : 'bg-white border-[#A58B55]/60'
                }`}
                style={{ transform: 'rotateY(-10deg) rotateX(4deg)' }}
              >
                <img
                  src={activeItem?.imageUrl}
                  alt={activeItem?.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}
        </div>

        {/* Bottom Named Directory + Active Action Bar */}
        <div
          className={`relative z-20 px-5 sm:px-8 py-4 border-t border-inherit space-y-4 ${
            isDark ? 'bg-[#101217]' : 'bg-[#FAF8F5]'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] uppercase opacity-75">
                <Box className="w-3 h-3 text-[#A58B55] dark:text-[#D8C7A5] shrink-0" />
                <span>{activeItem?.category}</span>
                <span>·</span>
                <span className="truncate">{activeItem?.subtitle}</span>
              </div>
              <h4 className="font-serif text-xl sm:text-2xl font-normal tracking-tight truncate mt-0.5">
                {activeItem?.title}
              </h4>
            </div>

            {activeItem && (
              <StudioButton
                type="button"
                shape="chamfer"
                variant="primary"
                onClick={() => openPickedItem(activeIndex)}
                className="!py-2.5 !min-h-[40px] shrink-0"
              >
                {onSelectItem ? (
                  <>
                    <span>{actionLabel}: {activeItem.title}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>View Full Plate: {activeItem.title}</span>
                  </>
                )}
              </StudioButton>
            )}
          </div>

          {/* Clickable Named Index Strip */}
          {items.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#14171A]/10 dark:border-white/10">
              {items.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => focusIndex(idx)}
                    className={`px-3 py-1.5 text-[10.5px] font-mono tracking-wider uppercase border transition-all cursor-pointer whitespace-nowrap ${
                      idx % 2 === 0 ? 'rounded-tl-xl rounded-br-xl' : 'btn-shape-ticket'
                    } ${
                      isSelected
                        ? isDark
                          ? 'bg-[#D8C7A5] text-[#0b0c0e] border-[#D8C7A5] font-semibold'
                          : 'bg-[#14171A] text-[#FAF8F5] border-[#14171A] font-semibold'
                        : isDark
                        ? 'bg-[#14171d] text-[#9BA1AE] border-white/10 hover:border-[#D8C7A5]/60 hover:text-white'
                        : 'bg-white text-[#555B66] border-[#14171A]/15 hover:border-[#A58B55]/60 hover:text-[#14171A]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')} · {item.title}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Plate Lightbox when clicking any pic inside single/cassette/gallery view */}
      {typeof document !== 'undefined' && lightboxItem
        ? createPortal(
            <div
              className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-8 bg-black/88 backdrop-blur-md"
              role="dialog"
              aria-modal="true"
              aria-label={lightboxItem.title}
              onClick={() => setLightboxIdx(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className={`relative max-w-4xl w-full border p-4 sm:p-6 shadow-2xl flex flex-col gap-4 max-h-[92vh] ${
                  isDark
                    ? 'bg-[#111318] border-white/15 text-[#FAF8F5]'
                    : 'bg-[#FAF8F5] border-[#14171A]/15 text-[#14171A]'
                }`}
              >
                <div className="flex items-center justify-between gap-4 border-b border-inherit pb-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] block">
                      {lightboxItem.category}
                    </span>
                    <h4 className="font-serif text-xl sm:text-2xl truncate">
                      {lightboxItem.title}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {safeCount > 1 && (
                      <>
                        <StudioButton
                          type="button"
                          shape="octagon"
                          variant="outline"
                          onClick={() =>
                            setLightboxIdx((prev) =>
                              prev !== null ? (prev - 1 + safeCount) % safeCount : 0
                            )
                          }
                          aria-label="Previous image"
                          className="!px-0 !w-9 !h-9 !min-h-[36px]"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </StudioButton>
                        <StudioButton
                          type="button"
                          shape="wing"
                          variant="gold"
                          onClick={() =>
                            setLightboxIdx((prev) =>
                              prev !== null ? (prev + 1) % safeCount : 0
                            )
                          }
                          aria-label="Next image"
                          className="!py-1.5 !min-h-[36px]"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </StudioButton>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(null)}
                      aria-label="Close plate viewer"
                      className="p-2 border border-inherit hover:border-[#A58B55] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-black/5 dark:bg-black/30 p-2">
                  <img
                    src={lightboxItem.imageUrl}
                    alt={lightboxItem.title}
                    referrerPolicy="no-referrer"
                    className="max-h-[68vh] w-auto object-contain"
                  />
                </div>

                <div className="text-xs font-sans opacity-80 flex items-center justify-between gap-4">
                  <span>{lightboxItem.subtitle}</span>
                  <span className="font-mono tabular-nums opacity-65">
                    {String((lightboxIdx || 0) + 1).padStart(2, '0')} / {String(safeCount).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
};
