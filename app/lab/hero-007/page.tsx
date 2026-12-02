'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import Link from 'next/link';
import {
  IconArrowLeft,
  IconSparkles,
  IconShoppingBag,
  IconSun,
  IconMoon,
  IconBulb,
  IconWind,
  IconRulerMeasure,
  IconCheck,
  IconX,
  IconTrash,
  IconArrowRight,
  IconRotateClockwise,
  IconPlus,
  IconTag,
  IconUsers,
  IconUpload,
} from '@tabler/icons-react';
import { Magnetic } from '@/components/premium/Magnetic';
import { GlareCard } from '@/components/premium/GlareCard';
import { DecryptedText } from '@/components/premium/DecryptedText';
import {
  EcommerceAtelierScene,
  COLORWAYS,
  FABRIC_SPECS,
  SKIN_TONES,
  GenderType,
  GarmentType,
  FabricType,
  LightingMode,
  SizeOption,
  SkinToneId,
} from '@/components/premium/3d/EcommerceAtelierScene';
import { RealManGlbSection } from '@/components/premium/3d/RealManGlbSection';

interface ProductMeta {
  id: GarmentType;
  gender: GenderType;
  label: string;
  name: string;
  subtitle: string;
  price: number;
  hasBreeze?: boolean;
}

const PRODUCTS: ProductMeta[] = [
  {
    id: 'evening-gown',
    gender: 'women',
    label: 'Evening Gown',
    name: 'Aurelia Couture Gown',
    subtitle: 'Women • Sculpted Bodice & 14-Pleat Floor Skirt',
    price: 1480,
    hasBreeze: true,
  },
  {
    id: 'wrap-dress',
    gender: 'women',
    label: 'Wrap Dress',
    name: 'Sienna Silk Wrap Dress',
    subtitle: 'Women • Diagonal Draped Collar & Midi Flare',
    price: 890,
    hasBreeze: true,
  },
  {
    id: 'mens-tuxedo',
    gender: 'men',
    label: '3-Pc Tuxedo',
    name: 'Savile Peak Tuxedo',
    subtitle: 'Men • Broad-Shoulder Jacket, Silk Bowtie & Trousers',
    price: 1650,
  },
  {
    id: 'mens-trench',
    gender: 'men',
    label: 'Tailored Trench',
    name: 'Mayfair Long Coat',
    subtitle: 'Men • Architectural Overcoat & Silk Necktie',
    price: 1290,
  },
  {
    id: 'unisex-hoodie',
    gender: 'unisex',
    label: 'Heavy Hoodie',
    name: 'Studio 520gsm Set',
    subtitle: 'Unisex • Drop-Shoulder Hoodie & Tapered Joggers',
    price: 380,
  },
  {
    id: 'atelier-tote',
    gender: 'unisex',
    label: 'Atelier Tote',
    name: 'Monolith Leather Tote',
    subtitle: 'Unisex • Structured Handbag & 24K Brass Lock',
    price: 1120,
  },
];

interface BagItem {
  uid: string;
  gender: GenderType;
  productName: string;
  colorName: string;
  colorHex: string;
  fabricName: string;
  size: SizeOption;
  price: number;
}

