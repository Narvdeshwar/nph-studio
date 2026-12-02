'use client';

import { Suspense, useState, useRef, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, OrbitControls, Environment, Lightformer, ContactShadows, Center } from '@react-three/drei';
import * as THREE from 'three';
import {
  IconDownload,
  IconUpload,
  IconRotateClockwise,
  IconCube,
  IconEye,
  IconRefresh,
  IconMoodSmile,
  IconCamera,
} from '@tabler/icons-react';

const DEFAULT_GLB_URL = '/models/real-man.glb';

export type ExpressionType = 'neutral' | 'smile' | 'smirk' | 'surprised' | 'focused' | 'wink';
export type GlbCameraView = 'full' | 'face' | 'suit';

const EXPRESSIONS: { id: ExpressionType; label: string }[] = [
  { id: 'neutral', label: 'Neutral' },
  { id: 'smile', label: 'Smile' },
  { id: 'smirk', label: 'Smirk' },
  { id: 'surprised', label: 'Surprised' },
  { id: 'focused', label: 'Focused' },
  { id: 'wink', label: 'Wink' },
];

const JACKET_TINTS = [
  { name: 'Noir & Crimson', jacket: '#16181f', trim: '#e11d48' },
  { name: 'Cobalt & Cyan', jacket: '#1e3a8a', trim: '#22d3ee' },
  { name: 'Emerald & Gold', jacket: '#064e3b', trim: '#fbbf24' },
  { name: 'Ivory & Onyx', jacket: '#e7e0d3', trim: '#18181b' },
];

// Generate crisp GPU procedural PBR textures for human skin, suiting wool, and hair
function useHumanGlbTextures() {
  return useMemo(() => {
    if (typeof document === 'undefined') {
      return { skinBump: null, suitBump: null, hairBump: null };
    }

    const makeTex = (draw: (ctx: CanvasRenderingContext2D, s: number) => void, repeat: number) => {
      const s = 256;
      const canvas = document.createElement('canvas');
      canvas.width = s;
      canvas.height = s;
      const ctx = canvas.getContext('2d');
      if (ctx) draw(ctx, s);
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat, repeat);
      tex.anisotropy = 16;
      tex.needsUpdate = true;
      return tex;
    };

    // 1. Human skin micro-pore texture
    const skinBump = makeTex((ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 2) {
        for (let x = 0; x < s; x += 2) {
          const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
          const v = Math.floor(114 + h * 28);
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }, 12);

    // 2. Fine woven wool suiting twill
    const suitBump = makeTex((ctx, s) => {
      ctx.fillStyle = '#787878';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#a4a4a4';
      ctx.lineWidth = 1.4;
      for (let i = -s; i < s * 2; i += 4) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + s, s);
        ctx.stroke();
      }
    }, 18);

    // 3. Directional hair strand grain
    const hairBump = makeTex((ctx, s) => {
      ctx.fillStyle = '#707070';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 3) {
        ctx.fillStyle = x % 6 === 0 ? '#a8a8a8' : '#505050';
        ctx.fillRect(x, 0, 1.5, s);
      }
    }, 10);

    return { skinBump, suitBump, hairBump };
  }, []);
}

function CameraRig({ cameraView }: { cameraView: GlbCameraView }) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0.4, 4.2));

  useEffect(() => {
    if (cameraView === 'face') {
      targetPos.current.set(0, 1.08, 1.45);
    } else if (cameraView === 'suit') {
      targetPos.current.set(0.35, 0.45, 2.35);
    } else {
      targetPos.current.set(0, 0.4, 4.2);
    }
  }, [cameraView]);

  useFrame(() => {
    camera.position.lerp(targetPos.current, 0.08);
  });

  return null;
}

