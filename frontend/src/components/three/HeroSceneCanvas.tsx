import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Environment, Html, Line, useGLTF, useProgress } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Language } from '../../types';

export interface ScrollSceneState {
  explode: number; // 0..1 during Hero scroll
  p20s: number; // 0..1 during P20S ecosystem scroll
  sectionFade: number; // 1 in hero+p20s, fades to 0 later
}

function IndustrialLoader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="hud-glass px-5 py-3 rounded-[12px] w-[220px] flex flex-col gap-2 text-center">
        <div className="flex items-center justify-between font-mono-tech text-[10px] text-accent font-bold">
          <span>LOADING 3D CAD</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-1.5 bg-black/15 dark:bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#FDB913] transition-all duration-150"
            style={{ width: `${Math.max(8, progress)}%` }}
          />
        </div>
      </div>
    </Html>
  );
}

interface PartPin {
  labelPos: [number, number, number];
  mobileLabelPos: [number, number, number];
  targetPos: [number, number, number];
  code: string;
  uz: string;
  ru: string;
  en: string;
}

// World-space positions (independent of tool scale!) so labels stay far outside the tool silhouette
const DRILL_PINS: PartPin[] = [
  {
    labelPos: [1.55, 0.92, 0.15],
    mobileLabelPos: [0.95, 1.05, 0.1],
    targetPos: [0.42, 0.16, 0.05],
    code: '01 / CHUCK',
    uz: '13mm tez qisuvchi patron',
    ru: 'Патрон 13мм',
    en: '13mm Keyless Chuck',
  },
  {
    labelPos: [-1.55, 0.95, 0.15],
    mobileLabelPos: [-0.95, 1.05, 0.1],
    targetPos: [-0.14, 0.18, 0.05],
    code: '02 / MOTOR',
    uz: 'Brushless motor',
    ru: 'Бесщеточный мотор',
    en: 'Brushless Motor',
  },
  {
    labelPos: [1.55, -0.78, 0.15],
    mobileLabelPos: [0.95, -0.95, 0.1],
    targetPos: [0.22, 0.12, 0.05],
    code: '03 / GEARBOX',
    uz: 'Metall reduktor (55 Nm)',
    ru: 'Редуктор (55 Нм)',
    en: 'Metal Gearbox (55 Nm)',
  },
  {
    labelPos: [-1.45, -1.05, 0.15],
    mobileLabelPos: [-0.95, -0.95, 0.1],
    targetPos: [-0.08, -0.38, 0.05],
    code: '04 / BATTERY',
    uz: '20V P20S akkumulyator',
    ru: 'АКБ 20V P20S',
    en: '20V P20S Battery',
  },
];

const GRINDER_PINS: PartPin[] = [
  {
    labelPos: [1.55, 0.95, 0.15],
    mobileLabelPos: [0.92, 1.02, 0.1],
    targetPos: [0.35, 0.12, 0.05],
    code: '01 / DISC 115MM',
    uz: '115 mm kesish diski',
    ru: 'Диск 115 мм',
    en: '115mm Cutting Disc',
  },
  {
    labelPos: [-1.55, 0.92, 0.15],
    mobileLabelPos: [-0.92, 1.02, 0.1],
    targetPos: [-0.02, 0.06, 0.05],
    code: '02 / 8500 RPM',
    uz: '8500 RPM motor',
    ru: 'Мотор 8500 об/мин',
    en: '8500 RPM Motor',
  },
  {
    labelPos: [-1.45, -0.98, 0.15],
    mobileLabelPos: [0.0, -1.02, 0.1],
    targetPos: [-0.32, -0.1, 0.05],
    code: '03 / P20S 20V',
    uz: '20V P20S batareya',
    ru: 'Платформа 20V P20S',
    en: '20V P20S Battery',
  },
];

interface MeshOrigin {
  mesh: THREE.Mesh;
  basePos: THREE.Vector3;
  explodeDir: THREE.Vector3;
  isBottomBattery: boolean;
}

