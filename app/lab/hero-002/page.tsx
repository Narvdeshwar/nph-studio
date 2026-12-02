'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import Link from 'next/link';
import {
  IconArrowLeft,
  IconBrain,
  IconDatabase,
  IconSparkles,
  IconBolt,
  IconCheck,
  IconCopy,
  IconVolume,
  IconVolumeOff,
  IconDeviceDesktopAnalytics,
  IconAdjustments,
  IconTag,
  IconRefresh,
  IconCode,
  IconArrowRight,
  IconChevronLeft,
  IconChevronRight,
  IconRotateClockwise,
  IconFileSearch,
  IconShieldCheck,
  IconRocket,
} from '@tabler/icons-react';
import { Magnetic } from '@/components/premium/Magnetic';
import { GlareCard } from '@/components/premium/GlareCard';
import { DecryptedText } from '@/components/premium/DecryptedText';
import { NeuralSynapseScene, NEURAL_NODES, NeuralNodeData } from '@/components/premium/3d/NeuralSynapseScene';

interface UseCaseScenario {
  id: string;
  title: string;
  shortTitle: string;
  prompt: string;
  color: string;
  primaryNodeId: string;
  citation: string;
  thoughtTrace: string[];
}

const SCENARIOS: UseCaseScenario[] = [
  {
    id: 'saas-copilot',
    title: 'SaaS Support Copilot + Tool Action',
    shortTitle: 'SaaS Copilot',
    prompt: '“Why did invoice #4092 fail, and can you issue a prorated credit?”',
    color: '#8B5CF6',
    primaryNodeId: 'agent-swarm',
    citation: 'Stripe Webhook + Billing Policy §4.2',
    thoughtTrace: [
      'Intent Router classified query: Billing Diagnostics + Refund Action.',
      'Hybrid pgvector retrieved Billing Policy §4.2 (0.982 cosine match).',
      'Zod-validated Tool Runner queried Stripe API: card_declined (expired).',
      'Grounded response streamed with 1-click prorated credit confirmation.',
    ],
  },
  {
    id: 'legal-audit',
    title: 'Enterprise Legal Contract Audit',
    shortTitle: 'Legal Audit',
    prompt: '“Flag any uncapped indemnity clauses across our 400-page vendor MSA.”',
    color: '#06B6D4',
    primaryNodeId: 'vector-rag',
    citation: 'Master_Services_MSA.pdf • p.114, p.289',
    thoughtTrace: [
      'Vector Encoder mapped 400 pages into 1,840 semantic clause chunks.',
      'pgvector + BM25 hybrid search located 6 indemnity candidates in 11ms.',
      'Cross-Encoder Reranker isolated 2 uncapped liability clauses (p.114, p.289).',
      'PII Guardrail verified zero data leakage; clickable PDF citations attached.',
    ],
  },
  {
    id: 'ecommerce-3d',
    title: '3D Spatial Product Concierge',
    shortTitle: '3D Concierge',
    prompt: '“Configure a carbon-fiber workstation under $3,200 for 3D rendering.”',
    color: '#14B8A6',
    primaryNodeId: 'spatial-ui',
    citation: 'Live Inventory SQL + Three.js Scene Config',
    thoughtTrace: [
      'Semantic router extracted constraints: material=carbon, budget<=3200.',
      'SQL + Vector lookup matched 3 in-stock GPU chassis configurations.',
      '3D WebGL stream updated viewport lighting & mesh material in real time.',
      'Generated interactive checkout bundle at $3,140 with 0ms frame drop.',
    ],
  },
  {
    id: 'codebase-rag',
    title: 'Codebase & Security RAG Architect',
    shortTitle: 'Codebase RAG',
    prompt: '“Find every API route missing rate-limiting or JWT verification.”',
    color: '#6366F1',
    primaryNodeId: 'guardrails',
    citation: 'app/api/**/route.ts • AST Graph',
    thoughtTrace: [
      'AST-aware chunker indexed 420 TypeScript route handlers & middleware.',
      'Graph + Vector traversal traced auth middleware coverage gaps.',
      'Guardrail Auditor flagged 2 unauthenticated POST endpoints.',
      'Generated drop-in Next.js 16 Zod + middleware patch with unit tests.',
    ],
  },
];

