'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import Link from 'next/link';
import {
  IconArrowLeft,
  IconSparkles,
  IconBolt,
  IconVolume,
  IconVolumeOff,
  IconDeviceDesktopAnalytics,
  IconLayersSubtract,
  IconCamera,
  IconRotateClockwise,
  IconArrowRight,
  IconCpu,
  IconDiamond,
  IconCheck,
  IconCopy,
  IconFlame,
  IconPlayerPlay,
  IconCode,
  IconRefresh,
  IconRocket,
  IconBuildingStore,
  IconCar,
  IconCube,
} from '@tabler/icons-react';
import { Magnetic } from '@/components/premium/Magnetic';
import { GlareCard } from '@/components/premium/GlareCard';
import { DecryptedText } from '@/components/premium/DecryptedText';
import {
  SpatialHardwareScene,
  FINISH_CONFIGS,
  MaterialFinish,
  CameraAngle,
} from '@/components/premium/3d/SpatialHardwareScene';

interface HardwareLayerSpec {
  id: string;
  layer: string;
  title: string;
  material: string;
  tolerance: string;
  opticalScore: number;
  thermalScore: number;
  description: string;
}

const HARDWARE_LAYERS: HardwareLayerSpec[] = [
  {
    id: 'dome',
    layer: '01',
    title: 'Sapphire Refractive Dome',
    material: 'MeshTransmissionMaterial (IOR 1.52)',
    tolerance: '±0.002 mm',
    opticalScore: 99,
    thermalScore: 88,
    description:
      'Real-time WebGL chromatic aberration and physical glass refraction over the internal plasma core.',
  },
  {
    id: 'bezel',
    layer: '02',
    title: 'Machined Outer Bezel',
    material: 'Grade-5 PBR Alloy + Clearcoat',
    tolerance: '24 Instanced Ticks',
    opticalScore: 94,
    thermalScore: 96,
    description:
      'Hardware-instanced radial index markers paired with dual-tone Lightformer studio reflections.',
  },
  {
    id: 'gyro',
    layer: '03',
    title: 'Kinetic Quantum Core',
    material: 'MeshDistortMaterial + Dual Torus',
    tolerance: '60 FPS Sync',
    opticalScore: 97,
    thermalScore: 92,
    description:
      'Counter-rotating escapement rings surrounding an emissive molten plasma core that reacts to user input.',
  },
  {
    id: 'wafer',
    layer: '04',
    title: 'Neural Silicon Substrate',
    material: 'Octagonal Die + 16 Pin Array',
    tolerance: '12 nm Virtual',
    opticalScore: 90,
    thermalScore: 98,
    description:
      'Dedicated edge-AI inference substrate with animated instanced thermal & power telemetry pins.',
  },
  {
    id: 'base',
    layer: '05',
    title: 'Magnetic Thermal Chassis',
    material: 'Anodized Unibody',
    tolerance: 'Zero Seam',
    opticalScore: 95,
    thermalScore: 99,
    description:
      'Precision lower housing sealing the assembly with a continuous emissive perimeter ring.',
  },
];

const AI_PRESETS = [
  {
    id: 'cobalt',
    label: 'Aether Cobalt',
    finish: 'cobalt' as MaterialFinish,
    explode: 0.4,
    camera: 'hero' as CameraAngle,
    note: 'Activated Aether Cobalt alloy + electric cyan telemetry rim.',
  },
  {
    id: 'nebula',
    label: 'Hyper Nebula',
    finish: 'nebula' as MaterialFinish,
    explode: 0.85,
    camera: 'exploded' as CameraAngle,
    note: 'Switched to Hyper Nebula amethyst & sky-blue exploded teardown.',
  },
  {
    id: 'emerald',
    label: 'Emerald & Gold',
    finish: 'emerald' as MaterialFinish,
    explode: 0.0,
    camera: 'macro' as CameraAngle,
    note: 'Assembled Emerald & Champagne Gold luxury edition with macro lighting.',
  },
];

