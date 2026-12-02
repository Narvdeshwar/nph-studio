'use client';
import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Float,
  Sparkles,
  OrbitControls,
  Environment,
  Lightformer,
  Html,
  MeshTransmissionMaterial,
  MeshDistortMaterial,
  Line,
  Stars,
} from '@react-three/drei';
import * as THREE from 'three';

export interface NeuralNodeData {
  id: string;
  name: string;
  category: string;
  color: string;
  position: [number, number, number];
  size: number;
  dim: string;
  latency: string;
  throughput: string;
  description: string;
  tags: string[];
}

export const NEURAL_NODES: NeuralNodeData[] = [
  {
    id: 'orchestrator',
    name: 'AI Intent Router & Core',
    category: 'Orchestration',
    color: '#8B5CF6', // Violet
    position: [0, 0, 0],
    size: 0.56,
    dim: '4096-dim',
    latency: '1.2 ms',
    throughput: '2,400 tok/s',
    description: 'Classifies user intent, dispatches parallel retrieval workers, and streams grounded tokens to React 19.',
    tags: ['Intent Routing', 'Streaming', 'Edge Runtime'],
  },
  {
    id: 'embeddings',
    name: '1536-dim Vector Encoder',
    category: 'Ingestion & Chunking',
    color: '#06B6D4', // Cyan
    position: [-2.3, 1.1, -0.7],
    size: 0.36,
    dim: '1536-dim',
    latency: '6.4 ms',
    throughput: '50k chunks/s',
    description: 'Transforms PDFs, SQL rows, and user queries into normalized dense semantic vectors.',
    tags: ['Semantic Chunking', 'Dense Vectors', 'Zero-Copy'],
  },
  {
    id: 'vector-rag',
    name: 'Hybrid pgvector + BM25',
    category: 'Knowledge Retrieval',
    color: '#10B981', // Emerald
    position: [2.35, 0.9, -0.5],
    size: 0.36,
    dim: '10M+ Rows',
    latency: '11.8 ms',
    throughput: '120k QPS',
    description: 'Fuses HNSW vector similarity with sparse keyword search via Reciprocal Rank Fusion.',
    tags: ['pgvector', 'HNSW Index', 'BM25 Fusion'],
  },
  {
    id: 'reranker',
    name: 'Cross-Encoder Reranker',
    category: 'Precision Filter',
    color: '#F59E0B', // Amber
    position: [-1.95, -1.25, 0.85],
    size: 0.34,
    dim: 'Top-K = 6',
    latency: '8.1 ms',
    throughput: '99.4% Recall',
    description: 'Scores candidate chunks against the exact query to eliminate irrelevant context before LLM generation.',
    tags: ['Cross-Attention', 'Noise Filter', 'Citation Lock'],
  },
  {
    id: 'agent-swarm',
    name: 'Multi-Agent Tool Runner',
    category: 'Autonomous Actions',
    color: '#F43F5E', // Rose
    position: [2.05, -1.15, 0.75],
    size: 0.35,
    dim: 'Typed RPC',
    latency: '14.0 ms',
    throughput: '64 Workers',
    description: 'Executes schema-validated CRM updates, SQL queries, and webhook automations with rollback safety.',
    tags: ['Zod Schemas', 'Tool Calling', 'WASM Sandbox'],
  },
  {
    id: 'guardrails',
    name: 'Citation & PII Guardrail',
    category: 'Enterprise Trust',
    color: '#6366F1', // Indigo
    position: [0.35, 2.25, 0.5],
    size: 0.32,
    dim: '0% Leaks',
    latency: '2.3 ms',
    throughput: 'SOC2 Ready',
    description: 'Verifies every claim against retrieved source chunks and redacts PII before streaming to the browser.',
    tags: ['PII Redaction', 'Grounded Audit', 'Prompt Shield'],
  },
  {
    id: 'spatial-ui',
    name: '3D WebGL Client Stream',
    category: 'Frontend Experience',
    color: '#14B8A6', // Teal
    position: [-0.25, -2.15, -0.45],
    size: 0.33,
    dim: '60 FPS',
    latency: '16.6 ms',
    throughput: 'React 19 RSC',
    description: 'Syncs streaming AI responses directly with interactive Three.js 3D scenes and Framer Motion UI.',
    tags: ['Three.js', 'Next.js 16', 'Spatial UX'],
  },
];

const CONNECTIONS: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 6],
  [1, 2],
  [2, 3],
  [3, 5],
  [4, 6],
  [1, 6],
  [5, 6],
];

interface SynapsePulse {
  curveIdx: number;
  reverse: boolean;
  progress: number;
  speed: number;
  color: THREE.Color;
}

const MAX_PULSES = 48;