interface PipelineStage {
  id: string;
  step: string;
  name: string;
  nodeId: string;
  latency: string;
  accuracy: string;
  stack: string;
  summary: string;
  payload: string;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'ingest',
    step: '01',
    name: 'Semantic Chunk & Embed',
    nodeId: 'embeddings',
    latency: '6.4 ms',
    accuracy: '1536-dim',
    stack: 'Recursive AST / PDF Chunker + OpenAI Embeddings',
    summary:
      'Documents, PDFs, and live databases are split along semantic boundaries (headings, clauses, functions) rather than arbitrary character cuts, preserving 100% context.',
    payload: `{
  "chunk_id": "msa_sec_14_b",
  "tokens": 384,
  "embedding_norm": 1.000,
  "metadata": { "page": 114, "doc": "Vendor_MSA.pdf" }
}`,
  },
  {
    id: 'retrieve',
    step: '02',
    name: 'Hybrid Vector + BM25',
    nodeId: 'vector-rag',
    latency: '11.8 ms',
    accuracy: '10M+ Rows',
    stack: 'Supabase pgvector (HNSW) + PostgreSQL Full-Text',
    summary:
      'Dense vector search understands meaning ("uncapped risk"), while sparse BM25 catches exact IDs ("Clause 14.2b"). Reciprocal Rank Fusion merges both in a single SQL query.',
    payload: `{
  "search_mode": "hybrid_rrf",
  "hnsw_ef_search": 100,
  "candidates_scanned": 10420000,
  "top_candidates": 40
}`,
  },
  {
    id: 'rerank',
    step: '03',
    name: 'Cross-Encoder Rerank',
    nodeId: 'reranker',
    latency: '8.1 ms',
    accuracy: '99.4% Recall',
    stack: 'Cohere Rerank v3 / BGE-Large Cross-Encoder',
    summary:
      'A cross-encoder attention model scores each of the 40 candidate chunks directly against the user prompt, discarding noisy false positives before the LLM ever sees them.',
    payload: `{
  "reranked_top_k": 6,
  "relevance_scores": [0.984, 0.961, 0.948, 0.912],
  "noise_filtered": "85% context reduction"
}`,
  },
  {
    id: 'tools',
    step: '04',
    name: 'Agent Tool Execution',
    nodeId: 'agent-swarm',
    latency: '14.0 ms',
    accuracy: 'Zod Typed',
    stack: 'Typed Function Calling + Sandboxed Edge Workers',
    summary:
      'When answers require live data or actions (refunds, CRM updates, SQL queries), autonomous workers execute strictly validated schemas with transactional rollback.',
    payload: `{
  "tool": "stripe.issueProratedCredit",
  "schema_valid": true,
  "idempotency_key": "nph_tx_99481a",
  "status": "committed"
}`,
  },
  {
    id: 'stream',
    step: '05',
    name: 'Grounded 3D Stream',
    nodeId: 'spatial-ui',
    latency: '16.6 ms',
    accuracy: '60 FPS UX',
    stack: 'React 19 Server Actions + Vercel AI SDK + Three.js',
    summary:
      'Verified tokens with inline source citations stream straight into the browser while driving live Three.js 3D visual feedback at a locked 60 FPS.',
    payload: `{
  "citation_verified": true,
  "pii_redacted": true,
  "ttft_ms": 142,
  "render_fps": 60
}`,
  },
];