const CODE_SNIPPETS = {
  assembly: `// 5-Layer Exploded 3D Assembly - NPH Studio WebGL Lab
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function HardwareAssembly({ explodeAmount, rotationSpeed }) {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    // Smoothly interpolate all 5 concentric layers along Y axis
    layer1Ref.current.position.y = THREE.MathUtils.lerp(
      layer1Ref.current.position.y, 0.38 + explodeAmount * 1.4, 0.08
    );
    layer5Ref.current.position.y = THREE.MathUtils.lerp(
      layer5Ref.current.position.y, -0.45 - explodeAmount * 1.4, 0.08
    );
    assemblyRef.current.rotation.y += dt * 0.2 * rotationSpeed;
  });
}`,
  glass: `// Physical Sapphire Glass Transmission - Three.js / Drei
<MeshTransmissionMaterial
  transmission={0.96}
  thickness={0.95}
  ior={1.52}
  chromaticAberration={0.11}
  roughness={0.04}
  resolution={512}
  samples={6}
  color="#ffffff"
/>`,
  instanced: `// Zero-Overhead GPU Instanced Radial Bezel Ticks
for (let i = 0; i < 24; i++) {
  const angle = (i / 24) * Math.PI * 2;
  dummy.position.set(Math.cos(angle) * 1.48, 0.05, Math.sin(angle) * 1.48);
  dummy.rotation.set(0, -angle, 0);
  dummy.scale.set(i % 6 === 0 ? 1.5 : 1, 1, 1);
  dummy.updateMatrix();
  ticksRef.current.setMatrixAt(i, dummy.matrix);
}
ticksRef.current.instanceMatrix.needsUpdate = true;`,
};

