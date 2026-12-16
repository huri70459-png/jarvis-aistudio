import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  PerformanceMonitor,
  PointMaterial,
  Points,
  shaderMaterial,
} from '@react-three/drei';
import { inSphere } from 'maath/random';
import * as THREE from 'three';
import {
  liveAudioTelemetry,
  useLandingJarvisStore,
} from '../store/landingStore';
import {
  disposeScene,
  forceLoseWebGLContext,
  usePrefersReducedMotion,
} from '../three/useThreeLifecycle';

// Module-scoped reusable objects to guarantee zero GC allocations in useFrame
const _targetColor = new THREE.Color();
const _targetMouse = new THREE.Vector2();

const HOLOGRAM_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uListening;
  uniform float uAudioLevel;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vDisplacement;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    float speed = mix(0.45, 1.35, uListening) + uAudioLevel * 1.1;
    float amplitude = mix(0.14, 0.24, uListening) + uAudioLevel * 0.28;
    float noise = snoise(position * 1.55 + vec3(uTime * speed, uTime * speed * 0.65, -uTime * speed * 0.4));

    vec2 mouseUv = uMouse * 0.5 + 0.5;
    float mouseProximity = exp(-distance(uv, mouseUv) * 3.2);
    float displacement = noise * amplitude + mouseProximity * 0.14;
    vDisplacement = displacement;

    vec3 newPos = position + normal * displacement;
    vec4 worldPos = modelMatrix * vec4(newPos, 1.0);
    vWorldPosition = worldPos.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const HOLOGRAM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec2 uMouse;
  uniform float uListening;
  uniform float uAudioLevel;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vDisplacement;

  void main() {
    vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
    float fresnel = pow(1.0 - max(0.0, dot(viewDirection, normalize(vNormal))), 2.6);

    float scanline = 0.88 + 0.12 * sin(vWorldPosition.y * 28.0 - uTime * 3.2);
    float pulse = 0.82 + 0.18 * sin(uTime * mix(2.0, 5.5, uListening)) + uAudioLevel * 0.45;

    vec2 mouseUv = uMouse * 0.5 + 0.5;
    float pointerGlow = exp(-distance(vUv, mouseUv) * 2.8) * 0.55;

    float energyRidge = smoothstep(0.06, 0.22, vDisplacement) * 0.45;
    vec3 coreTint = mix(uColor * 0.16, uColor, clamp(fresnel + energyRidge + pointerGlow, 0.0, 1.0));
    vec3 highlight = mix(coreTint, vec3(1.0), pow(fresnel, 4.0) * 0.42);

    vec3 finalColor = highlight * pulse * scanline;
    float alpha = clamp(smoothstep(0.02, 0.88, fresnel * 0.92 + energyRidge * 0.5 + pointerGlow * 0.35 + 0.12), 0.12, 0.92);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

const HologramShaderMaterialClass = shaderMaterial(
  {
    uTime: 0,
    uColor: new THREE.Color('#00F0FF'),
    uMouse: new THREE.Vector2(0, 0),
    uListening: 0,
    uAudioLevel: 0,
  },
  HOLOGRAM_VERTEX_SHADER,
  HOLOGRAM_FRAGMENT_SHADER,
);

type HologramMaterialInstance = InstanceType<typeof HologramShaderMaterialClass> & {
  uTime: number;
  uColor: THREE.Color;
  uMouse: THREE.Vector2;
  uListening: number;
  uAudioLevel: number;
};

function R3FLifecycleGuard() {
  const { gl, scene } = useThree();

  useEffect(() => {
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    return () => {
      disposeScene(scene);
      forceLoseWebGLContext(gl);
    };
  }, [gl, scene]);

  return null;
}

function HolographicBrainScene({ reduceMotion }: { reduceMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const latticeRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const primaryColor = useLandingJarvisStore((s) => s.primaryColor);
  const isListening = useLandingJarvisStore((s) => s.isListening);

  const hologramMaterial = useMemo(() => {
    const mat = new HologramShaderMaterialClass() as HologramMaterialInstance;
    mat.transparent = true;
    mat.depthWrite = false;
    mat.blending = THREE.AdditiveBlending;
    mat.side = THREE.FrontSide;
    return mat;
  }, []);

  const latticeMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#00F0FF'),
        wireframe: true,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  const ringMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#00F0FF'),
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  // Neural particle halo generated deterministically via maath/random
  const particlePositions = useMemo(() => {
    const buffer = new Float32Array(1600 * 3);
    inSphere(buffer, { radius: 2.35 });
    return buffer;
  }, []);

  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    hologramMaterial.uColor.set(primaryColor);
    latticeMaterial.color.set(primaryColor);
    ringMaterial.color.set(primaryColor);
    if (reduceMotion) {
      invalidate();
    }
  }, [primaryColor, reduceMotion, hologramMaterial, latticeMaterial, ringMaterial, invalidate]);

  useEffect(() => {
    return () => {
      hologramMaterial.dispose();
      latticeMaterial.dispose();
      ringMaterial.dispose();
    };
  }, [hologramMaterial, latticeMaterial, ringMaterial]);

  useFrame((state, delta) => {
    if (reduceMotion || document.hidden) return;
    const clampedDelta = Math.min(delta, 0.05);
    const smoothFactor = 1 - Math.exp(-5.5 * clampedDelta);
    const elapsed = state.clock.elapsedTime;

    _targetColor.set(primaryColor);
    _targetMouse.set(state.pointer.x, state.pointer.y);

    const targetAudioLevel = isListening ? liveAudioTelemetry.level : 0;

    hologramMaterial.uTime = elapsed;
    hologramMaterial.uColor.lerp(_targetColor, smoothFactor);
    hologramMaterial.uMouse.lerp(_targetMouse, 1 - Math.exp(-4.0 * clampedDelta));
    hologramMaterial.uListening = THREE.MathUtils.damp(
      hologramMaterial.uListening,
      isListening ? 1 : 0,
      4.5,
      clampedDelta,
    );
    hologramMaterial.uAudioLevel = THREE.MathUtils.damp(
      hologramMaterial.uAudioLevel,
      targetAudioLevel,
      9.0,
      clampedDelta,
    );

    latticeMaterial.color.lerp(_targetColor, smoothFactor);
    ringMaterial.color.lerp(_targetColor, smoothFactor);

    if (groupRef.current) {
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.22,
        4,
        clampedDelta,
      );
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.28,
        4,
        clampedDelta,
      );
    }

    const spinMultiplier = (isListening ? 2.0 : 1.0) + hologramMaterial.uAudioLevel * 2.4;

    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y += 0.16 * clampedDelta * spinMultiplier;
      coreMeshRef.current.rotation.z += 0.08 * clampedDelta * spinMultiplier;
      const coreScale = 1.32 + hologramMaterial.uAudioLevel * 0.14;
      coreMeshRef.current.scale.setScalar(coreScale);
    }

    if (latticeRef.current) {
      latticeRef.current.rotation.y -= 0.22 * clampedDelta * spinMultiplier;
      latticeRef.current.rotation.x += 0.12 * clampedDelta * spinMultiplier;
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += 0.24 * clampedDelta * spinMultiplier;
      outerRingRef.current.rotation.x = Math.PI * 0.38 + Math.sin(elapsed * 0.6) * 0.08;
    }

    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= 0.34 * clampedDelta * spinMultiplier;
      innerRingRef.current.rotation.y = Math.PI * 0.24 + Math.cos(elapsed * 0.7) * 0.1;
    }

    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.06 * clampedDelta * spinMultiplier;
      pointsRef.current.rotation.x -= 0.025 * clampedDelta;
      const targetScale = isListening ? 1.08 : 1.0;
      const nextScale = THREE.MathUtils.damp(
        pointsRef.current.scale.x,
        targetScale,
        3.5,
        clampedDelta,
      );
      pointsRef.current.scale.setScalar(nextScale);
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <group ref={groupRef}>
        {/* Primary Breathing GLSL Holographic Sphere */}
        <mesh ref={coreMeshRef} scale={1.32}>
          <icosahedronGeometry args={[1, 48]} />
          <primitive object={hologramMaterial} attach="material" />
        </mesh>

        {/* Inner Counter-Rotating Geodesic Neural Lattice */}
        <mesh ref={latticeRef} scale={1.06}>
          <icosahedronGeometry args={[1, 3]} />
          <primitive object={latticeMaterial} attach="material" />
        </mesh>

        {/* Precision Orbital Containment Rings */}
        <mesh ref={outerRingRef} rotation={[Math.PI * 0.38, 0.2, 0]}>
          <torusGeometry args={[1.95, 0.006, 16, 128]} />
          <primitive object={ringMaterial} attach="material" />
        </mesh>
        <mesh ref={innerRingRef} rotation={[-Math.PI * 0.3, 0.4, 0]}>
          <torusGeometry args={[1.68, 0.0045, 16, 96]} />
          <primitive object={ringMaterial} attach="material" />
        </mesh>

        {/* Neural Particle Field (maath/random) */}
        <Points ref={pointsRef} positions={particlePositions} stride={3} frustumCulled={false}>
          <PointMaterial
            transparent
            color={primaryColor}
            size={0.018}
            sizeAttenuation
            depthWrite={false}
            opacity={0.72}
            blending={THREE.AdditiveBlending}
          />
        </Points>
      </group>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!reduceMotion}
        autoRotateSpeed={0.5}
      />
    </>
  );
}

export function JarvisCore() {
  const [dpr, setDpr] = useState<number>(1.5);
  const reduceMotion = usePrefersReducedMotion();
  const [isHidden, setIsHidden] = useState<boolean>(
    () => typeof document !== 'undefined' && document.hidden,
  );

  useEffect(() => {
    const onVisibility = () => setIsHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return (
    <div className="relative h-full w-full" aria-label="Holographic 3D J.A.R.V.I.S. Core">
      <Canvas
        dpr={[1, Math.min(dpr, 2)]}
        frameloop={reduceMotion || isHidden ? 'demand' : 'always'}
        camera={{ position: [0, 0, 5.2], fov: 44 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: true,
        }}
      >
        <R3FLifecycleGuard />
        {!reduceMotion && (
          <PerformanceMonitor
            onIncline={() => setDpr(2)}
            onDecline={() => setDpr(1)}
          />
        )}
        <HolographicBrainScene reduceMotion={reduceMotion} />
      </Canvas>
    </div>
  );
}
