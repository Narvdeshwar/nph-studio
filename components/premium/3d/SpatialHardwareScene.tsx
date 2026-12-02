'use client';
import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Float,
  Sparkles,
  OrbitControls,
  Environment,
  Lightformer,
  MeshDistortMaterial,
  Stars,
} from '@react-three/drei';
import * as THREE from 'three';

export type MaterialFinish = 'cobalt' | 'nebula' | 'emerald' | 'crimson';
export type CameraAngle = 'hero' | 'exploded' | 'blueprint' | 'macro';

export interface FinishConfig {
  id: MaterialFinish;
  name: string;
  bodyColor: string;
  secondaryColor: string;
  accentColor: string;
  rimColor: string;
  metalness: number;
  roughness: number;
  isCrystal?: boolean;
}

export const FINISH_CONFIGS: Record<MaterialFinish, FinishConfig> = {
  cobalt: {
    id: 'cobalt',
    name: 'Aether Cobalt',
    bodyColor: '#1E3A8A',
    secondaryColor: '#0F172A',
    accentColor: '#22D3EE',
    rimColor: '#818CF8',
    metalness: 0.92,
    roughness: 0.16,
  },
  nebula: {
    id: 'nebula',
    name: 'Hyper Nebula',
    bodyColor: '#3B0764',
    secondaryColor: '#1E1B4B',
    accentColor: '#E879F9',
    rimColor: '#38BDF8',
    metalness: 0.88,
    roughness: 0.18,
  },
  emerald: {
    id: 'emerald',
    name: 'Emerald & Gold',
    bodyColor: '#064E3B',
    secondaryColor: '#451A03',
    accentColor: '#34D399',
    rimColor: '#FBBF24',
    metalness: 0.94,
    roughness: 0.14,
  },
  crimson: {
    id: 'crimson',
    name: 'Vision Crystal',
    bodyColor: '#E2E8F0',
    secondaryColor: '#18181B',
    accentColor: '#FB7185',
    rimColor: '#F59E0B',
    metalness: 0.15,
    roughness: 0.05,
    isCrystal: true,
  },
};