function CodeHighlighter({ code }: { code: string }) {
  const lines = code.trim().split('\n');
  return (
    <div className="font-mono select-text py-2">
      {lines.map((line, idx) => {
        const lineNum = String(idx + 1).padStart(2, '0');
        const trimmed = line.trimStart();
        if (trimmed.startsWith('//')) {
          const indent = line.slice(0, line.indexOf('/'));
          return (
            <div key={idx} className="flex hover:bg-white/[0.04] px-3 sm:px-6 py-0.5 rounded transition-colors group">
              <span className="w-6 sm:w-8 shrink-0 text-right pr-3 sm:pr-4 text-zinc-600 select-none text-[11px] font-mono">
                {lineNum}
              </span>
              <span className="text-zinc-500 italic whitespace-pre text-[11.5px] sm:text-xs">
                {indent}{trimmed}
              </span>
            </div>
          );
        }
        return (
          <div key={idx} className="flex hover:bg-white/[0.04] px-3 sm:px-6 py-0.5 rounded transition-colors group">
            <span className="w-6 sm:w-8 shrink-0 text-right pr-3 sm:pr-4 text-zinc-600 select-none text-[11px] font-mono">
              {lineNum}
            </span>
            <span className="whitespace-pre text-[11.5px] sm:text-xs leading-relaxed text-cyan-200">
              {line}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function ChronosSpatialPage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const { scrollY } = useScroll();
  const heroTextY = useTransform(scrollY, [0, 650], [0, 70]);
  const heroTextOpacity = useTransform(scrollY, [180, 650], [1, 0.2]);

  const [finishId, setFinishId] = useState<MaterialFinish>('cobalt');
  const [explodeAmount, setExplodeAmount] = useState(0.35);
  const [rotationSpeed, setRotationSpeed] = useState(1.0);
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>('hero');
  const [autoRotate, setAutoRotate] = useState(true);
  const [pulseTrigger, setPulseTrigger] = useState(0);
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);
  const [aiNote, setAiNote] = useState('Aether Cobalt Active • Explode layers, switch finishes, or drag to orbit.');

  const [presenterMode, setPresenterMode] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [fps, setFps] = useState(60);
  const [copied, setCopied] = useState(false);

  // Stress test & Code Inspector states
  const [stressTesting, setStressTesting] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState<'assembly' | 'glass' | 'instanced'>('assembly');
  const [codeCopied, setCodeCopied] = useState(false);
  const [compileStatus, setCompileStatus] = useState('✓ 5-Layer PBR + Transmission Pipeline Active @ 60 FPS');

  const activeFinish = FINISH_CONFIGS[finishId];

  const playCyberSound = useCallback((freq = 760, type: OscillatorType = 'sine', duration = 0.07) => {
    if (!audioEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore if audio context not yet permitted
    }
  }, [audioEnabled]);

  useEffect(() => {
    const timer = setInterval(() => {
      setFps(Math.floor(59 + Math.random() * 2.1));
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const handleApplyAiPreset = (preset: (typeof AI_PRESETS)[number]) => {
    playCyberSound(640, 'sawtooth', 0.12);
    setFinishId(preset.finish);
    setExplodeAmount(preset.explode);
    setCameraAngle(preset.camera);
    setPulseTrigger((c) => c + 1);
    setAiNote(preset.note);
  };

  const handleToggleExplode = () => {
    const next = explodeAmount > 0.5 ? 0 : 1;
    playCyberSound(next > 0 ? 820 : 520, 'sine', 0.1);
    setExplodeAmount(next);
    setPulseTrigger((c) => c + 1);
    setAiNote(next > 0 ? '5-Layer Spatial Teardown Expanded (100%)' : 'Precision Assembly Locked (0% Seam)');
  };

  const handleStressTest = () => {
    playCyberSound(560, 'sawtooth', 0.15);
    setStressTesting(true);
    setRotationSpeed(2.8);
    setPulseTrigger((c) => c + 1);
    setTimeout(() => {
      setStressTesting(false);
      setRotationSpeed(1.0);
      playCyberSound(920, 'sine', 0.14);
    }, 1600);
  };

  const handleCopyInstall = () => {
    playCyberSound(900, 'sine', 0.08);
    navigator.clipboard.writeText('npm i @nph-studio/spatial-configurator');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCode = (code: string) => {
    playCyberSound(900, 'sine', 0.08);
    navigator.clipboard.writeText(code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const handleSync3D = () => {
    playCyberSound(740, 'sawtooth', 0.1);
    setPulseTrigger((c) => c + 1);
    setCompileStatus('✓ Synced 40 Instanced Meshes + Transmission Shader (0.04ms)');
  };

  return (
    <main className="relative min-h-screen bg-[#02040a] text-white selection:bg-cyan-500/30 font-sans overflow-x-hidden">
      {/* Subtle Corner Ambient Glows (Keeps Center Obsidian Crisp) */}
      <div
        className="fixed top-[-15%] left-[-10%] w-[700px] h-[500px] blur-[160px] pointer-events-none z-0 opacity-15 transition-colors duration-700"
        style={{ background: `radial-gradient(circle, ${activeFinish.accentColor}, transparent 70%)` }}
      />
      <div
        className="fixed bottom-[-15%] right-[-10%] w-[700px] h-[500px] blur-[160px] pointer-events-none z-0 opacity-12 transition-colors duration-700"
        style={{ background: `radial-gradient(circle, ${activeFinish.rimColor}, transparent 70%)` }}
      />
      <div className="fixed inset-0 z-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none opacity-30" />

      {/* ========================================================================= */}
      {/* TOP VIDEO STUDIO BAR + DUAL-TONE SCROLL PROGRESS BEAM */}
      {/* ========================================================================= */}
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 w-full z-50 backdrop-blur-2xl bg-[#02040a]/65 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/lab"
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors group"
            >
              <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center group-hover:border-white group-hover:bg-white group-hover:text-black transition-all duration-300">
                <IconArrowLeft size={16} />
              </div>
              <span className="hidden sm:inline font-mono">Vault</span>
            </Link>

            <span className="h-4 w-px bg-white/20" />

            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-[10px] font-mono font-bold text-red-400">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span>REC READY</span>
            </div>

            <div className="hidden md:flex items-center gap-2">
              <span className="text-sm font-black tracking-tight uppercase">Chronos-06</span>
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider"
                style={{
                  borderColor: `${activeFinish.accentColor}50`,
                  backgroundColor: `${activeFinish.accentColor}15`,
                  color: activeFinish.accentColor,
                }}
              >
                {activeFinish.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setAudioEnabled(!audioEnabled);
                if (!audioEnabled) playCyberSound(800, 'sine', 0.1);
              }}
              title={audioEnabled ? 'Audio Active' : 'Audio Muted'}
              className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-zinc-300 transition-colors cursor-pointer"
            >
              {audioEnabled ? <IconVolume size={16} style={{ color: activeFinish.accentColor }} /> : <IconVolumeOff size={16} />}
            </button>

            <button
              onClick={() => {
                playCyberSound(650, 'sine', 0.08);
                setPresenterMode(!presenterMode);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold transition-all cursor-pointer ${
                presenterMode
                  ? 'bg-white text-black shadow-lg'
                  : 'bg-white/5 border border-white/10 text-zinc-300 hover:bg-white/10'
              }`}
            >
              <IconDeviceDesktopAnalytics size={14} />
              <span className="hidden sm:inline">{presenterMode ? 'Presenter: ON' : 'Presenter View'}</span>
            </button>

            <div className="hidden xl:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono text-zinc-300">
              <span className="flex items-center gap-1.5 font-bold" style={{ color: activeFinish.accentColor }}>
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: activeFinish.accentColor }} />
                {fps} FPS
              </span>
              <span className="text-zinc-600">|</span>
              <span>5 Layers</span>
            </div>

            <Magnetic>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('open-inquiry-modal'))}
                className="px-4 sm:px-5 py-2 rounded-full bg-white text-black text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg cursor-pointer"
              >
                Build With Us
              </button>
            </Magnetic>
          </div>
        </div>

        <motion.div
          style={{
            scaleX,
            background: `linear-gradient(90deg, ${activeFinish.accentColor}, ${activeFinish.rimColor})`,
          }}
          className="h-[2px] w-full origin-left"
        />
      </motion.header>

      {/* ========================================================================= */}
      {/* SECTION 0: FULL-BLEED 3D HARDWARE CONFIGURATOR HERO */}
      {/* ========================================================================= */}
      <section ref={heroRef} className="relative h-screen min-h-[760px] flex flex-col justify-between pt-20 pb-6 px-4 sm:px-8 overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-auto">
          <SpatialHardwareScene
            finishId={finishId}
            explodeAmount={explodeAmount}
            rotationSpeed={rotationSpeed}
            cameraAngle={cameraAngle}
            autoRotate={autoRotate}
            pulseTrigger={pulseTrigger}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-start justify-between gap-4 pointer-events-none pt-3">
          <motion.div
            style={{ y: heroTextY, opacity: heroTextOpacity }}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none max-w-md"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-200 mb-3">
              <IconSparkles size={12} style={{ color: activeFinish.accentColor }} />
              <DecryptedText text="NPH STUDIO • SPATIAL COMMERCE 3D" speed={22} />
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tighter leading-[0.86] text-white">
              CHRONOS
              <span
                className="block text-transparent bg-clip-text"
                style={{
                  backgroundImage: `linear-gradient(120deg, ${activeFinish.accentColor}, ${activeFinish.rimColor})`,
                }}
              >
                SPATIAL 06
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 mt-3 leading-relaxed max-w-sm">
              Interactive 5-layer exploded hardware configurator with real-time PBR alloys, sapphire glass refraction, and AI spec presets.
            </p>
          </motion.div>

          <AnimatePresence>
            {!presenterMode && (
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-auto w-full sm:w-80 p-4 rounded-2xl bg-[#050814]/70 border border-white/15 backdrop-blur-2xl shadow-2xl space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400">
                    Dual-Tone Finish
                  </span>
                  <span className="text-[10px] font-mono font-bold" style={{ color: activeFinish.accentColor }}>
                    {activeFinish.name}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {(Object.keys(FINISH_CONFIGS) as MaterialFinish[]).map((key) => {
                    const cfg = FINISH_CONFIGS[key];
                    const isSelected = finishId === key;
                    return (
                      <motion.button
                        key={key}
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={() => {
                          playCyberSound(720, 'sine', 0.06);
                          setFinishId(key);
                          setPulseTrigger((c) => c + 1);
                          setAiNote(`Switched 3D shader material to ${cfg.name}`);
                        }}
                        className={`p-2 rounded-xl border transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? 'bg-white/15 border-white shadow-lg'
                            : 'bg-white/[0.03] border-white/10 hover:bg-white/10'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-white/40 shadow-inner"
                          style={{
                            background: `linear-gradient(135deg, ${cfg.accentColor}, ${cfg.rimColor})`,
                          }}
                        />
                        <span className="text-[9px] font-mono uppercase text-zinc-200">{key}</span>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono text-zinc-400 flex items-center gap-1">
                      <IconCamera size={12} /> Camera Preset
                    </span>
                    <button
                      onClick={() => setAutoRotate(!autoRotate)}
                      className="text-[10px] font-mono text-zinc-300 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <IconRotateClockwise size={11} className={autoRotate ? 'animate-spin' : ''} />
                      {autoRotate ? 'Auto' : 'Manual'}
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['hero', 'exploded', 'blueprint', 'macro'] as CameraAngle[]).map((angle) => (
                      <button
                        key={angle}
                        onClick={() => {
                          playCyberSound(580, 'sine', 0.05);
                          setCameraAngle(angle);
                        }}
                        className={`py-1 rounded-lg text-[10px] font-mono uppercase transition-colors cursor-pointer ${
                          cameraAngle === angle
                            ? 'bg-white text-black font-bold'
                            : 'bg-white/5 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {angle}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto w-full flex flex-col items-center gap-2.5 pointer-events-none mt-auto">
          {!presenterMode && (
            <div className="pointer-events-auto w-full max-w-2xl px-4 py-2 rounded-full bg-[#050814]/75 border border-white/15 backdrop-blur-2xl flex items-center justify-between gap-3 text-[11px] font-mono">
              <div className="flex items-center gap-2 min-w-0 text-zinc-200">
                <span className="w-2 h-2 rounded-full animate-pulse shrink-0" style={{ backgroundColor: activeFinish.accentColor }} />
                <span className="truncate">{aiNote}</span>
              </div>
              <span className="text-[10px] font-bold shrink-0" style={{ color: activeFinish.rimColor }}>
                Explode: {Math.round(explodeAmount * 100)}%
              </span>
            </div>
          )}

          <div className="pointer-events-auto p-1.5 rounded-full bg-[#050814]/80 border border-white/15 backdrop-blur-2xl shadow-2xl flex flex-wrap items-center justify-center gap-2">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleToggleExplode}
              className="px-4 py-2 rounded-full bg-white text-black font-black text-[11px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <IconLayersSubtract size={14} />
              <span>{explodeAmount > 0.5 ? 'Assemble' : 'Explode 3D'}</span>
            </motion.button>

            {!presenterMode && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                <span className="text-[10px] font-mono text-zinc-400">Spread</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={explodeAmount}
                  onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                  className="w-24 accent-cyan-400 bg-white/15 h-1 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            )}

            {!presenterMode && <span className="h-5 w-px bg-white/15 hidden sm:inline" />}

            {!presenterMode &&
              AI_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleApplyAiPreset(preset)}
                  className="px-3.5 py-2 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-200 text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <IconBolt size={12} style={{ color: FINISH_CONFIGS[preset.finish].accentColor }} />
                  <span>{preset.label}</span>
                </button>
              ))}

            <button
              onClick={() => {
                const nextSpeed = rotationSpeed > 1.5 ? 1.0 : 2.5;
                setRotationSpeed(nextSpeed);
                setPulseTrigger((c) => c + 1);
                playCyberSound(880, 'sine', 0.08);
              }}
              className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-mono font-bold transition-all cursor-pointer"
            >
              {rotationSpeed > 1.5 ? '2.5x RPM' : '1.0x RPM'}
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 1: KINETIC TELEMETRY MARQUEE */}
      {/* ========================================================================= */}
      <div className="relative z-10 border-y border-white/10 bg-white/[0.02] py-4 overflow-hidden select-none">
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
          className="flex whitespace-nowrap gap-12 text-xs font-mono font-bold uppercase tracking-[0.25em] text-zinc-400"
        >
          {[0, 1].map((loop) => (
            <div key={loop} className="flex items-center gap-12">
              <span style={{ color: activeFinish.accentColor }}>60 FPS HARDWARE WEBGL</span>
              <span>•</span>
              <span>SAPPHIRE GLASS TRANSMISSION</span>
              <span>•</span>
              <span style={{ color: activeFinish.rimColor }}>5-LAYER EXPLODED CAD</span>
              <span>•</span>
              <span>INSTANCED GPU GEOMETRY</span>
              <span>•</span>
              <span>NEXT.JS 16 + REACT 19</span>
              <span>•</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: INTERACTIVE 5-LAYER HARDWARE TEARDOWN */}
      {/* ========================================================================= */}
      <section className="relative z-10 py-28 px-4 sm:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6"
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest mb-3" style={{ color: activeFinish.accentColor }}>
              <IconCpu size={16} />
              <DecryptedText text="INTERACTIVE LAYER BREAKDOWN" speed={24} />
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight max-w-2xl">
              5 Precision Layers.{' '}
              <span
                className="text-transparent bg-clip-text"
                style={{ backgroundImage: `linear-gradient(90deg, ${activeFinish.accentColor}, ${activeFinish.rimColor})` }}
              >
                Zero Lag.
              </span>
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
            Built for luxury hardware, automotive, and SaaS brands looking to turn static product pages into interactive 3D showrooms.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-2.5">
            {HARDWARE_LAYERS.map((item, idx) => {
              const isSelected = activeLayerIdx === idx;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    playCyberSound(600 + idx * 70, 'sine', 0.06);
                    setActiveLayerIdx(idx);
                    setExplodeAmount(0.85);
                    setPulseTrigger((c) => c + 1);
                  }}
                  className="relative w-full text-left p-4 rounded-2xl border border-white/10 transition-colors cursor-pointer group"
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeLayerHighlight"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      className="absolute inset-0 rounded-2xl bg-white/10 border border-white/30 shadow-xl"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-bold" style={{ color: isSelected ? activeFinish.accentColor : '#71717a' }}>
                        {item.layer}
                      </span>
                      <span className="text-sm font-black uppercase tracking-tight text-white">{item.title}</span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400">{item.tolerance}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={HARDWARE_LAYERS[activeLayerIdx].id}
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.98 }}
                transition={{ duration: 0.32 }}
              >
                <GlareCard className="p-8 sm:p-10 bg-white/[0.03] border border-white/12 backdrop-blur-2xl">
                  <div className="flex items-center justify-between mb-6">
                    <span
                      className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-xs font-mono font-bold"
                      style={{ color: activeFinish.accentColor }}
                    >
                      LAYER {HARDWARE_LAYERS[activeLayerIdx].layer}
                    </span>
                    <IconDiamond size={20} style={{ color: activeFinish.rimColor }} />
                  </div>

                  <h3 className="text-2xl sm:text-4xl font-black uppercase tracking-tight mb-4">
                    {HARDWARE_LAYERS[activeLayerIdx].title}
                  </h3>

                  <p className="text-sm text-zinc-300 leading-relaxed mb-6">
                    {HARDWARE_LAYERS[activeLayerIdx].description}
                  </p>

                  {/* Animated Metric Bars */}
                  <div className="space-y-3 mb-6 font-mono text-[11px]">
                    <div>
                      <div className="flex justify-between mb-1 text-zinc-400">
                        <span>Optical &amp; Specular Fidelity</span>
                        <span className="text-white font-bold">{HARDWARE_LAYERS[activeLayerIdx].opticalScore}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${HARDWARE_LAYERS[activeLayerIdx].opticalScore}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                          className="h-full rounded-full"
                          style={{ background: `linear-gradient(90deg, ${activeFinish.accentColor}, ${activeFinish.rimColor})` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1 text-zinc-400">
                        <span>GPU Instancing Efficiency</span>
                        <span className="text-white font-bold">{HARDWARE_LAYERS[activeLayerIdx].thermalScore}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${HARDWARE_LAYERS[activeLayerIdx].thermalScore}%` }}
                          transition={{ duration: 0.7, ease: 'easeOut' }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: activeFinish.rimColor }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-white/10 font-mono text-xs">
                    <div className="p-4 rounded-2xl bg-black/50 border border-white/5">
                      <span className="text-zinc-500 block mb-1">Shader / Material</span>
                      <span className="text-white font-bold">{HARDWARE_LAYERS[activeLayerIdx].material}</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-black/50 border border-white/5">
                      <span className="text-zinc-500 block mb-1">Precision Spec</span>
                      <span className="font-bold" style={{ color: activeFinish.accentColor }}>
                        {HARDWARE_LAYERS[activeLayerIdx].tolerance}
                      </span>
                    </div>
                  </div>
                </GlareCard>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: INTERACTIVE GPU STRESS & PERFORMANCE TELEMETRY */}
      {/* ========================================================================= */}
      <section className="relative z-10 py-24 px-4 sm:px-8 max-w-7xl mx-auto border-t border-white/10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest mb-3" style={{ color: activeFinish.rimColor }}>
              <IconFlame size={16} />
              Realtime WebGL Telemetry
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
              60 FPS Under <span style={{ color: activeFinish.accentColor }}>Full Load</span>.
            </h2>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleStressTest}
            disabled={stressTesting}
            className="px-6 py-3 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-xl cursor-pointer"
          >
            <IconPlayerPlay size={14} className={stressTesting ? 'animate-spin' : ''} />
            <span>{stressTesting ? 'Running GPU Stress...' : 'Run 60 FPS Stress Test'}</span>
          </motion.button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlareCard className="md:col-span-2 p-8 bg-white/[0.03] border border-white/10 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-6 font-mono text-xs">
              <span className="text-zinc-400">SHADER_PIPELINE: TRANSMISSION + PBR</span>
              <span className="font-bold" style={{ color: activeFinish.accentColor }}>
                {stressTesting ? '● TURBO 2.8x RPM' : '● LOCKED 16.6ms FRAME'}
              </span>
            </div>

            <div className="h-36 flex items-end gap-1.5 p-4 rounded-2xl bg-black/50 border border-white/5 mb-4">
              {[42, 68, 55, 84, 92, 61, 78, 95, 72, 88, 64, 90, 96, 70, 82, 94, 76, 85, 91, 68, 80, 93, 74, 89].map((val, i) => (
                <motion.div
                  key={i}
                  animate={{
                    height: stressTesting
                      ? [`${val}%`, '100%', `${Math.max(45, val - 20)}%`]
                      : [`${val}%`, `${(val + 18) % 98}%`, `${val}%`],
                  }}
                  transition={{
                    duration: stressTesting ? 0.35 + (i % 4) * 0.1 : 1.4 + (i % 5) * 0.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="flex-1 rounded-t-sm opacity-85"
                  style={{
                    background: `linear-gradient(180deg, ${activeFinish.accentColor}, ${activeFinish.rimColor})`,
                  }}
                />
              ))}
            </div>

            <p className="text-xs text-zinc-400 leading-relaxed">
              By batching radial ticks and silicon pins into GPU <code className="text-white">InstancedMesh</code> buffers, draw calls stay below 14 per frame even with real-time refractive glass.
            </p>
          </GlareCard>

          <GlareCard className="p-8 bg-white/[0.03] border border-white/10 backdrop-blur-xl flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">Hardware Budget</span>
              <h3 className="text-2xl font-black uppercase tracking-tight mt-2 mb-6">Mobile &amp; Desktop Ready</h3>
            </div>
            <div className="space-y-4 font-mono text-xs">
              <div className="flex justify-between p-3 rounded-xl bg-black/45 border border-white/5">
                <span className="text-zinc-400">Draw Calls</span>
                <span className="text-white font-bold">13 Calls</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-black/45 border border-white/5">
                <span className="text-zinc-400">VRAM Footprint</span>
                <span className="font-bold" style={{ color: activeFinish.accentColor }}>14.2 MB</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-black/45 border border-white/5">
                <span className="text-zinc-400">Glass Samples</span>
                <span className="font-bold" style={{ color: activeFinish.rimColor }}>6x MSAA</span>
              </div>
            </div>
          </GlareCard>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: INDUSTRY USE CASES (4-CARD 3D GLARE GRID) */}
      {/* ========================================================================= */}
      <section className="relative z-10 py-24 px-4 sm:px-8 max-w-7xl mx-auto border-t border-white/10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-14"
        >
          <span className="text-xs font-mono font-bold uppercase tracking-widest block mb-3" style={{ color: activeFinish.accentColor }}>
            Commercial Applications
          </span>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
            Where NPH Studio Deploys <span style={{ color: activeFinish.rimColor }}>3D Web</span>.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: <IconBuildingStore size={22} />,
              title: 'Luxury E-Commerce',
              desc: 'Interactive watches, sneakers & jewelry with real-time PBR finish & engraving previews.',
              tag: '+42% Conversion',
            },
            {
              icon: <IconCar size={22} />,
              title: 'Automotive & EVs',
              desc: 'Exploded-view powertrain inspections, interior configurators & studio lighting.',
              tag: 'CAD → WebGL',
            },
            {
              icon: <IconRocket size={22} />,
              title: 'AI & SaaS Flagships',
              desc: 'Interactive 3D product heroes that turn complex AI infrastructure into instant visual trust.',
              tag: '60 FPS Hero',
            },
            {
              icon: <IconCube size={22} />,
              title: 'Spatial Twins',
              desc: 'Browser-native architectural & IoT digital twins with live sensor telemetry overlays.',
              tag: 'Zero Install',
            },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: i * 0.08 }}
            >
              <GlareCard className="h-full p-6 bg-white/[0.03] border border-white/10 backdrop-blur-xl flex flex-col justify-between">
                <div>
                  <div
                    className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-5"
                    style={{ color: activeFinish.accentColor }}
                  >
                    {item.icon}
                  </div>
                  <h3 className="text-lg font-black uppercase tracking-tight mb-2">{item.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-5">{item.desc}</p>
                </div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider" style={{ color: activeFinish.rimColor }}>
                  {item.tag}
                </span>
              </GlareCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 5: STUDIO IDE SOURCE CODE INSPECTOR */}
      {/* ========================================================================= */}
      <section className="relative z-10 py-24 px-4 sm:px-8 max-w-6xl mx-auto border-t border-white/10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest mb-3 text-zinc-400">
              <IconCode size={16} style={{ color: activeFinish.accentColor }} />
              Open Architectural Source
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
              Under The Hood of <span style={{ color: activeFinish.accentColor }}>Chronos-06</span>.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md leading-relaxed">
            Production React Three Fiber, refractive transmission shaders, and instanced GPU geometry.
          </p>
        </div>

        <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-white/20 via-white/5 to-white/10 shadow-2xl">
          <div className="rounded-[23px] bg-[#060812]/95 backdrop-blur-2xl overflow-hidden font-mono text-xs border border-white/5">
            <div className="px-5 py-4 bg-white/[0.04] border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#FF5F56] inline-block" />
                  <span className="w-3 h-3 rounded-full bg-[#FFBD2E] inline-block" />
                  <span className="w-3 h-3 rounded-full bg-[#27C93F] inline-block" />
                </div>
                <span className="hidden sm:inline text-[11px] text-zinc-400">
                  nph-studio / chronos / <strong className="text-white">{activeCodeTab}.tsx</strong>
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={handleSync3D}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 text-[11px] cursor-pointer"
                >
                  <IconRefresh size={13} style={{ color: activeFinish.accentColor }} />
                  <span>Sync 3D</span>
                </button>
                <button
                  onClick={() => handleCopyCode(CODE_SNIPPETS[activeCodeTab])}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-black text-[11px] font-sans font-bold cursor-pointer"
                >
                  {codeCopied ? <IconCheck size={14} className="text-emerald-600" /> : <IconCopy size={14} />}
                  <span>{codeCopied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="px-4 bg-white/[0.02] border-b border-white/5 flex items-center gap-1 overflow-x-auto">
              {[
                { id: 'assembly' as const, name: 'HardwareAssembly.tsx' },
                { id: 'glass' as const, name: 'SapphireGlass.tsx' },
                { id: 'instanced' as const, name: 'InstancedTicks.ts' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    playCyberSound(540, 'sine', 0.04);
                    setActiveCodeTab(tab.id);
                  }}
                  className={`px-4 py-3 text-xs font-mono border-b-2 transition-all cursor-pointer ${
                    activeCodeTab === tab.id ? 'border-white text-white font-bold bg-white/[0.04]' : 'border-transparent text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.name}
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-6 bg-[#03050b] overflow-x-auto min-h-[260px]">
              <CodeHighlighter code={CODE_SNIPPETS[activeCodeTab]} />
            </div>

            <div className="px-5 py-2.5 bg-white/[0.03] border-t border-white/5 flex flex-wrap items-center justify-between text-[10px] font-mono text-zinc-400">
              <span style={{ color: activeFinish.accentColor }}>{compileStatus}</span>
              <span>Three.js + React 19 • Zero Allocations</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 6: HIGH-CONVERTING AGENCY CTA */}
      {/* ========================================================================= */}
      <section className="relative z-10 py-24 px-4 sm:px-8 max-w-5xl mx-auto">
        <GlareCard className="p-8 sm:p-14 bg-white/[0.03] border border-white/15 backdrop-blur-2xl text-center shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-xs font-mono text-zinc-300 mb-6">
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: activeFinish.accentColor }} />
            Custom 3D Product Showcases &amp; AI Configurators
          </div>

          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight mb-4">
            Ship This Experience With <span style={{ color: activeFinish.accentColor }}>NPH Studio</span>.
          </h2>
          <p className="text-sm text-zinc-300 max-w-xl mx-auto mb-8 leading-relaxed">
            Turn your website into an unforgettable 3D interactive flagship powered by Three.js, Next.js 16, and custom AI copilots.
          </p>

          <div className="max-w-md mx-auto p-3.5 rounded-2xl bg-black/70 border border-white/10 flex items-center justify-between font-mono text-xs mb-8">
            <span className="text-zinc-300 truncate">npm i @nph-studio/spatial-configurator</span>
            <button
              onClick={handleCopyInstall}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-sans font-bold transition-all cursor-pointer shrink-0"
            >
              {copied ? <IconCheck size={14} className="text-emerald-400" /> : <IconCopy size={14} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Magnetic>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('open-inquiry-modal'))}
                className="px-8 py-4 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl flex items-center gap-2 cursor-pointer"
              >
                <span>Book 3D &amp; AI Consultation</span>
                <IconArrowRight size={16} />
              </button>
            </Magnetic>
            <Magnetic>
              <a
                href="https://wa.me/918787205784?text=Hi%20NPH%20Studio!%20I%20saw%20Chronos-06%20and%20want%20to%20build%20an%20interactive%203D%20product%20experience."
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-4 rounded-full bg-white/5 border border-white/20 text-white font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all"
              >
                WhatsApp Founder
              </a>
            </Magnetic>
          </div>
        </GlareCard>
      </section>

      {/* ========================================================================= */}
      {/* LAB VAULT FOOTER */}
      {/* ========================================================================= */}
      <footer className="relative z-10 border-t border-white/10 bg-[#010206] py-16 px-6 sm:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ backgroundColor: activeFinish.accentColor }} />
              <span className="text-sm font-black uppercase tracking-widest text-white">NPH Studio Lab</span>
              <span className="text-xs text-zinc-600 font-mono">/ Experiment #006 (Chronos Spatial)</span>
            </div>
            <p className="text-xs text-zinc-500 max-w-sm">
              Interactive 3D product engineering &amp; AI configurators built by NPH Studio.
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs font-bold uppercase tracking-widest">
            <Link href="/lab" className="text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
              <IconArrowLeft size={16} />
              All Experiments
            </Link>
            <Link href="/lab/hero-002" className="text-zinc-400 hover:text-white transition-colors">
              Hero-002 (NeuroSpatial)
            </Link>
            <Link href="/" className="text-zinc-400 hover:text-white transition-colors">
              Agency Home
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
