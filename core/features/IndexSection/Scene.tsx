import {
  useFBO,
  PerspectiveCamera,
  PerformanceMonitor,
  OrthographicCamera,
} from '@react-three/drei';
import {
  Canvas,
  createPortal,
  extend,
  ThreeElement,
  useFrame,
  useThree,
} from '@react-three/fiber';
import { EffectComposer } from '@react-three/postprocessing';
import { Effect } from 'postprocessing';
import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';

import Box from '@core/components/Box';

import { DepthOfFieldMaterial, SimulationMaterial } from './SceneMaterials';
import HalftoneFragmentShader from './postprocessing/ascii.glsl';
import { wrapEffect } from './utils';

declare module '@react-three/fiber' {
  interface ThreeElements {
    simMaterial: ThreeElement<typeof SimulationMaterial>;
    depthOfFieldMaterial: ThreeElement<typeof DepthOfFieldMaterial>;
  }
}

class CustomHalftoneEffectImpl extends Effect {
  pixelSize: number;

  constructor({ pixelSize = 1.0 }: { pixelSize?: number }) {
    const uniforms = new Map<string, THREE.Uniform<unknown>>([
      ['pixelSize', new THREE.Uniform(pixelSize)],
    ]);

    super('HalftoneEffect', HalftoneFragmentShader, {
      uniforms,
    });

    this.pixelSize = pixelSize;
  }

  update(
    _renderer: THREE.WebGLRenderer,
    _inputBuffer: THREE.WebGLRenderTarget,
    _deltaTime: number
  ) {
    this.uniforms.get('pixelSize')!.value = this.pixelSize;
  }
}

const CustomHalftoneEffect = wrapEffect(CustomHalftoneEffectImpl);

export const HalftoneEffect = ({ pixelSize = 4.0 }: { pixelSize?: number }) => {
  const effectRef = useRef<CustomHalftoneEffectImpl | null>(null);

  useFrame((state) => {
    const { camera } = state;

    if (effectRef.current) {
      effectRef.current.pixelSize = pixelSize;
    }

    camera.lookAt(0, 0, 0);
  });

  return (
    <EffectComposer renderPriority={1}>
      <CustomHalftoneEffect ref={effectRef} />
    </EffectComposer>
  );
};

extend({ SimMaterial: SimulationMaterial, DepthOfFieldMaterial });

// Extend the frustum above the existing picture instead of zooming the
// particles when the drawing buffer gains an overscan strip.
const HeroCamera = () => {
  const camera = useRef<THREE.PerspectiveCamera>(null);
  const { width, height } = useThree((state) => state.size);
  const canvas = useThree((state) => state.gl.domElement);

  useLayoutEffect(() => {
    const current = camera.current;
    if (!current || width <= 0 || height <= 0) return;

    const overscan =
      parseFloat(
        getComputedStyle(canvas).getPropertyValue('--home-hero-overscan')
      ) || 0;
    const baseHeight = Math.max(1, height - overscan);
    if (overscan > 0) {
      current.setViewOffset(width, baseHeight, 0, -overscan, width, height);
    } else {
      current.aspect = width / height;
      current.clearViewOffset();
    }
  }, [canvas, height, width]);

  return (
    <PerspectiveCamera
      ref={camera}
      makeDefault
      manual
      position={[0, 0, 4]}
      fov={75}
    />
  );
};

const ParticleLemniscate = ({
  isActive,
  shouldReduceMotion,
  frequency,
  pixelSize,
}: {
  isActive: boolean;
  shouldReduceMotion: boolean;
  frequency: number;
  pixelSize: number;
}) => {
  const size = 256;
  const depthOfFieldMaterialRef = useRef<DepthOfFieldMaterial>(null);
  const simulationMaterialDOFRef = useRef<SimulationMaterial>(null);
  const orthoRef = useRef<THREE.OrthographicCamera>(null);

  const [scene] = useState(() => new THREE.Scene());
  const [positions] = useState(
    () =>
      new Float32Array([
        -1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0,
      ])
  );
  const [uvs] = useState(
    () => new Float32Array([0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0])
  );

  const renderTargetA = useFBO(size, size, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });

  const renderTargetB = useFBO(size, size, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });

  const pingPong = useRef(0);

  const particles = useMemo(() => {
    const length = size * size;
    const particles = new Float32Array(length * 3);
    for (let i = 0; i < length; i++) {
      const i3 = i * 3;
      particles[i3 + 0] = (i % size) / size;
      particles[i3 + 1] = i / size / size;
    }
    return particles;
  }, [size]);

  const simulationTime = useRef(0);
  const resumeFrame = useRef(true);

  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const canvasSize = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  useLayoutEffect(() => {
    resumeFrame.current = true;
  }, [isActive, shouldReduceMotion]);

  useEffect(() => {
    if (isActive) invalidate();
  }, [
    isActive,
    shouldReduceMotion,
    frequency,
    pixelSize,
    canvasSize,
    dpr,
    invalidate,
  ]);

  useLayoutEffect(() => {
    if (!orthoRef.current) return;

    gl.setRenderTarget(renderTargetA);
    gl.clear();
    gl.render(scene, orthoRef.current);

    gl.setRenderTarget(renderTargetB);
    gl.clear();
    gl.render(scene, orthoRef.current);

    gl.setRenderTarget(null);
  }, [gl, renderTargetA, renderTargetB, scene]);

  useFrame((state, delta) => {
    const { gl } = state;

    if (
      !isActive ||
      state.frameloop === 'never' ||
      !simulationMaterialDOFRef.current ||
      !depthOfFieldMaterialRef.current ||
      !orthoRef.current
    )
      return;

    const targets = [renderTargetA, renderTargetB];
    const writeTarget = targets[pingPong.current];
    const readTarget = targets[1 - pingPong.current];

    // Preserve phase across pauses and discard the first delta on resume.
    if (!shouldReduceMotion && !resumeFrame.current) {
      simulationTime.current += delta;
    }
    resumeFrame.current = false;

    // Set the simulation to read from the previous frame's output
    simulationMaterialDOFRef.current.uniforms.positions.value =
      readTarget.texture;
    simulationMaterialDOFRef.current.uniforms.uTime.value =
      simulationTime.current;
    simulationMaterialDOFRef.current.uniforms.uFrequency.value = frequency;

    gl.setRenderTarget(writeTarget);
    gl.clear();
    gl.render(scene, orthoRef.current);
    gl.setRenderTarget(null);

    depthOfFieldMaterialRef.current.uniforms.positions.value =
      writeTarget.texture;

    pingPong.current = 1 - pingPong.current;
  });

  return (
    <>
      {createPortal(
        <>
          <mesh>
            <simMaterial ref={simulationMaterialDOFRef} args={[size]} />
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[positions, 3]}
              />
              <bufferAttribute attach="attributes-uv" args={[uvs, 2]} />
            </bufferGeometry>
          </mesh>
        </>,
        scene
      )}
      {/*
       * OrthographicCamera setup for FBO (Framebuffer Object) rendering:
       * - Viewport is set to perfect square (-1 to 1 in both axes) to match UV space
       * - This creates a 1:1 mapping between clip space and UV coordinates
       * - near/far set to handle floating point precision:
       * - near is set to smallest possible positive float (1/2^53) to avoid near plane clipping
       * - far is set to 1.0 since we're only rendering a 2D plane for FBO calculations
       */}
      <OrthographicCamera
        ref={orthoRef}
        left={-1}
        right={1}
        top={1}
        bottom={-1}
        near={1 / 2 ** 53}
        far={1}
      />

      <HeroCamera />
      <group position={[0, 0.75, 0]} rotation={[0, 0, -Math.PI * 0.065]}>
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[particles, 3]}
            />
          </bufferGeometry>
          <depthOfFieldMaterial ref={depthOfFieldMaterialRef} />
        </points>
      </group>
      <HalftoneEffect pixelSize={pixelSize} />
    </>
  );
};