function splitCombinedMeshIntoParts(mesh: THREE.Mesh): THREE.Group | null {
  const geom = mesh.geometry;
  if (!geom || !geom.attributes.position) return null;

  const nonIndexed = geom.index ? geom.toNonIndexed() : geom.clone();
  nonIndexed.computeBoundingBox();
  const box = nonIndexed.boundingBox!;
  const size = new THREE.Vector3();
  box.getSize(size);

  const axis: 'x' | 'y' | 'z' =
    size.x >= size.y && size.x >= size.z ? 'x' : size.y >= size.z ? 'y' : 'z';
  const minVal = box.min[axis];
  const span = size[axis] || 1;

  const posAttr = nonIndexed.attributes.position;
  const normAttr = nonIndexed.attributes.normal;
  const uvAttr = nonIndexed.attributes.uv;
  const vertCount = posAttr.count;

  const buckets: number[][][] = [[[], [], []], [[], [], []], [[], [], []]];

  for (let i = 0; i < vertCount; i += 3) {
    const c =
      (posAttr.getComponent(i, axis === 'x' ? 0 : axis === 'y' ? 1 : 2) +
        posAttr.getComponent(i + 1, axis === 'x' ? 0 : axis === 'y' ? 1 : 2) +
        posAttr.getComponent(i + 2, axis === 'x' ? 0 : axis === 'y' ? 1 : 2)) /
      3;
    const t = (c - minVal) / span;
    const bIdx = t < 0.34 ? 0 : t < 0.68 ? 1 : 2;

    for (let k = 0; k < 3; k++) {
      const vi = i + k;
      buckets[bIdx][0].push(posAttr.getX(vi), posAttr.getY(vi), posAttr.getZ(vi));
      if (normAttr) {
        buckets[bIdx][1].push(normAttr.getX(vi), normAttr.getY(vi), normAttr.getZ(vi));
      }
      if (uvAttr) {
        buckets[bIdx][2].push(uvAttr.getX(vi), uvAttr.getY(vi));
      }
    }
  }

  const group = new THREE.Group();
  buckets.forEach((b, idx) => {
    if (b[0].length === 0) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b[0], 3));
    if (b[1].length > 0) g.setAttribute('normal', new THREE.Float32BufferAttribute(b[1], 3));
    if (b[2].length > 0) g.setAttribute('uv', new THREE.Float32BufferAttribute(b[2], 2));
    const partMesh = new THREE.Mesh(g, mesh.material);
    partMesh.name = `grinder_part_${idx}`;
    partMesh.castShadow = true;
    partMesh.receiveShadow = true;
    group.add(partMesh);
  });

  nonIndexed.dispose();
  return group;
}