function GlbCharacterMesh({
  url,
  jacketColor,
  trimColor,
  wireframe,
  autoRotate,
  expression,
  onStats,
}: {
  url: string;
  jacketColor: string;
  trimColor: string;
  wireframe: boolean;
  autoRotate: boolean;
  expression: ExpressionType;
  onStats: (meshCount: number) => void;
}) {
  const { scene } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);
  const { skinBump, suitBump, hairBump } = useHumanGlbTextures();

  // Cache named facial rig nodes for smooth real-time expression animation
  const rigRefs = useRef<{
    headGroup?: THREE.Object3D;
    leftBrow?: THREE.Object3D;
    rightBrow?: THREE.Object3D;
    leftLid?: THREE.Object3D;
    rightLid?: THREE.Object3D;
    upperLip?: THREE.Object3D;
    lowerLip?: THREE.Object3D;
    mouthGroup?: THREE.Object3D;
    leftEye?: THREE.Object3D;
    rightEye?: THREE.Object3D;
  }>({});

  useEffect(() => {
    let count = 0;
    const refs: typeof rigRefs.current = {};

    scene.traverse((obj) => {
      if (obj.name === 'HeadGroup') refs.headGroup = obj;
      if (obj.name === 'LeftEyebrow') refs.leftBrow = obj;
      if (obj.name === 'RightEyebrow') refs.rightBrow = obj;
      if (obj.name === 'LeftEyelid') refs.leftLid = obj;
      if (obj.name === 'RightEyelid') refs.rightLid = obj;
      if (obj.name === 'UpperLip') refs.upperLip = obj;
      if (obj.name === 'LowerLip') refs.lowerLip = obj;
      if (obj.name === 'MouthGroup') refs.mouthGroup = obj;
      if (obj.name === 'LeftEyeGroup') refs.leftEye = obj;
      if (obj.name === 'RightEyeGroup') refs.rightEye = obj;

      if ((obj as THREE.Mesh).isMesh) {
        count += 1;
        const mesh = obj as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat) {
          mat.wireframe = wireframe;
          if (mat.name === 'SkinMaterial' && skinBump) {
            mat.bumpMap = skinBump;
            mat.bumpScale = 0.004;
            mat.roughness = 0.48;
          } else if ((mat.name === 'JacketMaterial' || mat.name === 'TrouserMaterial') && suitBump) {
            mat.bumpMap = suitBump;
            mat.bumpScale = 0.012;
            if (mat.name === 'JacketMaterial') mat.color.set(jacketColor);
          } else if (mat.name === 'HairMaterial' && hairBump) {
            mat.bumpMap = hairBump;
            mat.bumpScale = 0.016;
          } else if (mat.name === 'TrimMaterial') {
            mat.color.set(trimColor);
          }
          mat.needsUpdate = true;
        }
      }
    });

    rigRefs.current = refs;
    onStats(count);
  }, [scene, jacketColor, trimColor, wireframe, skinBump, suitBump, hairBump, onStats]);

  // Animate live human facial expressions, natural auto-blink, and pointer eye-tracking
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += dt * 0.25;
    }

    const r = rigRefs.current;

    // Subtle human head & eye tracking toward cursor
    if (r.headGroup) {
      const targetHeadY = state.pointer.x * 0.22 + (expression === 'smirk' ? 0.08 : 0);
      const targetHeadX = -state.pointer.y * 0.1 + (expression === 'focused' ? 0.06 : 0);
      r.headGroup.rotation.y = THREE.MathUtils.lerp(r.headGroup.rotation.y, targetHeadY, 0.08);
      r.headGroup.rotation.x = THREE.MathUtils.lerp(r.headGroup.rotation.x, targetHeadX, 0.08);
    }

    // Natural auto-blink every ~3.5 seconds
    const blinkCycle = t % 3.6;
    const isAutoBlinking = blinkCycle > 3.44;

    // Expression targets
    let lBrowY = 0.056;
    let rBrowY = 0.056;
    let lBrowRot = Math.PI / 2 + 0.05;
    let rBrowRot = Math.PI / 2 - 0.05;
    let lLidRot = -0.75;
    let rLidRot = -0.75;
    let upperLipY = 0.005;
    let lowerLipY = -0.006;
    let mouthScaleX = 1.0;
    let mouthRotZ = 0;

    if (expression === 'smile') {
      lBrowY = 0.064;
      rBrowY = 0.064;
      upperLipY = 0.009;
      lowerLipY = -0.012;
      mouthScaleX = 1.28;
    } else if (expression === 'smirk') {
      lBrowY = 0.068;
      rBrowY = 0.052;
      lBrowRot = Math.PI / 2 + 0.16;
      mouthRotZ = 0.14;
      mouthScaleX = 1.15;
    } else if (expression === 'surprised') {
      lBrowY = 0.078;
      rBrowY = 0.078;
      lLidRot = -1.15;
      rLidRot = -1.15;
      upperLipY = 0.014;
      lowerLipY = -0.024;
      mouthScaleX = 0.72;
    } else if (expression === 'focused') {
      lBrowY = 0.048;
      rBrowY = 0.048;
      lBrowRot = Math.PI / 2 - 0.16;
      rBrowRot = Math.PI / 2 + 0.16;
      lLidRot = -0.45;
      rLidRot = -0.45;
      mouthScaleX = 0.92;
    } else if (expression === 'wink') {
      lBrowY = 0.064;
      rBrowY = 0.048;
      rLidRot = 0.18; // Right eye closed
      mouthRotZ = 0.1;
      mouthScaleX = 1.2;
      lowerLipY = -0.011;
    }

    if (isAutoBlinking) {
      lLidRot = 0.2;
      rLidRot = 0.2;
    }

    if (r.leftBrow) {
      r.leftBrow.position.y = THREE.MathUtils.lerp(r.leftBrow.position.y, lBrowY, 0.15);
      r.leftBrow.rotation.z = THREE.MathUtils.lerp(r.leftBrow.rotation.z, lBrowRot, 0.15);
    }
    if (r.rightBrow) {
      r.rightBrow.position.y = THREE.MathUtils.lerp(r.rightBrow.position.y, rBrowY, 0.15);
      r.rightBrow.rotation.z = THREE.MathUtils.lerp(r.rightBrow.rotation.z, rBrowRot, 0.15);
    }
    if (r.leftLid) {
      r.leftLid.rotation.x = THREE.MathUtils.lerp(r.leftLid.rotation.x, lLidRot, 0.25);
    }
    if (r.rightLid) {
      r.rightLid.rotation.x = THREE.MathUtils.lerp(r.rightLid.rotation.x, rLidRot, 0.25);
    }
    if (r.upperLip) {
      r.upperLip.position.y = THREE.MathUtils.lerp(r.upperLip.position.y, upperLipY, 0.15);
    }
    if (r.lowerLip) {
      r.lowerLip.position.y = THREE.MathUtils.lerp(r.lowerLip.position.y, lowerLipY, 0.15);
    }
    if (r.mouthGroup) {
      r.mouthGroup.scale.x = THREE.MathUtils.lerp(r.mouthGroup.scale.x, mouthScaleX, 0.15);
      r.mouthGroup.rotation.z = THREE.MathUtils.lerp(r.mouthGroup.rotation.z, mouthRotZ, 0.15);
    }
  });

  return (
    <group ref={groupRef}>
      <Center>
        <primitive object={scene} scale={1.18} />
      </Center>
    </group>
  );
}