function SynapseNetwork({
  selectedNodeId,
  onSelectNode,
  stimulusActive,
  expansionRadius,
  synapseSpeed,
  showLabels,
  surgeTrigger,
}: {
  selectedNodeId: string;
  onSelectNode: (node: NeuralNodeData) => void;
  stimulusActive: boolean;
  expansionRadius: number;
  synapseSpeed: number;
  showLabels: boolean;
  surgeTrigger: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const pulseMeshRef = useRef<THREE.InstancedMesh>(null);

  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const pulsesRef = useRef<SynapsePulse[]>([]);
  const surgeDecayRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  const selectedNode = useMemo(
    () => NEURAL_NODES.find((n) => n.id === selectedNodeId) || NEURAL_NODES[0],
    [selectedNodeId]
  );

  const scaledPositions = useMemo(() => {
    return NEURAL_NODES.map((node, idx) => {
      if (idx === 0) return node.position;
      return [
        node.position[0] * expansionRadius,
        node.position[1] * expansionRadius,
        node.position[2] * expansionRadius,
      ] as [number, number, number];
    });
  }, [expansionRadius]);

  const connectionCurves = useMemo(() => {
    return CONNECTIONS.map(([fromIdx, toIdx], i) => {
      const start = new THREE.Vector3(...scaledPositions[fromIdx]);
      const end = new THREE.Vector3(...scaledPositions[toIdx]);
      const mid = start.clone().add(end).multiplyScalar(0.5);

      const offsetDir = new THREE.Vector3(
        Math.sin(i * 1.7),
        Math.cos(i * 2.3),
        Math.sin(i * 3.1)
      ).normalize();
      const arcAmount = start.distanceTo(end) * 0.22;
      mid.addScaledVector(offsetDir, arcAmount);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const points = curve.getPoints(28).map((p) => [p.x, p.y, p.z] as [number, number, number]);

      return { fromIdx, toIdx, curve, points };
    });
  }, [scaledPositions]);

  useEffect(() => {
    if (surgeTrigger > 0) {
      surgeDecayRef.current = 1.0;
      connectionCurves.forEach((conn, curveIdx) => {
        pulsesRef.current.push({
          curveIdx,
          reverse: false,
          progress: 0,
          speed: 1.2 + Math.random() * 0.6,
          color: new THREE.Color(NEURAL_NODES[conn.toIdx].color),
        });
        pulsesRef.current.push({
          curveIdx,
          reverse: true,
          progress: 0.1,
          speed: 1.0 + Math.random() * 0.5,
          color: new THREE.Color(NEURAL_NODES[conn.fromIdx].color),
        });
      });
      if (pulsesRef.current.length > MAX_PULSES) {
        pulsesRef.current = pulsesRef.current.slice(-MAX_PULSES);
      }
    }
  }, [surgeTrigger, connectionCurves]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (surgeDecayRef.current > 0) {
      surgeDecayRef.current = Math.max(0, surgeDecayRef.current - dt * 1.25);
    }

    const boost = stimulusActive ? 2.1 : 1.0;
    const effectiveSpeed = synapseSpeed * (boost + surgeDecayRef.current * 1.5);

    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.05 * synapseSpeed;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        state.pointer.y * 0.14,
        0.04
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        -state.pointer.x * 0.08,
        0.04
      );
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.45 * effectiveSpeed;
      ring1Ref.current.rotation.x += dt * 0.2 * effectiveSpeed;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= dt * 0.4 * effectiveSpeed;
      ring2Ref.current.rotation.z += dt * 0.25 * effectiveSpeed;
    }

    // Expanding 3D Shockwave Ring on Surge
    if (shockwaveRef.current) {
      const waveProgress = 1 - surgeDecayRef.current;
      const scale = 1 + waveProgress * 2.6;
      shockwaveRef.current.scale.setScalar(surgeDecayRef.current > 0.01 ? scale : 0.001);
      const mat = shockwaveRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = surgeDecayRef.current * 0.65;
    }

    // Spawn ambient & stimulus pulses
    const spawnChance = stimulusActive ? 0.35 : 0.85;
    if (Math.random() > spawnChance && pulsesRef.current.length < MAX_PULSES) {
      const curveIdx = Math.floor(Math.random() * connectionCurves.length);
      const reverse = Math.random() > 0.5;
      const conn = connectionCurves[curveIdx];
      pulsesRef.current.push({
        curveIdx,
        reverse,
        progress: 0,
        speed: 0.65 + Math.random() * 0.7,
        color: new THREE.Color(NEURAL_NODES[reverse ? conn.fromIdx : conn.toIdx].color),
      });
    }

    pulsesRef.current.forEach((p) => {
      p.progress += dt * p.speed * effectiveSpeed;
    });
    pulsesRef.current = pulsesRef.current.filter((p) => p.progress <= 1);

    if (pulseMeshRef.current) {
      const count = pulsesRef.current.length;
      for (let i = 0; i < MAX_PULSES; i++) {
        if (i < count) {
          const p = pulsesRef.current[i];
          const conn = connectionCurves[p.curveIdx];
          if (conn) {
            const t = p.reverse ? 1 - p.progress : p.progress;
            conn.curve.getPoint(THREE.MathUtils.clamp(t, 0, 1), tempVec);
            const scaleCurve = Math.sin(p.progress * Math.PI) * (stimulusActive ? 1.55 : 1.05);
            dummy.position.copy(tempVec);
            dummy.scale.setScalar(Math.max(0.01, scaleCurve));
            dummy.updateMatrix();
            pulseMeshRef.current.setMatrixAt(i, dummy.matrix);
            pulseMeshRef.current.setColorAt(i, p.color);
          }
        } else {
          dummy.position.set(0, 0, 0);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          pulseMeshRef.current.setMatrixAt(i, dummy.matrix);
        }
      }
      pulseMeshRef.current.instanceMatrix.needsUpdate = true;
      if (pulseMeshRef.current.instanceColor) {
        pulseMeshRef.current.instanceColor.needsUpdate = true;
      }
    }
  });

  const selectedIdx = NEURAL_NODES.findIndex((n) => n.id === selectedNodeId);

  return (
    <group ref={groupRef}>
      {/* Curved 3D Bezier Neural Filaments */}
      {connectionCurves.map((conn, idx) => {
        const isHighlighted = conn.fromIdx === selectedIdx || conn.toIdx === selectedIdx;
        return (
          <Line
            key={idx}
            points={conn.points}
            color={isHighlighted ? selectedNode.color : '#4C1D95'}
            lineWidth={isHighlighted ? 2.2 : 1}
            transparent
            opacity={isHighlighted ? 0.8 : stimulusActive ? 0.38 : 0.22}
          />
        );
      })}

      {/* Instanced 3D Glowing Energy Pulses */}
      <instancedMesh ref={pulseMeshRef} args={[undefined, undefined, MAX_PULSES]}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* HEROIC CENTRAL LIQUID-GLASS + PLASMA CORE */}
      <group position={scaledPositions[0]}>
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelectNode(NEURAL_NODES[0]);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredNodeId(NEURAL_NODES[0].id);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHoveredNodeId(null);
            document.body.style.cursor = 'auto';
          }}
        >
          <sphereGeometry args={[0.52, 64, 64]} />
          <MeshDistortMaterial
            color={selectedNode.color}
            emissive={selectedNode.color}
            emissiveIntensity={stimulusActive ? 2.8 : 1.8}
            distort={stimulusActive ? 0.6 : 0.42}
            speed={stimulusActive ? 3.5 : 2.0 * synapseSpeed}
            roughness={0.12}
            metalness={0.85}
          />
        </mesh>

        {/* Outer Refractive Liquid Glass Shell */}
        <mesh>
          <sphereGeometry args={[0.92, 64, 64]} />
          <MeshTransmissionMaterial
            transmission={0.96}
            thickness={1.3}
            ior={1.45}
            chromaticAberration={0.12}
            anisotropy={0.3}
            roughness={0.05}
            distortion={0.35}
            distortionScale={0.4}
            temporalDistortion={0.25}
            resolution={512}
            samples={6}
            color="#ffffff"
          />
        </mesh>

        {/* Precision Studio Orbital Rings */}
        <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[1.28, 0.009, 16, 128]} />
          <meshBasicMaterial color={selectedNode.color} transparent opacity={0.65} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh ref={ring2Ref} rotation={[-Math.PI / 4, Math.PI / 5, 0]}>
          <torusGeometry args={[1.52, 0.006, 16, 128]} />
          <meshBasicMaterial color="#06B6D4" transparent opacity={0.45} blending={THREE.AdditiveBlending} />
        </mesh>

        {/* Expanding 3D Shockwave Ring on Surge */}
        <mesh ref={shockwaveRef} rotation={[Math.PI / 2, 0, 0]} scale={0.001}>
          <ringGeometry args={[0.95, 1.05, 64]} />
          <meshBasicMaterial color={selectedNode.color} side={THREE.DoubleSide} transparent opacity={0} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>

      {/* Satellite Cognitive Nodes */}
      {NEURAL_NODES.slice(1).map((node, i) => {
        const idx = i + 1;
        const isSelected = selectedNodeId === node.id;
        const isHovered = hoveredNodeId === node.id;
        const effectiveSize = isSelected ? node.size * 1.25 : isHovered ? node.size * 1.12 : node.size;
        const pos = scaledPositions[idx];

        return (
          <group key={node.id} position={pos}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectNode(node);
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredNodeId(node.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredNodeId(null);
                document.body.style.cursor = 'auto';
              }}
            >
              <sphereGeometry args={[effectiveSize, 48, 48]} />
              <meshPhysicalMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={isSelected ? 2.1 : isHovered ? 1.5 : stimulusActive ? 1.2 : 0.65}
                roughness={0.08}
                metalness={0.25}
                clearcoat={1}
                clearcoatRoughness={0.06}
                iridescence={1}
                iridescenceIOR={1.35}
              />
            </mesh>

            {(isSelected || isHovered) && (
              <mesh rotation={[Math.PI / 2.3, 0.2, 0]}>
                <torusGeometry args={[effectiveSize * 1.55, 0.012, 16, 64]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
              </mesh>
            )}

            {(isSelected || isHovered) && (
              <Sparkles count={18} scale={node.size * 3.5} size={2.2} color={node.color} speed={1.2} />
            )}

            {showLabels && (isSelected || isHovered) && (
              <Html
                position={[0, effectiveSize + 0.35, 0]}
                center
                distanceFactor={8}
                className="pointer-events-none select-none"
              >
                <div className="px-3 py-1 rounded-full text-[10px] font-mono font-bold whitespace-nowrap backdrop-blur-xl bg-black/80 text-white border border-white/25 shadow-[0_0_24px_rgba(0,0,0,0.6)] flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: node.color, boxShadow: `0 0 8px ${node.color}` }}
                  />
                  <span>{node.name}</span>
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {showLabels && (selectedNodeId === NEURAL_NODES[0].id || hoveredNodeId === NEURAL_NODES[0].id) && (
        <Html
          position={[0, 1.25, 0]}
          center
          distanceFactor={8}
          className="pointer-events-none select-none"
        >
          <div className="px-3 py-1 rounded-full text-[10px] font-mono font-bold whitespace-nowrap backdrop-blur-xl bg-black/80 text-white border border-white/25 shadow-2xl flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: NEURAL_NODES[0].color }}
            />
            <span>{NEURAL_NODES[0].name}</span>
          </div>
        </Html>
      )}

      <Sparkles count={160} scale={11} size={2} speed={0.35 * synapseSpeed} opacity={0.45} color="#8B5CF6" />
      <Sparkles count={110} scale={9} size={1.8} speed={0.5 * synapseSpeed} opacity={0.4} color="#06B6D4" />
    </group>
  );
}

export function NeuralSynapseScene({
  selectedNodeId,
  onSelectNode,
  stimulusActive,
  expansionRadius = 1.0,
  synapseSpeed = 1.0,
  autoRotate = true,
  showLabels = true,
  surgeTrigger = 0,
}: {
  selectedNodeId: string;
  onSelectNode: (node: NeuralNodeData) => void;
  stimulusActive: boolean;
  expansionRadius?: number;
  synapseSpeed?: number;
  autoRotate?: boolean;
  showLabels?: boolean;
  surgeTrigger?: number;
}) {
  return (
    <div className="w-full h-full relative">
      <Canvas
        camera={{ position: [0, 0.25, 6.2], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[8, 10, 8]} intensity={1.5} color="#ffffff" />
        <pointLight position={[-6, -4, -4]} intensity={2.5} color="#8B5CF6" distance={15} />
        <pointLight position={[6, 4, 4]} intensity={2.5} color="#06B6D4" distance={15} />

        <Stars radius={35} depth={25} count={1100} factor={2.5} saturation={0.4} fade speed={0.4} />

        <Float speed={1.2 * synapseSpeed} rotationIntensity={0.18} floatIntensity={0.4}>
          <SynapseNetwork
            selectedNodeId={selectedNodeId}
            onSelectNode={onSelectNode}
            stimulusActive={stimulusActive}
            expansionRadius={expansionRadius}
            synapseSpeed={synapseSpeed}
            showLabels={showLabels}
            surgeTrigger={surgeTrigger}
          />
        </Float>

        <OrbitControls
          enableZoom={true}
          minDistance={3.8}
          maxDistance={9.5}
          enablePan={false}
          autoRotate={autoRotate}
          autoRotateSpeed={0.5 * synapseSpeed}
          rotateSpeed={0.65}
          maxPolarAngle={Math.PI / 1.45}
          minPolarAngle={Math.PI / 3.2}
        />

        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer form="circle" intensity={3} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} color="#ffffff" />
            <Lightformer form="rect" intensity={2.5} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[10, 2, 1]} color="#8B5CF6" />
            <Lightformer form="rect" intensity={2.5} rotation-y={-Math.PI / 2} position={[5, -1, 2]} scale={[10, 2, 1]} color="#06B6D4" />
            <Lightformer form="ring" intensity={1.5} rotation-y={Math.PI / 2} position={[0, -5, 0]} scale={8} color="#ffffff" />
          </group>
        </Environment>
      </Canvas>
    </div>
  );
}
