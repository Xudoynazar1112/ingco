import {
  ACESFilmicToneMapping, AmbientLight, Box3, DirectionalLight, Group,
  Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export interface HeroScene {
  render: (yaw: number, pitch: number, progress: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

export async function createHeroScene(canvas: HTMLCanvasElement, industrial: boolean, signal: AbortSignal): Promise<HeroScene> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const loader = new GLTFLoader();
  let model: Group;
  try {
    const path = industrial ? '/glb/grinder-viewer.glb' : '/glb/drill-viewer.glb';
    const response = await fetch(path, { signal });
    if (!response.ok) throw new Error('3D asset request failed');
    const loaded = await loader.parseAsync(await response.arrayBuffer(), '/glb/');
    model = loaded.scene;
  } catch (error) {
    renderer.dispose();
    throw error;
  }

  const bounds = new Box3().setFromObject(model);
  const center = bounds.getCenter(new Vector3());
  const size = bounds.getSize(new Vector3());
  const scale = 2.8 / Math.max(size.x, size.y, size.z, 0.001);
  model.scale.setScalar(scale);
  model.position.copy(center.multiplyScalar(-scale));
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      if (material instanceof MeshStandardMaterial) material.metalness = Math.min(material.metalness, 0.32);
    }
  });

  const holder = new Group();
  holder.add(model);
  const scene = new Scene();
  const key = new DirectionalLight('#fff3d9', 3.4);
  key.position.set(-3, 5, 6);
  const fill = new DirectionalLight(industrial ? '#dce8ff' : '#eaffd9', 2.1);
  fill.position.set(4, 0, 3);
  const rim = new DirectionalLight('#ffffff', 2.7);
  rim.position.set(2, 4, -4);
  scene.add(holder, new AmbientLight('#ffffff', 1.25), key, fill, rim);
  const camera = new PerspectiveCamera(34, 1, 0.1, 50);
  let distance = 6;

  return {
    resize(width, height) {
      camera.aspect = width / height;
      distance = 6 / Math.min(1, camera.aspect / 1.15);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    },
    render(yaw, pitch, progress) {
      holder.rotation.set(pitch + (industrial ? -0.12 : 0.08), yaw, industrial ? 0.20 : -0.16);
      holder.position.y = Math.sin(progress * Math.PI) * 0.3;
      const zoom = industrial ? 1 : 1 - progress * 0.12;
      camera.position.z = distance * zoom;
      renderer.render(scene, camera);
    },
    dispose() {
      model.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
          const standard = material as MeshStandardMaterial;
          standard.map?.dispose();
          standard.normalMap?.dispose();
          standard.roughnessMap?.dispose();
          standard.metalnessMap?.dispose();
          material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