function HardwareAssembly({
  finish,
  explodeAmount,
  rotationSpeed,
  cameraAngle,
  pulseTrigger,
}: {
  finish: FinishConfig;
  explodeAmount: number;
  rotationSpeed: number;
  cameraAngle: CameraAngle;
  pulseTrigger: number;
}) {
  const assemblyRef = useRef<THREE.Group>(null);
  const layer1Ref = useRef<THREE.Group>(null);
  const layer2Ref = useRef<THREE.Group>(null);
  const layer3Ref = useRef<THREE.Group>(null);
  const layer4Ref = useRef<THREE.Group>(null);
  const layer5Ref = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ticksRef = useRef<THREE.InstancedMesh>(null);
  const pinsRef = useRef<THREE.InstancedMesh>(null);
  const pulseRef = useRef(0);
  const lastPulseTrigger = useRef(pulseTrigger);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tickCount = 24;
  const pinCount = 16;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (pulseTrigger !== lastPulseTrigger.current) {
      lastPulseTrigger.current = pulseTrigger;
      pulseRef.current = 1.0;
    }
    if (pulseRef.current > 0) {
      pulseRef.current = Math.max(0, pulseRef.current - dt * 1.3);
    }

    if (assemblyRef.current) {
      let targetRotX = 0.45;
      let targetRotZ = -0.15;
      let targetScale = 1.05;

      if (cameraAngle === 'exploded') {
        targetRotX = 0.65;
        targetRotZ = 0.25;
        targetScale = 0.94;
      } else if (cameraAngle === 'blueprint') {
        targetRotX = 1.45;
        targetRotZ = 0;
        targetScale = 1.08;
      } else if (cameraAngle === 'macro') {
        targetRotX = 0.22;
        targetRotZ = -0.08;
        targetScale = 1.35;
      }

      assemblyRef.current.rotation.x = THREE.MathUtils.lerp(
        assemblyRef.current.rotation.x,
        targetRotX + state.pointer.y * 0.16,
        0.05
      );
      assemblyRef.current.rotation.z = THREE.MathUtils.lerp(
        assemblyRef.current.rotation.z,
        targetRotZ - state.pointer.x * 0.12,
        0.05
      );
      assemblyRef.current.rotation.y += dt * 0.2 * rotationSpeed;
      assemblyRef.current.scale.setScalar(
        THREE.MathUtils.lerp(assemblyRef.current.scale.x, targetScale + pulseRef.current * 0.09, 0.08)
      );
    }

    const e = explodeAmount;
    if (layer1Ref.current) {
      layer1Ref.current.position.y = THREE.MathUtils.lerp(layer1Ref.current.position.y, 0.38 + e * 1.4, 0.08);
    }
    if (layer2Ref.current) {
      layer2Ref.current.position.y = THREE.MathUtils.lerp(layer2Ref.current.position.y, 0.15 + e * 0.68, 0.08);
    }
    if (layer3Ref.current) {
      layer3Ref.current.position.y = THREE.MathUtils.lerp(layer3Ref.current.position.y, 0, 0.08);
    }
    if (layer4Ref.current) {
      layer4Ref.current.position.y = THREE.MathUtils.lerp(layer4Ref.current.position.y, -0.22 - e * 0.68, 0.08);
    }
    if (layer5Ref.current) {
      layer5Ref.current.position.y = THREE.MathUtils.lerp(layer5Ref.current.position.y, -0.45 - e * 1.4, 0.08);
    }

    if (ringARef.current) {
      ringARef.current.rotation.z += dt * 0.85 * rotationSpeed + pulseRef.current * 0.09;
      ringARef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.8) * 0.25;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= dt * 1.15 * rotationSpeed + pulseRef.current * 0.11;
      ringBRef.current.rotation.y = Math.cos(state.clock.elapsedTime * 0.6) * 0.25;
    }

    if (ticksRef.current) {
      for (let i = 0; i < tickCount; i++) {
        const angle = (i / tickCount) * Math.PI * 2;
        const radius = 1.48;
        dummy.position.set(Math.cos(angle) * radius, 0.05, Math.sin(angle) * radius);
        dummy.rotation.set(0, -angle, 0);
        dummy.scale.set(i % 6 === 0 ? 1.5 : 1, 1, 1);
        dummy.updateMatrix();
        ticksRef.current.setMatrixAt(i, dummy.matrix);
      }
      ticksRef.current.instanceMatrix.needsUpdate = true;
    }

    if (pinsRef.current) {
      for (let i = 0; i < pinCount; i++) {
        const angle = (i / pinCount) * Math.PI * 2;
        const radius = 0.85;
        dummy.position.set(Math.cos(angle) * radius, 0.12, Math.sin(angle) * radius);
        dummy.rotation.set(0, -angle, 0);
        dummy.scale.set(1, 1 + Math.sin(state.clock.elapsedTime * 3 + i) * 0.22, 1);
        dummy.updateMatrix();
        pinsRef.current.setMatrixAt(i, dummy.matrix);
      }
      pinsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={assemblyRef}>
      {/* LAYER 1: Razor-Sharp Sapphire Crystal Lens (Zero FBO Blur) */}
      <group ref={layer1Ref}>
        <mesh>
          <cylinderGeometry args={[1.38, 1.45, 0.08, 64]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={0.16}
            roughness={0.02}
            metalness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.02}
            ior={1.52}
            reflectivity={1}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.38, 0.018, 16, 128]} />
          <meshBasicMaterial color={finish.accentColor} />
        </mesh>
      </group>

      {/* LAYER 2: Machined Outer Bezel & 24 Radial Ticks */}
      <group ref={layer2Ref}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.55, 0.14, 32, 128]} />
          {finish.isCrystal ? (
            <meshPhysicalMaterial
              color={finish.bodyColor}
              transparent
              opacity={0.42}
              metalness={0.1}
              roughness={0.03}
              clearcoat={1}
              clearcoatRoughness={0.03}
              ior={1.5}
              reflectivity={1}
            />
          ) : (
            <meshPhysicalMaterial
              color={finish.bodyColor}
              metalness={finish.metalness}
              roughness={finish.roughness}
              clearcoat={1}
              clearcoatRoughness={0.06}
            />
          )}
        </mesh>

        <instancedMesh ref={ticksRef} args={[undefined, undefined, tickCount]}>
          <boxGeometry args={[0.1, 0.03, 0.025]} />
          <meshBasicMaterial color={finish.rimColor} toneMapped={false} />
        </instancedMesh>
      </group>

      {/* LAYER 3: Kinetic Gyroscopic Core & Rings */}
      <group ref={layer3Ref}>
        <mesh ref={ringARef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.18, 0.035, 16, 96]} />
          <meshStandardMaterial
            color={finish.rimColor}
            emissive={finish.rimColor}
            emissiveIntensity={0.45}
            metalness={0.95}
            roughness={0.12}
          />
        </mesh>

        <mesh ref={ringBRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.92, 0.022, 16, 96]} />
          <meshBasicMaterial color={finish.accentColor} transparent opacity={0.95} />
        </mesh>

        {/* Central Plasma Quantum Core */}
        <mesh>
          <sphereGeometry args={[0.52, 64, 64]} />
          <MeshDistortMaterial
            color={finish.accentColor}
            emissive={finish.accentColor}
            emissiveIntensity={2.3}
            distort={0.42}
            speed={2.6 * rotationSpeed}
            roughness={0.1}
            metalness={0.8}
          />
        </mesh>
      </group>

      {/* LAYER 4: Neural Silicon Wafer Substrate */}
      <group ref={layer4Ref}>
        <mesh>
          <cylinderGeometry args={[1.25, 1.32, 0.14, 8]} />
          <meshStandardMaterial
            color={finish.secondaryColor}
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
        <instancedMesh ref={pinsRef} args={[undefined, undefined, pinCount]}>
          <boxGeometry args={[0.06, 0.12, 0.06]} />
          <meshStandardMaterial
            color={finish.accentColor}
            emissive={finish.accentColor}
            emissiveIntensity={1.8}
          />
        </instancedMesh>
      </group>

      {/* LAYER 5: Lower Thermal & Magnetic Base */}
      <group ref={layer5Ref}>
        <mesh>
          <cylinderGeometry args={[1.45, 1.35, 0.18, 64]} />
          <meshPhysicalMaterial
            color={finish.bodyColor}
            metalness={finish.metalness}
            roughness={finish.roughness}
            clearcoat={0.9}
          />
        </mesh>
        <mesh position={[0, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.15, 0.02, 16, 96]} />
          <meshBasicMaterial color={finish.rimColor} transparent opacity={0.85} />
        </mesh>
      </group>

      <Sparkles count={85} scale={6.5} size={2.2} speed={0.4 * rotationSpeed} color={finish.accentColor} opacity={0.6} />
      <Sparkles count={45} scale={5.5} size={1.8} speed={0.5 * rotationSpeed} color={finish.rimColor} opacity={0.45} />
    </group>
  );
}

