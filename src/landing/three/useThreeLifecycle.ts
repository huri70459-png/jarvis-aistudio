import { useEffect, useState, type RefObject } from 'react';
import * as THREE from 'three';

export interface ThreeLifecycleOptions {
  renderer: RefObject<THREE.WebGLRenderer | null>;
  scene: RefObject<THREE.Scene | null>;
  camera?: RefObject<THREE.Camera | null>;
  /** The rAF id holder; hook will cancel it on cleanup and visibility-hide */
  rafId?: RefObject<number | null>;
  /** Optional: re-render one frame or update projections after resize */
  onResize?: (w: number, h: number) => void;
  /** Optional: restart caller's rAF loop when returning to a visible tab */
  onResume?: () => void;
  /** Clamp DPR ceiling (default 2) */
  maxPixelRatio?: number;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(prefersReducedMotion);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

const MATERIAL_TEXTURE_KEYS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'aoMap',
  'alphaMap',
  'envMap',
  'lightMap',
  'bumpMap',
  'displacementMap',
  'specularMap',
  'clearcoatMap',
  'clearcoatNormalMap',
  'clearcoatRoughnessMap',
] as const;

export function disposeMaterial(m: THREE.Material | THREE.Material[]): void {
  const list = Array.isArray(m) ? m : [m];
  for (const mat of list) {
    const rec = mat as unknown as Record<string, unknown>;
    for (const key of MATERIAL_TEXTURE_KEYS) {
      const tex = rec[key];
      if (tex && typeof (tex as { dispose?: unknown }).dispose === 'function') {
        (tex as { dispose: () => void }).dispose();
      }
    }
    // Also dispose textures referenced inside ShaderMaterial uniforms
    if (mat instanceof THREE.ShaderMaterial && mat.uniforms) {
      for (const uniform of Object.values(mat.uniforms)) {
        const val = uniform?.value;
        if (val instanceof THREE.Texture) {
          val.dispose();
        }
      }
    }
    mat.dispose();
  }
}

export function disposeScene(scene: THREE.Scene | null): void {
  if (!scene) return;
  scene.traverse((obj) => {
    const candidate = obj as unknown as {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
      texture?: THREE.Texture;
    };
    if (candidate.geometry && typeof candidate.geometry.dispose === 'function') {
      candidate.geometry.dispose();
    }
    if (candidate.material) {
      disposeMaterial(candidate.material);
    }
    if (candidate.texture && typeof candidate.texture.dispose === 'function') {
      candidate.texture.dispose();
    }
  });
  if (scene.environment instanceof THREE.Texture) {
    scene.environment.dispose();
    scene.environment = null;
  }
  if (scene.background instanceof THREE.Texture) {
    scene.background.dispose();
    scene.background = null;
  }
  while (scene.children.length) {
    scene.remove(scene.children[0]);
  }
}

export function forceLoseWebGLContext(renderer: THREE.WebGLRenderer | null): void {
  if (!renderer) return;
  try {
    renderer.dispose();
  } catch {
    // Renderer may already be disposed
  }
  try {
    const gl = renderer.getContext();
    if (gl && !gl.isContextLost()) {
      const ext = gl.getExtension('WEBGL_lose_context');
      ext?.loseContext();
    }
  } catch {
    // Context already lost or unavailable
  }
}

export function useThreeLifecycle({
  renderer,
  scene,
  camera,
  rafId,
  onResize,
  onResume,
  maxPixelRatio = 2,
}: ThreeLifecycleOptions): void {
  useEffect(() => {
    const r = renderer.current;
    if (!r) return;

    // 1) Clamp DPR once on mount
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));

    // 2) Resize observer (renderer + camera aspect)
    const canvas = r.domElement;
    const parent = canvas.parentElement;
    const applySize = () => {
      const w = parent?.clientWidth || window.innerWidth;
      const h = parent?.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      r.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
      r.setSize(w, h, false);
      if (camera?.current instanceof THREE.PerspectiveCamera) {
        camera.current.aspect = w / h;
        camera.current.updateProjectionMatrix();
      }
      onResize?.(w, h);
    };
    applySize();
    const ro = new ResizeObserver(applySize);
    if (parent) ro.observe(parent);
    window.addEventListener('resize', applySize);

    // 3) Pause the rAF loop when tab hidden (battery + leak guard)
    let wasRunning = false;
    const onVisibility = () => {
      if (document.hidden) {
        wasRunning = true;
        if (rafId?.current != null) {
          cancelAnimationFrame(rafId.current);
          rafId.current = null;
        }
      } else if (wasRunning) {
        wasRunning = false;
        (r as unknown as { __jarvisResume?: boolean }).__jarvisResume = true;
        onResume?.();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    // 4) Full dispose on unmount
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', applySize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId?.current != null) {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
      disposeScene(scene.current);
      forceLoseWebGLContext(r);
      if (renderer.current === r) renderer.current = null;
      if (scene.current) scene.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