const LeaderArrow: React.FC<{
  pin: PartPin;
  language: Language;
  isMobile: boolean;
}> = ({ pin, language, isMobile }) => {
  const activeLabelPos = isMobile ? pin.mobileLabelPos : pin.labelPos;
  const activeTargetPos: [number, number, number] = isMobile
    ? pin.targetPos
    : [pin.targetPos[0] * 1.85, pin.targetPos[1] * 1.85, pin.targetPos[2] * 1.85];

  const start = new THREE.Vector3(...activeLabelPos);
  const end = new THREE.Vector3(...activeTargetPos);
  const dir = end.clone().sub(start).normalize();
  const arrowPos = end.clone().sub(dir.clone().multiplyScalar(0.06));
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

  return (
    <group>
      <Line
        points={[activeLabelPos, activeTargetPos]}
        color="#FDB913"
        lineWidth={isMobile ? 1.2 : 1.6}
      />
      <mesh position={arrowPos} quaternion={quat}>
        <coneGeometry args={[0.036, 0.11, 8]} />
        <meshBasicMaterial color="#FDB913" />
      </mesh>
      <mesh position={activeTargetPos}>
        <sphereGeometry args={[0.028, 10, 10]} />
        <meshBasicMaterial color="#FDB913" />
      </mesh>
      <Html position={activeLabelPos} center>
        <div
          className={`pointer-events-none hud-glass border border-white/15 rounded-[2px] ${
            isMobile ? 'px-2 py-1 w-[118px]' : 'px-2.5 py-1.5 w-[168px]'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span className="size-1.5 bg-[#FDB913] shrink-0" />
            <span className="font-mono-tech text-[8px] lg:text-[9px] font-bold text-accent truncate uppercase">
              {pin.code}
            </span>
          </div>
          <p className="text-[9px] lg:text-[10px] font-medium text-[var(--text-primary)] leading-tight mt-0.5 line-clamp-2">
            {language === 'ru' ? pin.ru : language === 'en' ? pin.en : pin.uz}
          </p>
        </div>
      </Html>
    </group>
  );
};

const ToolModel3D: React.FC<{
  scrollState: React.MutableRefObject<ScrollSceneState>;
  modelType: 'drill' | 'grinder';
  language: Language;
  showPins: boolean;
}> = ({ scrollState, modelType, language, showPins }) => {
  const url =
    modelType === 'grinder'
      ? '/glb/grinder-opt.glb'
      : '/glb/drill-opt.glb';
  const { scene } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);
  const pinsGroupRef = useRef<THREE.Group>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const { clonedScene, scale, centerOffset, meshOrigins } = useMemo(() => {
    const clone = scene.clone(true);

    const rawMeshes: THREE.Mesh[] = [];
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) rawMeshes.push(obj as THREE.Mesh);
    });

    if (modelType === 'grinder' && rawMeshes.length === 1) {
      const m = rawMeshes[0];
      const splitGroup = splitCombinedMeshIntoParts(m);
      if (splitGroup && m.parent) {
        splitGroup.position.copy(m.position);
        splitGroup.rotation.copy(m.rotation);
        splitGroup.scale.copy(m.scale);
        m.parent.add(splitGroup);
        m.parent.remove(m);
      }
    }

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const normScale = (modelType === 'grinder' ? 2.1 : 1.9) / maxDim;

    const origins: MeshOrigin[] = [];
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.castShadow = true;
        m.receiveShadow = true;

        const mBox = new THREE.Box3().setFromObject(m);
        const mCenter = new THREE.Vector3();
        mBox.getCenter(mCenter);

        const dir = mCenter.clone().sub(center);
        if (dir.lengthSq() < 0.0001) {
          dir.set(0, 0.35, 0.5);
        } else {
          dir.normalize();
        }

        const isNamedBattery = m.name.toLowerCase().includes('battery');
        const isBottomBattery = isNamedBattery || mCenter.y < center.y - size.y * 0.18;

        // Realistic hardware PBR override: matte plastic (0.52) vs brushed metal (0.85 metalness)
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mat) => {
          if (mat && (mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
            const std = mat as THREE.MeshStandardMaterial;
            const isMetal =
              std.metalness > 0.35 ||
              (std.color && std.color.r > 0.55 && std.color.g > 0.55 && std.color.b > 0.55);
            if (isMetal) {
              std.metalness = 0.85;
              std.roughness = 0.28;
            } else {
              std.metalness = 0.08;
              std.roughness = 0.52;
            }
            std.envMapIntensity = 0.75;
            std.needsUpdate = true;
          }
        });

        origins.push({
          mesh: m,
          basePos: m.position.clone(),
          explodeDir: dir.multiplyScalar(maxDim * (modelType === 'grinder' ? 0.36 : 0.25)),
          isBottomBattery,
        });
      }
    });

    return {
      clonedScene: clone,
      scale: normScale,
      centerOffset: center.multiplyScalar(-normScale),
      meshOrigins: origins,
    };
  }, [scene, modelType]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      clonedScene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
    };
  }, [clonedScene]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    const pg = pinsGroupRef.current;
    if (!g) return;

    const { explode, p20s, sectionFade } = scrollState.current;
    const t = state.clock.getElapsedTime();
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    const targetRotY =
      Math.sin(t * 0.45) * 0.35 +
      pointerRef.current.x * 0.3 +
      explode * 0.9 +
      (modelType === 'grinder' ? 0.35 : 0);
    const targetRotX = pointerRef.current.y * 0.15 - explode * 0.1;

    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, Math.min(1, delta * 5));
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, Math.min(1, delta * 5));

    const baseX = isMobile ? 0.0 : 0.85;
    const baseY = isMobile ? -0.25 : 0.0;
    const targetPosX = baseX + (isMobile ? 0 : p20s * 0.12);
    const targetPosY = baseY + Math.sin(t * 1.2) * 0.035 - p20s * 0.15;
    g.position.x = THREE.MathUtils.lerp(g.position.x, targetPosX, Math.min(1, delta * 6));
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetPosY, Math.min(1, delta * 6));

    // Keep unscaled pins group centered at the exact same world position as the tool!
    if (pg) {
      pg.position.copy(g.position);
    }

    const baseCamZ = isMobile ? 5.6 : 4.5;
    const targetCamZ = baseCamZ + explode * 1.15 + p20s * 0.25;
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      targetCamZ,
      Math.min(1, delta * 5)
    );

    const responsiveScale = isMobile ? 0.54 : 0.96;
    const targetScale = Math.max(0.001, sectionFade * responsiveScale);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, Math.min(1, delta * 6)));

    for (let i = 0; i < meshOrigins.length; i++) {
      const { mesh, basePos, explodeDir, isBottomBattery } = meshOrigins[i];
      const extraY = isBottomBattery ? -p20s * (explodeDir.length() * 1.6) : p20s * 0.04;
      mesh.position.x = basePos.x + explodeDir.x * explode;
      mesh.position.y = basePos.y + explodeDir.y * explode + extraY;
      mesh.position.z = basePos.z + explodeDir.z * explode;
    }
  });

  const pins = modelType === 'grinder' ? GRINDER_PINS : DRILL_PINS;
  const isMobileView = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <>
      <group ref={groupRef} position={[isMobileView ? 0 : 0.85, isMobileView ? -0.45 : -0.04, 0]}>
        <group position={[centerOffset.x, centerOffset.y, centerOffset.z]} scale={scale}>
          <primitive object={clonedScene} />
        </group>
      </group>

      {/* Unscaled pins group so mobile labels sit cleanly at outer corners */}
      <group ref={pinsGroupRef} position={[isMobileView ? 0 : 0.85, isMobileView ? -0.45 : -0.04, 0]}>
        {showPins &&
          pins.map((pin) => (
            <LeaderArrow key={pin.code} pin={pin} language={language} isMobile={isMobileView} />
          ))}
      </group>
    </>
  );
};

export const HeroSceneCanvas: React.FC<{
  scrollState: React.MutableRefObject<ScrollSceneState>;
  modelType?: 'drill' | 'grinder';
  language?: Language;
  showPins?: boolean;
  lightingPreset?: 'warehouse' | 'studio';
  centerInViewport?: boolean;
}> = ({
  scrollState,
  modelType = 'drill',
  language = 'uz',
  showPins = false,
  lightingPreset = 'warehouse',
  centerInViewport = false,
}) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  const isStudio = lightingPreset === 'studio';

  return (
    <div className="absolute inset-0 z-10 pointer-events-none">
      <Canvas
        dpr={[1, 1.5]}
        frameloop="always"
        camera={{ position: [centerInViewport ? 0.65 : 0, 0.12, 4.8], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={isStudio ? 0.65 : 0.25} />
        <directionalLight position={[5, 7, 5]} intensity={isStudio ? 2.2 : 2.6} color="#FFFFFF" />
        <directionalLight position={[-5, 2, -4]} intensity={isStudio ? 1.1 : 1.3} color={isStudio ? '#E2E8F0' : '#B8C4D4'} />
        <directionalLight position={[0, -4, 3]} intensity={isStudio ? 0.8 : 0.5} color="#ffffff" />
        <Suspense fallback={<IndustrialLoader />}>
          <ToolModel3D
            scrollState={scrollState}
            modelType={modelType}
            language={language}
            showPins={showPins}
          />
          <Environment preset={lightingPreset} environmentIntensity={isStudio ? 0.85 : 0.6} />
        </Suspense>
      </Canvas>
    </div>
  );
};