export function SpatialHardwareScene({
  finishId,
  explodeAmount,
  rotationSpeed,
  cameraAngle,
  autoRotate,
  pulseTrigger,
}: {
  finishId: MaterialFinish;
  explodeAmount: number;
  rotationSpeed: number;
  cameraAngle: CameraAngle;
  autoRotate: boolean;
  pulseTrigger: number;
}) {
  const finish = FINISH_CONFIGS[finishId];

  return (
    <div className="w-full h-full relative">
      <Canvas
        camera={{ position: [0, 0.6, 5.8], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <ambientLight intensity={0.3} />
        <directionalLight position={[6, 10, 8]} intensity={1.8} color="#ffffff" />
        <pointLight position={[0, 0, 0]} intensity={3.8} color={finish.accentColor} distance={9} />
        <pointLight position={[-5, -4, 4]} intensity={2.0} color={finish.rimColor} distance={12} />

        <Stars radius={35} depth={25} count={1000} factor={2.3} saturation={0.4} fade speed={0.35} />

        <Float speed={1.4} rotationIntensity={0.14} floatIntensity={0.38}>
          <HardwareAssembly
            finish={finish}
            explodeAmount={explodeAmount}
            rotationSpeed={rotationSpeed}
            cameraAngle={cameraAngle}
            pulseTrigger={pulseTrigger}
          />
        </Float>

        <OrbitControls
          enableZoom={true}
          minDistance={3.6}
          maxDistance={9.0}
          enablePan={false}
          autoRotate={autoRotate}
          autoRotateSpeed={0.55 * rotationSpeed}
          rotateSpeed={0.65}
        />

        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer form="circle" intensity={3.5} rotation-x={Math.PI / 2} position={[0, 5, -8]} scale={2.5} color="#ffffff" />
            <Lightformer form="rect" intensity={2.8} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[10, 2, 1]} color={finish.accentColor} />
            <Lightformer form="rect" intensity={2.4} rotation-y={-Math.PI / 2} position={[5, -1, 2]} scale={[10, 2, 1]} color={finish.rimColor} />
          </group>
        </Environment>
      </Canvas>
    </div>
  );
}