const CODE_SNIPPETS = {
  synapse: `// Instanced 3D Neural Pulse Engine - NPH Studio WebGL Lab
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function SynapsePulses({ connections, speed = 1.0 }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    pulses.forEach((p, idx) => {
      p.progress += delta * p.speed * speed;
      const pos = lerpBezierCurve(p.curve, p.progress);
      dummy.position.copy(pos);
      dummy.scale.setScalar(Math.sin(p.progress * Math.PI) * 1.4);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(idx, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[undefined, undefined, 48]} />;
}`,
  rag: `// Hybrid HNSW + BM25 Semantic RAG Pipeline - NPH Studio
import { createClient } from '@supabase/supabase-js';
import { streamText } from 'ai';

export async function querySpatialKnowledge(query: string) {
  const vector = await embedQuery(query, { model: 'text-embedding-3-small' });

  // Reciprocal Rank Fusion (Dense Vector + Sparse Lexical)
  const { data: chunks } = await supabase.rpc('hybrid_match_documents', {
    query_embedding: vector,
    query_text: query,
    match_count: 8,
    rrf_k: 60
  });

  return streamText({
    model: 'claude-3-5-sonnet',
    system: formatGroundedContext(chunks),
    prompt: query
  });
}`,
  swarm: `// Autonomous Multi-Agent Consensus Bus - NPH Studio
export async function dispatchAgentSwarm(objective: string) {
  const shards = partitionObjective(objective, 3);

  const results = await Promise.all([
    runWorkerAgent('Retriever-Alpha', shards[0], { index: 'pgvector' }),
    runWorkerAgent('Auditor-Beta', shards[1], { guard: 'pii-shield' }),
    runWorkerAgent('Executor-Gamma', shards[2], { schema: 'zod-strict' })
  ]);

  return verifyGroundedCitations(results, { threshold: 0.99 });
}`,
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
              <span className="w-6 sm:w-8 shrink-0 text-right pr-3 sm:pr-4 text-zinc-600 select-none text-[11px] font-mono group-hover:text-zinc-400">
                {lineNum}
              </span>
              <span className="text-zinc-500 italic whitespace-pre text-[11.5px] sm:text-xs">
                {indent}{trimmed}
              </span>
            </div>
          );
        }

        const commentIdx = line.indexOf('//');
        const codeText = commentIdx !== -1 ? line.slice(0, commentIdx) : line;
        const commentText = commentIdx !== -1 ? line.slice(commentIdx) : '';

        const tokens = codeText.split(
          /('(?:\\'|[^'])*'|"(?:\\"|[^"])*"|`(?:\\`|[^`])*`|\b(?:import|export|from|async|await|const|let|var|function|return|new|true|false)\b|\b(?:THREE|InstancedMesh|Object3D|SynapsePulses|Promise)\b|\b(?:useFrame|useRef|useMemo|forEach|lerpBezierCurve|copy|setScalar|updateMatrix|setMatrixAt|createClient|streamText|embedQuery|rpc|formatGroundedContext|dispatchAgentSwarm|partitionObjective|all|runWorkerAgent|verifyGroundedCitations|sin)\b|\b\d+(?:\.\d+)?\b|[{}()[\];,]|(?:===|==|=>|=|\+|-|\*|\/|>|<|&|\|))/g
        );

        return (
          <div key={idx} className="flex hover:bg-white/[0.04] px-3 sm:px-6 py-0.5 rounded transition-colors group">
            <span className="w-6 sm:w-8 shrink-0 text-right pr-3 sm:pr-4 text-zinc-600 select-none text-[11px] font-mono group-hover:text-zinc-400">
              {lineNum}
            </span>
            <span className="whitespace-pre text-[11.5px] sm:text-xs leading-relaxed">
              {tokens.map((token, tokIdx) => {
                if (!token) return null;
                if (token.startsWith("'") || token.startsWith('"') || token.startsWith('`')) {
                  return <span key={tokIdx} className="text-emerald-300 font-medium">{token}</span>;
                }
                if (/^(?:import|export|from|async|await|const|let|var|function|return|new|true|false)$/.test(token)) {
                  return <span key={tokIdx} className="text-purple-400 font-semibold">{token}</span>;
                }
                if (/^(?:THREE|InstancedMesh|Object3D|SynapsePulses|Promise)$/.test(token)) {
                  return <span key={tokIdx} className="text-yellow-300 font-bold">{token}</span>;
                }
                if (/^(?:useFrame|useRef|useMemo|forEach|lerpBezierCurve|copy|setScalar|updateMatrix|setMatrixAt|createClient|streamText|embedQuery|rpc|formatGroundedContext|dispatchAgentSwarm|partitionObjective|all|runWorkerAgent|verifyGroundedCitations|sin)$/.test(token)) {
                  return <span key={tokIdx} className="text-cyan-400 font-medium">{token}</span>;
                }
                if (/^\d+(?:\.\d+)?$/.test(token)) {
                  return <span key={tokIdx} className="text-amber-400 font-mono">{token}</span>;
                }
                if (/^(?:===|==|=>|=|\+|-|\*|\/|>|<|&|\|)$/.test(token)) {
                  return <span key={tokIdx} className="text-pink-400 font-bold">{token}</span>;
                }
                if (/^[{}()[\];,]$/.test(token)) {
                  return <span key={tokIdx} className="text-zinc-500">{token}</span>;
                }
                return <span key={tokIdx} className="text-zinc-200">{token}</span>;
              })}
              {commentText && <span className="text-zinc-500 italic pl-2">{commentText}</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function NeuroSpatialPage() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const [selectedNode, setSelectedNode] = useState<NeuralNodeData>(NEURAL_NODES[0]);
  const [activeScenario, setActiveScenario] = useState<UseCaseScenario>(SCENARIOS[0]);
  const [isPropagating, setIsPropagating] = useState(false);
  const [thoughtIndex, setThoughtIndex] = useState(0);
  const [fps, setFps] = useState(60);
  const [copied, setCopied] = useState(false);

  // Interactive 5-stage pipeline state
  const [activePipelineIdx, setActivePipelineIdx] = useState(0);

  // 3D Scene & Video Presenter States
  const [presenterMode, setPresenterMode] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [expansionRadius, setExpansionRadius] = useState(1.0);
  const [synapseSpeed, setSynapseSpeed] = useState(1.0);
  const [surgeTrigger, setSurgeTrigger] = useState(0);
  const [showControlsPopover, setShowControlsPopover] = useState(false);

  // Code Inspector States
  const [activeCodeTab, setActiveCodeTab] = useState<'synapse' | 'rag' | 'swarm'>('synapse');
  const [codeCopied, setCodeCopied] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [compileStatus, setCompileStatus] = useState('✓ InstancedMesh Pipeline Ready (48 Active Pulse Buffers)');

  const playCyberSound = useCallback((freq = 780, type: OscillatorType = 'sine', duration = 0.08) => {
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

  const handleTriggerScenario = (scenario: UseCaseScenario) => {
    playCyberSound(580, 'sawtooth', 0.14);
    setActiveScenario(scenario);
    const targetNode = NEURAL_NODES.find((n) => n.id === scenario.primaryNodeId) || NEURAL_NODES[0];
    setSelectedNode(targetNode);
    setIsPropagating(true);
    setThoughtIndex(0);
    setSurgeTrigger((c) => c + 1);

    let step = 0;
    const interval = setInterval(() => {
      step++;
      setThoughtIndex(step);
      playCyberSound(680 + step * 90, 'sine', 0.06);
      if (step >= scenario.thoughtTrace.length) {
        clearInterval(interval);
        setTimeout(() => setIsPropagating(false), 750);
      }
    }, 550);
  };

  const handleFireSurge = () => {
    playCyberSound(520, 'sawtooth', 0.18);
    setSurgeTrigger((c) => c + 1);
  };

  const handleSelectNode = (node: NeuralNodeData) => {
    playCyberSound(840, 'sine', 0.07);
    setSelectedNode(node);
    setSurgeTrigger((c) => c + 1);
  };

  const cycleNode = (dir: 1 | -1) => {
    const idx = NEURAL_NODES.findIndex((n) => n.id === selectedNode.id);
    const nextIdx = (idx + dir + NEURAL_NODES.length) % NEURAL_NODES.length;
    handleSelectNode(NEURAL_NODES[nextIdx]);
  };

  const handleCopyInstall = () => {
    playCyberSound(900, 'sine', 0.08);
    navigator.clipboard.writeText('npm i @nph-studio/neurospatial');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCode = (code: string) => {
    playCyberSound(900, 'sine', 0.08);
    navigator.clipboard.writeText(code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2000);
  };

  const handleRecompile = () => {
    setIsCompiling(true);
    playCyberSound(700, 'sawtooth', 0.1);
    setSurgeTrigger((c) => c + 1);
    setTimeout(() => {
      setIsCompiling(false);
      setCompileStatus('✓ Compiled 0.03ms | 48 Instanced Pulses Synced @ 60 FPS');
      playCyberSound(960, 'sine', 0.14);
    }, 400);
  };

  const activePipeline = PIPELINE_STAGES[activePipelineIdx];

  return (
    <main className="relative min-h-screen bg-[#030306] text-white selection:bg-purple-500/30 font-sans overflow-x-hidden">
      {/* Ambient Radial Energy Glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[550px] bg-gradient-to-b from-purple-600/15 via-cyan-500/10 to-transparent blur-[160px] pointer-events-none z-0" />
      <div className="fixed inset-0 z-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none opacity-30" />

      {/* ========================================================================= */}
      {/* TOP VIDEO STUDIO BAR + SCROLL PROGRESS BEAM */}
      {/* ========================================================================= */}
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 w-full z-50 backdrop-blur-2xl bg-black/55 border-b border-white/10"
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
              <span className="text-sm font-black tracking-tight uppercase">NeuroSpatial</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-400 uppercase tracking-wider">
                Hero-002 • AI RAG 3D
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setAudioEnabled(!audioEnabled);
                if (!audioEnabled) playCyberSound(800, 'sine', 0.1);
              }}
              title={audioEnabled ? 'Cyber Audio Active' : 'Cyber Audio Muted'}
              className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-zinc-300 transition-colors cursor-pointer"
            >
              {audioEnabled ? <IconVolume size={16} className="text-purple-400" /> : <IconVolumeOff size={16} />}
            </button>

            <button
              onClick={() => {
                playCyberSound(620, 'sine', 0.06);
                setShowLabels(!showLabels);
              }}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold transition-all cursor-pointer ${
                showLabels
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'bg-white/5 border border-white/10 text-zinc-400 hover:text-white'
              }`}
            >
              <IconTag size={13} />
              <span>3D Tags</span>
            </button>

            <button
              onClick={() => {
                playCyberSound(650, 'sine', 0.08);
                setPresenterMode(!presenterMode);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold transition-all cursor-pointer ${
                presenterMode
                  ? 'bg-cyan-400 text-black shadow-lg shadow-cyan-500/20'
                  : 'bg-white/5 border border-white/10 text-zinc-300 hover:bg-white/10'
              }`}
            >
              <IconDeviceDesktopAnalytics size={14} />
              <span className="hidden sm:inline">{presenterMode ? 'Presenter: ON' : 'Presenter View'}</span>
            </button>

            <div className="hidden xl:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono text-zinc-300">
              <span className="flex items-center gap-1.5 text-cyan-400 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                {fps} FPS
              </span>
              <span className="text-zinc-600">|</span>
              <span className="text-emerald-400">99.4% Grounded</span>
            </div>

            <Magnetic>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('open-inquiry-modal'))}
                className="px-4 sm:px-5 py-2 rounded-full bg-white text-black text-xs font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(255,255,255,0.2)] cursor-pointer"
              >
                Build With Us
              </button>
            </Magnetic>
          </div>
        </div>

        {/* Smooth Scroll Progress Beam */}
        <motion.div
          style={{ scaleX }}
          className="h-[2px] w-full origin-left bg-gradient-to-r from-purple-500 via-cyan-400 to-emerald-400"
        />
      </motion.header>

      {/* ========================================================================= */}
      {/* HERO STAGE: FULL-BLEED 3D GLASS BRAIN + MEANINGFUL AI USE CASES */}
      {/* ========================================================================= */}
      <section className="relative h-screen min-h-[720px] flex flex-col justify-between pt-20 pb-6 px-4 sm:px-8 overflow-hidden">
        {/* Full-Screen Refractive Glass & Curved Filament 3D Canvas */}
        <div className="absolute inset-0 z-0 pointer-events-auto">
          <NeuralSynapseScene
            selectedNodeId={selectedNode.id}
            onSelectNode={handleSelectNode}
            stimulusActive={isPropagating}
            expansionRadius={expansionRadius}
            synapseSpeed={synapseSpeed}
            autoRotate={autoRotate}
            showLabels={showLabels}
            surgeTrigger={surgeTrigger}
          />
        </div>

        {/* Top Row: Editorial Typography + Compact 3D Node Telemetry */}
        <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-start justify-between gap-4 pointer-events-none pt-3">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none max-w-md"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 backdrop-blur-xl text-[10px] font-mono uppercase tracking-[0.2em] text-purple-300 mb-3">
              <IconSparkles size={12} />
              <DecryptedText text="NPH STUDIO • PRODUCTION AI ARCHITECTURE" speed={22} />
            </div>
            <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tighter leading-[0.88] text-white">
              HOW AI
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-cyan-300 to-emerald-400">
                THINKS IN 3D
              </span>
            </h1>
            <p className="text-xs text-zinc-400 mt-3 leading-relaxed max-w-sm">
              Click any real-world scenario below or orbit the 3D neural core to watch embeddings, hybrid search, and tool agents execute live.
            </p>
          </motion.div>

          {/* Compact Selected Node Telemetry Card */}
          <AnimatePresence>
            {!presenterMode && (
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-auto w-full sm:w-80 p-4 rounded-2xl bg-black/50 border border-white/15 backdrop-blur-2xl shadow-2xl"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: selectedNode.color, boxShadow: `0 0 12px ${selectedNode.color}` }}
                    />
                    <span className="text-xs font-black uppercase tracking-tight text-white truncate">
                      {selectedNode.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => cycleNode(-1)}
                      className="p-1 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-300 transition-colors cursor-pointer"
                      aria-label="Previous node"
                    >
                      <IconChevronLeft size={13} />
                    </button>
                    <button
                      onClick={() => cycleNode(1)}
                      className="p-1 rounded-lg bg-white/5 hover:bg-white/15 text-zinc-300 transition-colors cursor-pointer"
                      aria-label="Next node"
                    >
                      <IconChevronRight size={13} />
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-zinc-400 leading-relaxed mb-3">
                  {selectedNode.description}
                </p>

                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 pt-2 border-t border-white/10">
                  <span>Latency: <strong className="text-white">{selectedNode.latency}</strong></span>
                  <span>Scope: <strong className="text-cyan-400">{selectedNode.dim}</strong></span>
                  <span className="text-emerald-400 font-bold">{selectedNode.throughput}</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Center: Live Scenario Trace + VisionOS Floating Dock */}
        <div className="relative z-10 max-w-4xl mx-auto w-full flex flex-col items-center gap-2.5 pointer-events-none mt-auto">
          {/* Expandable 3D Controls Popover */}
          <AnimatePresence>
            {showControlsPopover && !presenterMode && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="pointer-events-auto w-full max-w-md p-4 rounded-2xl bg-black/80 border border-white/15 backdrop-blur-2xl shadow-2xl"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-300 flex items-center gap-1.5">
                    <IconAdjustments size={13} className="text-cyan-400" />
                    3D Scene Parameters
                  </span>
                  <button
                    onClick={() => {
                      playCyberSound(600, 'sine', 0.05);
                      setAutoRotate(!autoRotate);
                    }}
                    className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold transition-colors cursor-pointer ${
                      autoRotate ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-white/5 text-zinc-400'
                    }`}
                  >
                    <IconRotateClockwise size={11} className={autoRotate ? 'animate-spin' : ''} />
                    <span>Auto-Orbit</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between text-[10px] font-mono mb-1 text-zinc-400">
                      <span>Network Radius</span>
                      <span className="text-white font-bold">{expansionRadius.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min={0.7}
                      max={1.45}
                      step={0.05}
                      value={expansionRadius}
                      onChange={(e) => {
                        setExpansionRadius(parseFloat(e.target.value));
                        playCyberSound(360 + parseFloat(e.target.value) * 200, 'sine', 0.02);
                      }}
                      className="w-full accent-purple-500 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] font-mono mb-1 text-zinc-400">
                      <span>Synapse Speed</span>
                      <span className="text-white font-bold">{synapseSpeed.toFixed(1)}x</span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={3.0}
                      step={0.2}
                      value={synapseSpeed}
                      onChange={(e) => {
                        setSynapseSpeed(parseFloat(e.target.value));
                        playCyberSound(440 + parseFloat(e.target.value) * 120, 'sine', 0.02);
                      }}
                      className="w-full accent-cyan-400 bg-white/10 h-1.5 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Grounded Live Scenario Trace Card */}
          {!presenterMode && (
            <motion.div
              layout
              className="pointer-events-auto w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-black/60 border border-white/12 backdrop-blur-2xl font-mono text-[11px] shadow-xl"
            >
              <div className="flex items-center justify-between gap-2 text-[10px] text-zinc-400 mb-1">
                <span className="truncate text-zinc-300">{activeScenario.prompt}</span>
                <span className="text-emerald-400 font-bold shrink-0 hidden sm:inline">
                  Source: {activeScenario.citation}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0 text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
                  <span className="text-purple-400 font-bold shrink-0">
                    [{Math.min(thoughtIndex + 1, activeScenario.thoughtTrace.length)}/{activeScenario.thoughtTrace.length}]
                  </span>
                  <span className="truncate">
                    {activeScenario.thoughtTrace[Math.min(thoughtIndex, activeScenario.thoughtTrace.length - 1)]}
                  </span>
                </div>
                <span className="text-[10px] text-cyan-400 font-bold shrink-0">
                  {isPropagating ? 'EXECUTING' : 'GROUNDED'}
                </span>
              </div>
            </motion.div>
          )}

          {/* VisionOS Floating Use-Case Dock */}
          <div className="pointer-events-auto p-1.5 rounded-full bg-black/65 border border-white/15 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] flex flex-wrap items-center justify-center gap-1.5">
            {!presenterMode &&
              SCENARIOS.map((s) => {
                const isActive = activeScenario.id === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => handleTriggerScenario(s)}
                    disabled={isPropagating}
                    className={`px-3.5 py-2 rounded-full text-[11px] font-bold tracking-wide transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-white text-black shadow-md'
                        : 'text-zinc-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: s.color, boxShadow: `0 0 8px ${s.color}` }}
                    />
                    <span className="hidden sm:inline">{s.shortTitle}</span>
                    <span className="sm:hidden">{s.shortTitle.split(' ')[0]}</span>
                  </button>
                );
              })}

            {!presenterMode && <span className="h-5 w-px bg-white/15 mx-0.5 hidden sm:inline" />}

            <button
              onClick={handleFireSurge}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-black text-[11px] uppercase tracking-wider hover:brightness-110 active:scale-95 transition-all flex items-center gap-1.5 shadow-lg cursor-pointer"
            >
              <IconBolt size={14} />
              <span>Surge</span>
            </button>

            {!presenterMode && (
              <button
                onClick={() => {
                  playCyberSound(620, 'sine', 0.05);
                  setShowControlsPopover(!showControlsPopover);
                }}
                className={`p-2 rounded-full transition-all cursor-pointer ${
                  showControlsPopover
                    ? 'bg-cyan-400 text-black'
                    : 'bg-white/5 text-zinc-300 hover:bg-white/15 hover:text-white'
                }`}
                title="3D Scene Controls"
              >
                <IconAdjustments size={15} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 1: INTERACTIVE 5-STAGE ANIMATED RAG PIPELINE */}
      {/* ========================================================================= */}
      <section className="relative z-10 py-28 px-4 sm:px-8 max-w-7xl mx-auto border-t border-white/10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6"
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest mb-3 text-cyan-400">
              <IconFileSearch size={16} />
              <DecryptedText text="END-TO-END RAG PIPELINE" speed={25} />
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight max-w-2xl">
              From Raw Documents To{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">
                Verified Answers.
              </span>
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
            Click any stage below to inspect how NPH Studio eliminates AI hallucinations and delivers sub-50ms retrieval at scale.
          </p>
        </motion.div>

        {/* Animated Horizontal Stage Selector with layoutId */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-8 p-2 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-xl">
          {PIPELINE_STAGES.map((stage, idx) => {
            const isSelected = activePipelineIdx === idx;
            return (
              <button
                key={stage.id}
                onClick={() => {
                  playCyberSound(640 + idx * 60, 'sine', 0.06);
                  setActivePipelineIdx(idx);
                  const matchingNode = NEURAL_NODES.find((n) => n.id === stage.nodeId);
                  if (matchingNode) setSelectedNode(matchingNode);
                }}
                className="relative px-4 py-3.5 rounded-2xl text-left transition-colors cursor-pointer group"
              >
                {isSelected && (
                  <motion.div
                    layoutId="activePipelinePill"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-2xl bg-white/12 border border-white/25 shadow-lg"
                  />
                )}
                <div className="relative z-10">
                  <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                    <span className={isSelected ? 'text-cyan-400 font-bold' : 'text-zinc-500'}>STAGE {stage.step}</span>
                    <span className="text-zinc-400">{stage.latency}</span>
                  </div>
                  <div className={`text-xs font-black uppercase tracking-tight ${isSelected ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'}`}>
                    {stage.name}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* 3D Tilt GlareCard Stage Deep-Dive */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activePipeline.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <GlareCard className="bg-white/[0.03] border border-white/12 backdrop-blur-2xl p-6 sm:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 space-y-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono font-bold">
                      STAGE {activePipeline.step} • {activePipeline.latency}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono font-bold">
                      {activePipeline.accuracy}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white">
                    {activePipeline.name}
                  </h3>

                  <p className="text-sm text-zinc-300 leading-relaxed">
                    {activePipeline.summary}
                  </p>

                  <div className="pt-3 border-t border-white/10 text-xs font-mono text-zinc-400">
                    <span className="text-zinc-500">Production Stack: </span>
                    <span className="text-white font-semibold">{activePipeline.stack}</span>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="p-5 rounded-2xl bg-[#050508] border border-white/10 font-mono text-xs shadow-inner">
                    <div className="flex items-center justify-between text-[10px] text-zinc-500 pb-3 mb-3 border-b border-white/10">
                      <span>LIVE TELEMETRY PAYLOAD</span>
                      <span className="text-emerald-400 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        VERIFIED
                      </span>
                    </div>
                    <pre className="text-cyan-300 overflow-x-auto leading-relaxed">
                      <code>{activePipeline.payload}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </GlareCard>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: 3D TILT GLARE BENTO — WHAT WE BUILD FOR CLIENTS */}
      {/* ========================================================================= */}
      <section className="relative z-10 py-24 px-4 sm:px-8 max-w-7xl mx-auto border-t border-white/10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6"
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest mb-3 text-purple-400">
              <IconBrain size={16} />
              Client Solutions
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight max-w-2xl">
              Built To Win{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                Enterprise Trust.
              </span>
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md leading-relaxed">
            Hover over each card to experience interactive 3D perspective physics while exploring our core engineering pillars.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: <IconDatabase size={24} />,
              accent: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
              title: 'Zero-Hallucination RAG',
              desc: 'Private AI knowledge bases over PDFs, Notion, and SQL with strict page-level citations and row-level security.',
              metricLabel: 'Recall Accuracy',
              metricVal: '99.4% Grounded',
              metricColor: 'text-cyan-400',
              delay: 0,
            },
            {
              icon: <IconShieldCheck size={24} />,
              accent: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
              title: 'Autonomous AI Agents',
              desc: 'Multi-step agents that safely execute Stripe refunds, CRM updates, and automated triage with Zod schema locks.',
              metricLabel: 'Tool Safety',
              metricVal: '100% Typed RPC',
              metricColor: 'text-amber-400',
              delay: 0.1,
            },
            {
              icon: <IconRocket size={24} />,
              accent: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
              title: '3D WebGL & Next.js UX',
              desc: 'High-converting interactive 3D product showcases and SaaS apps engineered in React 19 & Three.js at 60 FPS.',
              metricLabel: 'Frame Target',
              metricVal: '60-120 FPS Locked',
              metricColor: 'text-purple-400',
              delay: 0.2,
            },
          ].map((card, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: card.delay }}
            >
              <GlareCard className="h-full p-8 bg-white/[0.03] border border-white/10 backdrop-blur-xl flex flex-col justify-between">
                <div>
                  <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-6 ${card.accent}`}>
                    {card.icon}
                  </div>
                  <h3 className="text-xl font-black uppercase tracking-tight mb-3">{card.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-6">{card.desc}</p>
                </div>
                <div className="p-3 rounded-xl bg-black/45 border border-white/5 font-mono text-[11px] text-zinc-400 flex justify-between">
                  <span>{card.metricLabel}:</span>
                  <span className={`${card.metricColor} font-bold`}>{card.metricVal}</span>
                </div>
              </GlareCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: STUDIO IDE SOURCE INSPECTOR */}
      {/* ========================================================================= */}
      <section className="relative z-10 py-24 px-4 sm:px-8 max-w-6xl mx-auto border-t border-white/10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6"
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest mb-3 text-zinc-400">
              <IconCode size={16} className="text-purple-400" />
              Open Architectural Source
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
              Under The Hood of <span className="text-purple-400 whitespace-nowrap">Hero-002</span>.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md leading-relaxed">
            Instanced 3D pulse rendering, hybrid HNSW vector search, and multi-agent quorum orchestration.
          </p>
        </motion.div>

        <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-white/20 via-white/5 to-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
          <div className="rounded-[23px] bg-[#070709]/95 backdrop-blur-2xl overflow-hidden font-mono text-xs border border-white/5">
            <div className="px-5 py-4 bg-white/[0.04] border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#FF5F56] inline-block" />
                  <span className="w-3 h-3 rounded-full bg-[#FFBD2E] inline-block" />
                  <span className="w-3 h-3 rounded-full bg-[#27C93F] inline-block" />
                </div>
                <span className="h-4 w-px bg-white/15 hidden sm:inline" />
                <span className="hidden sm:inline text-[11px] text-zinc-400">
                  nph-studio / lab / <strong className="text-white">{activeCodeTab === 'synapse' ? 'NeuralSynapse3D.tsx' : activeCodeTab === 'rag' ? 'HybridVectorRAG.ts' : 'SwarmConsensus.ts'}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={handleRecompile}
                  disabled={isCompiling}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white text-[11px] transition-all cursor-pointer"
                >
                  <IconRefresh size={13} className={isCompiling ? 'animate-spin text-purple-400' : ''} />
                  <span>{isCompiling ? 'Syncing...' : 'Sync 3D Pulses'}</span>
                </button>

                <button
                  onClick={() => handleCopyCode(CODE_SNIPPETS[activeCodeTab])}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-black hover:bg-zinc-200 text-[11px] font-sans font-bold transition-all cursor-pointer"
                >
                  {codeCopied ? (
                    <>
                      <IconCheck size={14} className="text-emerald-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <IconCopy size={14} />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="px-4 bg-white/[0.02] border-b border-white/5 flex items-center gap-1 overflow-x-auto">
              {[
                { id: 'synapse' as const, name: 'NeuralSynapse3D.tsx', badge: 'Three.js', color: 'border-purple-400' },
                { id: 'rag' as const, name: 'HybridVectorRAG.ts', badge: 'pgvector', color: 'border-cyan-400' },
                { id: 'swarm' as const, name: 'SwarmConsensus.ts', badge: 'Agents', color: 'border-amber-400' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    playCyberSound(520, 'sine', 0.04);
                    setActiveCodeTab(tab.id);
                  }}
                  className={`flex items-center gap-2 px-4 py-3 text-xs font-mono transition-all border-b-2 cursor-pointer ${
                    activeCodeTab === tab.id
                      ? `${tab.color} text-white font-bold bg-white/[0.04]`
                      : 'border-transparent text-zinc-400 hover:text-white'
                  }`}
                >
                  <span>{tab.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-zinc-400">{tab.badge}</span>
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-6 bg-[#040406] overflow-x-auto min-h-[300px] max-h-[460px] overflow-y-auto">
              <CodeHighlighter code={CODE_SNIPPETS[activeCodeTab]} />
            </div>

            <div className="px-5 py-2.5 bg-white/[0.03] border-t border-white/5 flex flex-wrap items-center justify-between text-[10px] font-mono text-zinc-400 gap-2">
              <span className="text-purple-400 font-semibold">{compileStatus}</span>
              <span>React 19 • Three.js InstancedMesh • Zero GC</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: HIGH-CONVERTING 3D GLARE CTA */}
      {/* ========================================================================= */}
      <section className="relative z-10 py-24 px-4 sm:px-8 max-w-5xl mx-auto">
        <GlareCard className="p-8 sm:p-14 bg-gradient-to-r from-purple-950/40 via-black/80 to-cyan-950/40 border border-white/15 backdrop-blur-2xl text-center shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-xs font-mono text-purple-300 mb-6">
            <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
            Ready for Q1 / Q2 Enterprise Engagements
          </div>

          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight mb-4">
            Build Spatial AI With <span className="text-purple-400">NPH Studio</span>.
          </h2>
          <p className="text-sm text-zinc-300 max-w-xl mx-auto mb-8 leading-relaxed">
            Whether you need an interactive 3D product showcase, a Next.js SaaS MVP, or a sub-millisecond AI RAG pipeline, our studio ships production systems fast.
          </p>

          <div className="max-w-md mx-auto p-3.5 rounded-2xl bg-black/70 border border-white/10 flex items-center justify-between font-mono text-xs mb-8">
            <span className="text-zinc-300">npm i @nph-studio/neurospatial</span>
            <button
              onClick={handleCopyInstall}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px] font-sans font-bold transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <IconCheck size={14} className="text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <IconCopy size={14} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Magnetic>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('open-inquiry-modal'))}
                className="px-8 py-4 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl flex items-center gap-2 cursor-pointer"
              >
                <span>Schedule AI Architecture Sprint</span>
                <IconArrowRight size={16} />
              </button>
            </Magnetic>
            <Magnetic>
              <a
                href="https://wa.me/918787205784?text=Hi%20NPH%20Studio!%20I%20saw%20Hero-002%20(3D%20Synapse)%20and%20want%20to%20build%20an%20AI%20or%203D%20project."
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-4 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-200 font-bold text-xs uppercase tracking-widest hover:bg-purple-500/30 transition-all"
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
      <footer className="relative z-10 border-t border-white/10 bg-[#020204] py-16 px-6 sm:px-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
              <span className="text-sm font-black uppercase tracking-widest text-white">NPH Studio Lab</span>
              <span className="text-xs text-zinc-600 font-mono">/ Experiment #002 (NeuroSpatial)</span>
            </div>
            <p className="text-xs text-zinc-500 max-w-sm">
              Proprietary interactive exploratory prototypes built by NPH Studio for forward-thinking engineering teams.
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs font-bold uppercase tracking-widest">
            <Link href="/lab" className="text-zinc-400 hover:text-white transition-colors flex items-center gap-2">
              <IconArrowLeft size={16} />
              All Experiments
            </Link>
            <Link href="/lab/hero-001" className="text-zinc-400 hover:text-white transition-colors">
              Hero-001 (Aurora OS)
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