const Background = () => {
  const backgroundRef = useRef<THREE.Group>(null);
  const targetRef = useRef<THREE.Object3D>(null);
  const spotlightRef = useRef<THREE.SpotLight>(null);

  useEffect(() => {
    if (targetRef.current && spotlightRef.current) {
      targetRef.current.position.set(-5, 5, -10);
      spotlightRef.current.target = targetRef.current;
      targetRef.current.updateMatrixWorld();
    }
  }, []);

  return (
    <>
      <spotLight
        ref={spotlightRef}
        position={[35, 30, 20]}
        intensity={15.0}
        color="#FFFFFF"
        angle={0.25}
        penumbra={1.0}
        decay={0.25}
      />
      <object3D ref={targetRef} />
      <group ref={backgroundRef}>
        <mesh rotation={[0, 0, 0]} position={[0, 0, -10]}>
          <planeGeometry args={[300, 300]} />
          <meshStandardMaterial color="#0F53B7" />
        </mesh>
        <gridHelper
          args={[50, 120]}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, -4.5]}
        >
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.02} />
        </gridHelper>
      </group>
    </>
  );
};

const RevealCanvas = () => {
  const revealed = useRef(false);

  // Run after the EffectComposer has rendered the first complete scene frame.
  useFrame(({ gl }) => {
    if (revealed.current) return;
    gl.domElement.dataset.ready = 'true';
    revealed.current = true;
  }, 2);

  return null;
};

export const Scene = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [shouldReduceMotion, setShouldReduceMotion] = useState(false);
  const [DPR, setDPR] = useState(1.0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let isInView = false;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setShouldReduceMotion(motionQuery.matches);
    const updateActivity = () => setIsActive(isInView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      isInView = entry.isIntersecting;
      updateActivity();
    });

    observer.observe(container);
    updateMotion();
    motionQuery.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateActivity);

    return () => {
      observer.disconnect();
      motionQuery.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateActivity);
    };
  }, []);

  if (typeof window !== 'undefined' && window.Cypress) {
    return null;
  }

  return (
    <Box
      ref={containerRef}
      css={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        height: 'min(110dvh, 950px)',
        zIndex: 0,
        maskImage: 'linear-gradient(to bottom, black 50%, transparent 100%)',

        // Keep the drawing buffer and camera stable while mobile chrome moves.
        '@media (hover: none) and (pointer: coarse)': {
          height: 'calc(min(110svh, 950px) + var(--home-hero-overscan, 0px))',
          maskImage:
            'linear-gradient(to bottom, black calc(50% + var(--home-hero-overscan, 0px) / 2), transparent 100%)',
        },
      }}
    >
      <Canvas
        id="main-canvas"
        shadows
        dpr={DPR}
        resize={{ debounce: 0 }}
        frameloop={
          isActive ? (shouldReduceMotion ? 'demand' : 'always') : 'never'
        }
      >
        <color attach="background" args={['#090A0E']} />
        {isActive && !shouldReduceMotion ? (
          <PerformanceMonitor
            onDecline={() => setDPR(0.7)}
            onIncline={() => setDPR(1.0)}
          />
        ) : null}
        <Suspense fallback={null}>
          <ParticleLemniscate
            isActive={isActive}
            shouldReduceMotion={shouldReduceMotion}
            frequency={0.3}
            pixelSize={4}
          />
          <Background />
          <RevealCanvas />
        </Suspense>
      </Canvas>
    </Box>
  );
};