useGLTF.preload(DEFAULT_GLB_URL);

export function RealManGlbSection() {
  const [glbUrl, setGlbUrl] = useState<string>(DEFAULT_GLB_URL);
  const [fileName, setFileName] = useState<string>('real-man.glb');
  const [tintIdx, setTintIdx] = useState(0);
  const [expression, setExpression] = useState<ExpressionType>('smile');
  const [cameraView, setCameraView] = useState<GlbCameraView>('face');
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [meshCount, setMeshCount] = useState<number>(30);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeTint = JACKET_TINTS[tintIdx];

  const handleGlbUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setFileName(file.name);
    setGlbUrl((prev) => {
      if (prev !== DEFAULT_GLB_URL) URL.revokeObjectURL(prev);
      return objectUrl;
    });
  };

  const handleResetDefault = () => {
    setFileName('real-man.glb');
    setGlbUrl((prev) => {
      if (prev !== DEFAULT_GLB_URL) URL.revokeObjectURL(prev);
      return DEFAULT_GLB_URL;
    });
  };

  return (
    <section className="relative z-10 py-28 px-4 sm:px-8 max-w-7xl mx-auto border-t border-white/10">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest mb-3 text-cyan-400">
            <IconCube size={16} />
            glTF 2.0 Binary (.GLB) Expressive Human Character
          </div>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
            Real 3D Man{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-rose-400">
              .GLB Asset Studio.
            </span>
          </h2>
        </div>
        <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
          High-detail human <code className="text-white">/models/real-man.glb</code> with procedural skin pores, wool suiting textures, auto-blinking, and live facial expressions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Live .GLB 3D Viewport */}
        <div className="lg:col-span-8 h-[540px] sm:h-[640px] rounded-3xl bg-[#05060b] border border-white/15 relative overflow-hidden shadow-2xl">
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/75 border border-white/15 backdrop-blur-xl text-[10px] font-mono text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{fileName}</span>
            <span className="text-zinc-600">|</span>
            <span className="text-cyan-400 capitalize">{expression}</span>
          </div>

          <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
            <button
              onClick={() => setWireframe(!wireframe)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-mono font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                wireframe
                  ? 'bg-cyan-400 text-black border-cyan-400'
                  : 'bg-black/70 text-zinc-300 border-white/15 hover:text-white'
              }`}
            >
              <IconEye size={13} />
              <span>Wireframe</span>
            </button>

            <button
              onClick={() => setAutoRotate(!autoRotate)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-mono font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                autoRotate
                  ? 'bg-white text-black border-white'
                  : 'bg-black/70 text-zinc-300 border-white/15 hover:text-white'
              }`}
            >
              <IconRotateClockwise size={13} className={autoRotate ? 'animate-spin' : ''} />
              <span>Orbit</span>
            </button>
          </div>

          {/* Camera Focus Pills inside Viewport Bottom */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 p-1 rounded-full bg-black/75 border border-white/15 backdrop-blur-xl">
            <span className="pl-2.5 pr-1 text-[10px] font-mono text-zinc-400 flex items-center gap-1">
              <IconCamera size={12} /> View:
            </span>
            {([
              { id: 'face' as const, label: 'Face Close-Up' },
              { id: 'suit' as const, label: 'Suit Texture' },
              { id: 'full' as const, label: 'Full Body' },
            ]).map((v) => (
              <button
                key={v.id}
                onClick={() => setCameraView(v.id)}
                className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase transition-all cursor-pointer ${
                  cameraView === v.id ? 'bg-white text-black font-bold' : 'text-zinc-300 hover:text-white'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          <Canvas
            camera={{ position: [0, 1.08, 1.45], fov: 40 }}
            dpr={[1.5, 2.5]}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              precision: 'highp',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.15,
            }}
          >
            <CameraRig cameraView={cameraView} />
            <ambientLight intensity={0.65} />
            <directionalLight position={[4, 7, 6]} intensity={2.1} color="#fff7ed" />
            <directionalLight position={[-5, 4, -3]} intensity={1.2} color="#bae6fd" />
            <spotLight position={[-4, 5, 4]} angle={0.45} penumbra={0.8} intensity={2.2} color={activeTint.trim} />

            <Suspense fallback={null}>
              <GlbCharacterMesh
                url={glbUrl}
                jacketColor={activeTint.jacket}
                trimColor={activeTint.trim}
                wireframe={wireframe}
                autoRotate={autoRotate}
                expression={expression}
                onStats={setMeshCount}
              />
            </Suspense>

            <ContactShadows position={[0, -1.55, 0]} opacity={0.6} scale={5} blur={2} far={3} />
            <OrbitControls enableZoom={true} minDistance={0.9} maxDistance={7.5} enablePan={false} />

            <Environment resolution={512}>
              <group rotation={[-Math.PI / 3, 0, 1]}>
                <Lightformer form="circle" intensity={3} rotation-x={Math.PI / 2} position={[0, 5, -8]} scale={3} color="#fff7ed" />
                <Lightformer form="rect" intensity={2.2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[10, 2, 1]} color={activeTint.trim} />
                <Lightformer form="rect" intensity={2.0} rotation-y={-Math.PI / 2} position={[5, -1, 2]} scale={[10, 2, 1]} color="#ffffff" />
              </group>
            </Environment>
          </Canvas>
        </div>

        {/* Right: Facial Expressions, Material Override, Upload & Download */}
        <div className="lg:col-span-4 p-6 sm:p-8 rounded-3xl bg-white/[0.03] border border-white/12 backdrop-blur-2xl flex flex-col justify-between gap-5">
          <div className="space-y-5">
            {/* 01 / Live Facial Expressions */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold flex items-center gap-1.5 mb-2.5">
                <IconMoodSmile size={14} /> 01 / Live Facial Expressions
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {EXPRESSIONS.map((exp) => (
                  <button
                    key={exp.id}
                    onClick={() => {
                      setExpression(exp.id);
                      setCameraView('face');
                    }}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                      expression === exp.id
                        ? 'bg-white text-black shadow-md'
                        : 'bg-white/5 text-zinc-300 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {exp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 02 / Suit Material Override */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                02 / Live .GLB Suit Texture
              </span>
              <div className="grid grid-cols-2 gap-2">
                {JACKET_TINTS.map((t, idx) => (
                  <button
                    key={t.name}
                    onClick={() => setTintIdx(idx)}
                    className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      tintIdx === idx
                        ? 'bg-white/15 border-white text-white font-bold'
                        : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="w-3 h-3 rounded-full border border-white/30" style={{ backgroundColor: t.jacket }} />
                      <span className="w-3 h-3 rounded-full border border-white/30" style={{ backgroundColor: t.trim }} />
                    </div>
                    <span className="text-[11px] block truncate">{t.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 03 / Custom .GLB Upload */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                03 / Test Any Custom .GLB File
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".glb,.gltf"
                onChange={handleGlbUpload}
                className="hidden"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 py-2.5 px-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <IconUpload size={15} className="text-cyan-400" />
                  <span>Load Custom .GLB</span>
                </button>
                {glbUrl !== DEFAULT_GLB_URL && (
                  <button
                    onClick={handleResetDefault}
                    title="Reset to real-man.glb"
                    className="p-2.5 rounded-2xl bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-300 cursor-pointer"
                  >
                    <IconRefresh size={16} />
                  </button>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/50 border border-white/10 font-mono text-[10px] space-y-1.5 text-zinc-400">
              <div className="flex justify-between">
                <span>Textures:</span>
                <span className="text-white font-bold">Skin Pore + Suit Twill + Hair</span>
              </div>
              <div className="flex justify-between">
                <span>Mesh Nodes:</span>
                <span className="text-emerald-400">{meshCount} Articulated Parts</span>
              </div>
            </div>
          </div>

          <a
            href="/models/real-man.glb"
            download="real-man.glb"
            className="w-full py-3.5 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest hover:brightness-95 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-xl"
          >
            <IconDownload size={16} />
            <span>Download real-man.glb</span>
          </a>
        </div>
      </div>
    </section>
  );
}