export default function EcommerceAtelierPage() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  const [gender, setGender] = useState<GenderType>('women');
  const [garment, setGarment] = useState<GarmentType>('evening-gown');
  const [colorway, setColorway] = useState(COLORWAYS[0]);
  const [fabric, setFabric] = useState<FabricType>('silk');
  const [size, setSize] = useState<SizeOption>('M');
  const [skinTone, setSkinTone] = useState<SkinToneId>('warm');
  const [userPhotoUrl, setUserPhotoUrl] = useState<string | null>(null);
  const [breeze, setBreeze] = useState(0.45);
  const [lighting, setLighting] = useState<LightingMode>('boutique');
  const [autoRotate, setAutoRotate] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);

  const [activeHotspot, setActiveHotspot] = useState<{ title: string; detail: string } | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [justAdded, setJustAdded] = useState(false);
  const bagCounterRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUserPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
  };

  // Gender-aware AI Size Advisor
  const [heightCm, setHeightCm] = useState(170);
  const [fitPref, setFitPref] = useState<'Tailored' | 'Regular' | 'Relaxed'>('Tailored');

  const genderProducts = PRODUCTS.filter((p) => p.gender === gender);
  const activeProduct = PRODUCTS.find((p) => p.id === garment) || genderProducts[0];

  const handleGenderChange = (nextGender: GenderType) => {
    setGender(nextGender);
    const firstForGender = PRODUCTS.find((p) => p.gender === nextGender);
    if (firstForGender) {
      setGarment(firstForGender.id);
    }
    if (nextGender === 'women') {
      setColorway(COLORWAYS[0]); // Ivory Floral Couture
      setSkinTone('fair');
    } else if (nextGender === 'men') {
      setColorway(COLORWAYS[2]); // Midnight & Red Uniform
      setSkinTone('fair');
    }
    setActiveHotspot(null);
  };

  const recommendedSize: SizeOption =
    gender === 'men'
      ? heightCm < 168
        ? 'XS'
        : heightCm < 174
        ? 'S'
        : heightCm < 181
        ? 'M'
        : heightCm < 188
        ? 'L'
        : 'XL'
      : heightCm < 160
      ? 'XS'
      : heightCm < 166
      ? 'S'
      : heightCm < 173
      ? 'M'
      : heightCm < 180
      ? 'L'
      : 'XL';

  const handleAddToBag = () => {
    bagCounterRef.current += 1;
    const item: BagItem = {
      uid: `${garment}-${colorway.id}-${fabric}-${size}-${bagCounterRef.current}`,
      gender,
      productName: activeProduct.name,
      colorName: colorway.name,
      colorHex: colorway.hex,
      fabricName: FABRIC_SPECS[fabric].name,
      size,
      price: activeProduct.price,
    };
    setBagItems((prev) => [item, ...prev]);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const bagTotal = bagItems.reduce((sum, item) => sum + item.price, 0);

  return (
    <main className="relative min-h-screen bg-[#070709] text-white selection:bg-rose-500/30 font-sans overflow-x-hidden">
      {/* Subtle Corner Ambient Glow */}
      <div
        className="fixed top-[-15%] left-[-10%] w-[700px] h-[500px] blur-[170px] pointer-events-none z-0 opacity-20 transition-colors duration-700"
        style={{ background: `radial-gradient(circle, ${colorway.sheenHex}, transparent 70%)` }}
      />
      <div className="fixed inset-0 z-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none opacity-40" />

      {/* ========================================================================= */}
      {/* TOP BOUTIQUE NAVIGATION BAR */}
      {/* ========================================================================= */}
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7 }}
        className="fixed top-0 left-0 w-full z-50 backdrop-blur-2xl bg-black/60 border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/lab"
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors group"
            >
              <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center group-hover:border-white group-hover:bg-white group-hover:text-black transition-all">
                <IconArrowLeft size={16} />
              </div>
              <span className="hidden sm:inline font-mono">Vault</span>
            </Link>

            <span className="h-4 w-px bg-white/20" />

            <div className="flex items-center gap-2">
              <span className="text-sm font-black tracking-tight uppercase">Atelier-07</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-zinc-200 border border-white/15 uppercase">
                {gender} Fitting
              </span>
            </div>
          </div>

          {/* Lighting Environment Switcher */}
          <div className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono">
            {[
              { id: 'boutique' as const, label: 'Boutique', icon: <IconMoon size={12} /> },
              { id: 'runway' as const, label: 'Runway', icon: <IconBulb size={12} /> },
              { id: 'daylight' as const, label: 'Daylight', icon: <IconSun size={12} /> },
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setLighting(mode.id)}
                className={`px-3 py-1 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
                  lighting === mode.id ? 'bg-white text-black font-bold' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {mode.icon}
                <span>{mode.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowHotspots(!showHotspots)}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-mono font-bold transition-all cursor-pointer ${
                showHotspots ? 'bg-white/15 text-white border border-white/25' : 'bg-white/5 text-zinc-400 border border-white/10'
              }`}
            >
              <IconTag size={13} />
              <span>Craft Pins</span>
            </button>

            <button
              onClick={() => setBagOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-white text-black text-xs font-black uppercase tracking-wider hover:scale-105 transition-all cursor-pointer"
            >
              <IconShoppingBag size={15} />
              <span>Bag ({bagItems.length})</span>
            </button>
          </div>
        </div>

        <motion.div
          style={{ scaleX, backgroundColor: colorway.sheenHex }}
          className="h-[2px] w-full origin-left"
        />
      </motion.header>

      {/* ========================================================================= */}
      {/* FULL-BLEED 3D REAL-TIME E-COMMERCE STAGE */}
      {/* ========================================================================= */}
      <section className="relative min-h-[820px] h-screen flex flex-col justify-between pt-20 pb-6 px-4 sm:px-8 overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-auto">
          <EcommerceAtelierScene
            garment={garment}
            colorway={colorway}
            fabric={fabric}
            size={size}
            skinTone={skinTone}
            userPhotoUrl={userPhotoUrl}
            breeze={breeze}
            lighting={lighting}
            autoRotate={autoRotate}
            showHotspots={showHotspots}
            onSelectHotspot={(title, detail) => setActiveHotspot({ title, detail })}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full flex flex-col lg:flex-row items-start justify-between gap-4 pointer-events-none pt-3">
          {/* Product Header */}
          <div className="pointer-events-none max-w-sm">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-200 mb-3">
              <IconSparkles size={12} style={{ color: colorway.sheenHex }} />
              <DecryptedText text="REAL-TIME 3D TAILOR FITTING" speed={20} />
            </div>
            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-[0.9] text-white">
              {activeProduct.name}
            </h1>
            <p className="text-xs font-mono text-zinc-400 mt-2">{activeProduct.subtitle}</p>
            <div className="flex items-center gap-3 mt-3">
              <span className="text-2xl font-black tracking-tight text-white">${activeProduct.price}</span>
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                98.4% Fit Match ({size})
              </span>
            </div>
            <p className="text-[11px] font-mono text-zinc-400 mt-3">
              Drag 360° • Scroll to zoom • Click + pins on garment
            </p>
          </div>

          {/* Real-Time Virtual Try-On + Gender + Garment Configurator Card */}
          <div className="pointer-events-auto w-full sm:w-96 p-5 rounded-3xl bg-black/75 border border-white/15 backdrop-blur-2xl shadow-2xl space-y-3.5 ml-auto">
            {/* 00 / Upload Your Photo onto 3D NPC + Skin Tone */}
            <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
                  00 / Virtual Try-On Avatar
                </span>
                {userPhotoUrl && (
                  <button
                    onClick={() => setUserPhotoUrl(null)}
                    className="text-[10px] font-mono text-zinc-400 hover:text-red-400 cursor-pointer"
                  >
                    Reset Face
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <IconUpload size={14} className="text-emerald-400" />
                  <span>{userPhotoUrl ? 'Change Your Photo' : 'Upload Your Photo'}</span>
                </button>
                {userPhotoUrl && (
                  <div className="w-9 h-9 rounded-full border-2 border-emerald-400 overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={userPhotoUrl} alt="Uploaded user" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[10px] font-mono text-zinc-400">Skin Tone:</span>
                <div className="flex items-center gap-1.5">
                  {(Object.keys(SKIN_TONES) as SkinToneId[]).map((tone) => (
                    <button
                      key={tone}
                      onClick={() => setSkinTone(tone)}
                      title={SKIN_TONES[tone].name}
                      className={`w-5 h-5 rounded-full border-2 transition-transform cursor-pointer ${
                        skinTone === tone ? 'border-white scale-115' : 'border-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: SKIN_TONES[tone].hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* 01 / Gender & Tailor Form Selector */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 flex items-center gap-1.5 mb-2">
                <IconUsers size={12} /> 01 / Gender &amp; NPC Silhouette
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['women', 'men', 'unisex'] as GenderType[]).map((g) => (
                  <button
                    key={g}
                    onClick={() => handleGenderChange(g)}
                    className={`py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                      gender === g
                        ? 'bg-white text-black shadow-md'
                        : 'bg-white/5 text-zinc-300 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* 02 / Garment Selection for Selected Gender */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                02 / Select {gender} Piece
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {genderProducts.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setGarment(p.id);
                      setActiveHotspot(null);
                    }}
                    className={`py-2 px-3 rounded-xl text-[11px] font-bold uppercase transition-all cursor-pointer flex items-center justify-between ${
                      garment === p.id
                        ? 'bg-white/20 text-white border border-white'
                        : 'bg-white/5 text-zinc-300 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    <span className="truncate">{p.label}</span>
                    <span className="text-[10px] font-mono text-zinc-400">${p.price}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 03 / Real-Time Fabric Physics */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                03 / Fabric Material ({FABRIC_SPECS[fabric].name})
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {(Object.keys(FABRIC_SPECS) as FabricType[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFabric(f)}
                    className={`py-1.5 rounded-xl text-[10px] font-mono uppercase transition-all cursor-pointer ${
                      fabric === f
                        ? 'bg-white/20 text-white border border-white font-bold'
                        : 'bg-white/5 text-zinc-400 border border-white/10 hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* 04 / Colorway Swatches */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 block mb-2">
                04 / Colorway ({colorway.name})
              </span>
              <div className="flex items-center gap-2.5">
                {COLORWAYS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setColorway(c)}
                    title={c.name}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                      colorway.id === c.id ? 'border-white scale-115 shadow-lg' : 'border-white/25 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            {/* 05 / Size Proportion */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                  05 / Size Fit ({gender})
                </span>
                <span className="text-[10px] font-mono text-emerald-400">Rec: {recommendedSize}</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {(['XS', 'S', 'M', 'L', 'XL'] as SizeOption[]).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`py-1.5 rounded-xl text-[11px] font-mono font-bold transition-all cursor-pointer ${
                      size === s
                        ? 'bg-white text-black'
                        : 'bg-white/5 text-zinc-300 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Breeze Drape Slider for Dresses */}
            {activeProduct.hasBreeze && (
              <div className="pt-1">
                <div className="flex justify-between text-[10px] font-mono text-zinc-400 mb-1">
                  <span className="flex items-center gap-1">
                    <IconWind size={12} /> Live Wind Drape
                  </span>
                  <span className="text-white font-bold">{Math.round(breeze * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={breeze}
                  onChange={(e) => setBreeze(parseFloat(e.target.value))}
                  className="w-full accent-white bg-white/15 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            )}

            {/* Add to Bag */}
            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={handleAddToBag}
                className="flex-1 py-3 rounded-2xl bg-white text-black font-black text-xs uppercase tracking-widest hover:brightness-95 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xl"
              >
                {justAdded ? (
                  <>
                    <IconCheck size={16} className="text-emerald-600" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <IconPlus size={15} />
                    <span>Add Look • ${activeProduct.price}</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setAutoRotate(!autoRotate)}
                title="Toggle 360° Turntable"
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  autoRotate ? 'bg-white/15 border-white/30 text-white' : 'bg-white/5 border-white/10 text-zinc-400'
                }`}
              >
                <IconRotateClockwise size={16} className={autoRotate ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Hotspot Detail Popover */}
        <AnimatePresence>
          {activeHotspot && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="relative z-20 max-w-md mx-auto w-full p-4 rounded-2xl bg-black/80 border border-white/20 backdrop-blur-2xl flex items-start justify-between gap-4 shadow-2xl"
            >
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block mb-0.5">
                  Craftsmanship Inspection
                </span>
                <h4 className="text-sm font-black text-white">{activeHotspot.title}</h4>
                <p className="text-xs text-zinc-300 mt-1">{activeHotspot.detail}</p>
              </div>
              <button
                onClick={() => setActiveHotspot(null)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 cursor-pointer"
              >
                <IconX size={14} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ========================================================================= */}
      {/* NEW SECTION: REAL 3D MAN (.GLB BINARY ASSET STUDIO) */}
      {/* ========================================================================= */}
      <RealManGlbSection />

      {/* ========================================================================= */}
      {/* SECTION 1: GENDER-CALIBRATED AI VIRTUAL FIT ADVISOR */}
      {/* ========================================================================= */}
      <section className="relative z-10 py-24 px-4 sm:px-8 max-w-6xl mx-auto border-t border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-rose-400">
              <IconRulerMeasure size={16} />
              Gender-Calibrated AI Size Advisor
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight">
              Check Your Exact <span style={{ color: colorway.sheenHex }}>Tailored Fit</span>.
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Adjust height and silhouette preference for <strong>{gender}</strong> sizing—instantly scaling the 3D garment mannequin and cutting e-commerce size returns by up to 38%.
            </p>

            <div className="p-6 rounded-3xl bg-white/[0.03] border border-white/10 space-y-5">
              <div>
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-zinc-400">Height</span>
                  <span className="text-white font-bold">{heightCm} cm</span>
                </div>
                <input
                  type="range"
                  min={152}
                  max={196}
                  value={heightCm}
                  onChange={(e) => {
                    const h = parseInt(e.target.value, 10);
                    setHeightCm(h);
                    const rec: SizeOption =
                      gender === 'men'
                        ? h < 168
                          ? 'XS'
                          : h < 174
                          ? 'S'
                          : h < 181
                          ? 'M'
                          : h < 188
                          ? 'L'
                          : 'XL'
                        : h < 160
                        ? 'XS'
                        : h < 166
                        ? 'S'
                        : h < 173
                        ? 'M'
                        : h < 180
                        ? 'L'
                        : 'XL';
                    setSize(rec);
                  }}
                  className="w-full accent-white bg-white/15 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div>
                <span className="text-xs font-mono text-zinc-400 block mb-2">Silhouette Preference</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Tailored', 'Regular', 'Relaxed'] as const).map((pref) => (
                    <button
                      key={pref}
                      onClick={() => setFitPref(pref)}
                      className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        fitPref === pref ? 'bg-white text-black' : 'bg-white/5 text-zinc-300 border border-white/10'
                      }`}
                    >
                      {pref}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <GlareCard className="p-8 sm:p-10 bg-white/[0.03] border border-white/12 backdrop-blur-2xl">
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                AI Fit Recommendation ({gender})
              </span>
              <div className="flex items-baseline gap-4 mt-3 mb-6">
                <span className="text-6xl font-black text-white">{recommendedSize}</span>
                <span className="text-sm font-mono text-emerald-400 font-bold">98.4% Confidence</span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed mb-6">
                Calibrated for <strong>{gender}</strong> proportions at {heightCm} cm with a <strong>{fitPref}</strong> drape in{' '}
                <strong>{FABRIC_SPECS[fabric].name}</strong>.
              </p>
              <div className="grid grid-cols-3 gap-3 font-mono text-[11px]">
                <div className="p-3 rounded-2xl bg-black/50 border border-white/5">
                  <span className="text-zinc-500 block">Conversion</span>
                  <span className="text-emerald-400 font-bold">+42% Cart</span>
                </div>
                <div className="p-3 rounded-2xl bg-black/50 border border-white/5">
                  <span className="text-zinc-500 block">Returns</span>
                  <span className="text-cyan-400 font-bold">-38% Drop</span>
                </div>
                <div className="p-3 rounded-2xl bg-black/50 border border-white/5">
                  <span className="text-zinc-500 block">WebGL</span>
                  <span className="text-white font-bold">60 FPS</span>
                </div>
              </div>
            </GlareCard>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: AGENCY CONVERSION CTA */}
      {/* ========================================================================= */}
      <section className="relative z-10 py-20 px-4 sm:px-8 max-w-5xl mx-auto">
        <GlareCard className="p-8 sm:p-14 bg-white/[0.03] border border-white/15 backdrop-blur-2xl text-center shadow-2xl">
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight mb-4">
            Launch 3D Commerce With <span style={{ color: colorway.sheenHex }}>NPH Studio</span>.
          </h2>
          <p className="text-sm text-zinc-300 max-w-xl mx-auto mb-8 leading-relaxed">
            We build custom 3D virtual showrooms, real-time garment &amp; product configurators, and AI shopping assistants for modern e-commerce brands.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Magnetic>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent('open-inquiry-modal'))}
                className="px-8 py-4 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Build Your 3D Storefront</span>
                <IconArrowRight size={16} />
              </button>
            </Magnetic>
            <Magnetic>
              <a
                href="https://wa.me/918787205784?text=Hi%20NPH%20Studio!%20I%20saw%20Atelier-07%20and%20want%20to%20build%20a%203D%20e-commerce%20configurator."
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
      {/* SLIDE-OVER SHOPPING BAG DRAWER */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {bagOpen && (
          <div className="fixed inset-0 z-[100] flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBagOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="relative z-10 w-full max-w-md bg-[#0a0a0f] border-l border-white/15 p-6 flex flex-col justify-between h-full"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <h3 className="text-lg font-black uppercase tracking-tight">Your Configured Bag ({bagItems.length})</h3>
                  <button onClick={() => setBagOpen(false)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 cursor-pointer">
                    <IconX size={16} />
                  </button>
                </div>

                <div className="mt-4 space-y-3 max-h-[60vh] overflow-y-auto">
                  {bagItems.length === 0 ? (
                    <p className="text-xs text-zinc-500 font-mono py-12 text-center">
                      Your Atelier bag is empty. Configure a look and click &quot;Add Look&quot;.
                    </p>
                  ) : (
                    bagItems.map((item) => (
                      <div key={item.uid} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full border border-white/30 shrink-0" style={{ backgroundColor: item.colorHex }} />
                          <div>
                            <div className="text-xs font-black uppercase">{item.productName}</div>
                            <div className="text-[10px] font-mono text-zinc-400 capitalize">
                              {item.gender} • {item.colorName} • {item.fabricName} • Size {item.size}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono font-bold">${item.price}</span>
                          <button
                            onClick={() => setBagItems((prev) => prev.filter((x) => x.uid !== item.uid))}
                            className="text-zinc-500 hover:text-red-400 cursor-pointer"
                          >
                            <IconTrash size={14} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="flex justify-between text-sm font-mono">
                  <span className="text-zinc-400">Subtotal</span>
                  <span className="text-white font-bold">${bagTotal.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => {
                    setBagOpen(false);
                    window.dispatchEvent(new CustomEvent('open-inquiry-modal'));
                  }}
                  className="w-full py-3.5 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest hover:brightness-95 transition-all cursor-pointer"
                >
                  Book Demo Checkout
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
