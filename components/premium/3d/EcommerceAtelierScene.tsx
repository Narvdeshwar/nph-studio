'use client';
import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Float,
  OrbitControls,
  Environment,
  Lightformer,
  Html,
  ContactShadows,
} from '@react-three/drei';
import * as THREE from 'three';

export type GenderType = 'women' | 'men' | 'unisex';
export type GarmentType =
  | 'evening-gown'
  | 'wrap-dress'
  | 'mens-tuxedo'
  | 'mens-trench'
  | 'unisex-hoodie'
  | 'atelier-tote';
export type FabricType = 'silk' | 'velvet' | 'satin' | 'linen';
export type LightingMode = 'boutique' | 'runway' | 'daylight';
export type SizeOption = 'XS' | 'S' | 'M' | 'L' | 'XL';
export type SkinToneId = 'fair' | 'warm' | 'olive' | 'tan' | 'deep';

export const SKIN_TONES: Record<SkinToneId, { name: string; hex: string }> = {
  fair: { name: 'Porcelain', hex: '#F3CBB4' },
  warm: { name: 'Warm Sand', hex: '#E1AC89' },
  olive: { name: 'Golden Olive', hex: '#C68B66' },
  tan: { name: 'Rich Amber', hex: '#965F3E' },
  deep: { name: 'Deep Espresso', hex: '#583422' },
};

export interface ColorwayOption {
  id: string;
  name: string;
  hex: string;
  sheenHex: string;
  hardwareHex: string;
}

export const COLORWAYS: ColorwayOption[] = [
  { id: 'floral', name: 'Ivory Floral', hex: '#F5EFE6', sheenHex: '#E11D48', hardwareHex: '#BE123C' },
  { id: 'crimson', name: 'Crimson Atelier', hex: '#9F1239', sheenHex: '#FDA4AF', hardwareHex: '#FBBF24' },
  { id: 'noir', name: 'Midnight & Red', hex: '#141418', sheenHex: '#EF4444', hardwareHex: '#FBBF24' },
  { id: 'emerald', name: 'Emerald Velvet', hex: '#065F46', sheenHex: '#6EE7B7', hardwareHex: '#FCD34D' },
  { id: 'cobalt', name: 'Royal Cobalt', hex: '#1E3A8A', sheenHex: '#60A5FA', hardwareHex: '#F8FAFC' },
];

export const FABRIC_SPECS: Record<
  FabricType,
  { name: string; roughness: number; metalness: number; sheen: number; sheenRoughness: number; clearcoat: number }
> = {
  silk: { name: 'Mulberry Silk', roughness: 0.26, metalness: 0.12, sheen: 1.0, sheenRoughness: 0.22, clearcoat: 0.22 },
  velvet: { name: 'Italian Velvet', roughness: 0.8, metalness: 0.02, sheen: 1.0, sheenRoughness: 0.55, clearcoat: 0.0 },
  satin: { name: 'Liquid Satin', roughness: 0.18, metalness: 0.32, sheen: 0.9, sheenRoughness: 0.15, clearcoat: 0.35 },
  linen: { name: 'Organic Linen', roughness: 0.88, metalness: 0.0, sheen: 0.35, sheenRoughness: 0.8, clearcoat: 0.0 },
};

const SIZE_SCALES: Record<SizeOption, [number, number, number]> = {
  XS: [0.9, 0.96, 0.9],
  S: [0.95, 0.98, 0.95],
  M: [1.0, 1.0, 1.0],
  L: [1.07, 1.02, 1.07],
  XL: [1.14, 1.04, 1.14],
};

// High-resolution GPU procedural fabric micro-weave bump & roughness generator
function useFabricTextures(fabric: FabricType) {
  return useMemo(() => {
    if (typeof document === 'undefined') {
      return { bumpMap: null, roughnessMap: null };
    }

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, size, size);

      if (fabric === 'linen') {
        // Crisp woven warp & weft cross-hatch threads
        for (let y = 0; y < size; y += 4) {
          ctx.fillStyle = y % 8 === 0 ? '#b8b8b8' : '#585858';
          ctx.fillRect(0, y, size, 2);
        }
        for (let x = 0; x < size; x += 4) {
          ctx.fillStyle = x % 8 === 0 ? 'rgba(215,215,215,0.55)' : 'rgba(60,60,60,0.55)';
          ctx.fillRect(x, 0, 2, size);
        }
      } else if (fabric === 'silk' || fabric === 'satin') {
        // Fine diagonal 45-degree micro-twill weave for crisp specular shimmer
        ctx.strokeStyle = fabric === 'satin' ? '#a6a6a6' : '#9c9c9c';
        ctx.lineWidth = 1.2;
        for (let i = -size; i < size * 2; i += 4) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + size, size);
          ctx.stroke();
        }
      } else {
        // Velvet plush micro-pile grain (deterministic stipple pattern)
        for (let y = 0; y < size; y += 2) {
          for (let x = 0; x < size; x += 2) {
            const hash = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
            const v = Math.floor(95 + hash * 85);
            ctx.fillStyle = `rgb(${v},${v},${v})`;
            ctx.fillRect(x, y, 2, 2);
          }
        }
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(fabric === 'linen' ? 16 : 22, fabric === 'linen' ? 16 : 22);
    texture.anisotropy = 16;
    texture.needsUpdate = true;

    return { bumpMap: texture, roughnessMap: texture };
  }, [fabric]);
}

// Procedural crimson floral botanical print texture for the Ivory Floral couture dress
function useFloralPrintTexture(enabled: boolean) {
  return useMemo(() => {
    if (!enabled || typeof document === 'undefined') return null;

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#F6F0E6';
    ctx.fillRect(0, 0, size, size);

    const drawFlower = (cx: number, cy: number, r: number) => {
      // Botanical leaves
      ctx.fillStyle = '#3f4a3c';
      for (let l = 0; l < 3; l++) {
        const a = (l / 3) * Math.PI * 2 + 0.3;
        ctx.save();
        ctx.translate(cx + Math.cos(a) * r * 1.1, cy + Math.sin(a) * r * 1.1);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.55, r * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // 5 crimson petals
      ctx.fillStyle = '#9F1239';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r * 0.65, cy + Math.sin(a) * r * 0.65, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      // Golden center
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
    };

    const coords = [
      [64, 72, 18],
      [190, 48, 14],
      [320, 88, 20],
      [440, 64, 15],
      [110, 190, 21],
      [256, 175, 17],
      [390, 210, 19],
      [480, 180, 13],
      [55, 320, 16],
      [175, 340, 22],
      [310, 310, 16],
      [430, 350, 20],
      [95, 445, 18],
      [235, 460, 15],
      [365, 440, 21],
      [475, 470, 14],
    ];
    coords.forEach(([x, y, r]) => drawFlower(x, y, r));

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    tex.needsUpdate = true;
    return tex;
  }, [enabled]);
}

// Build realistic organic human tailor-form LatheGeometry by gender
function useMannequinTorso(gender: GenderType) {
  return useMemo(() => {
    let pts: THREE.Vector2[];
    if (gender === 'women') {
      pts = [
        new THREE.Vector2(0.01, -0.58),
        new THREE.Vector2(0.36, -0.52), // Hips
        new THREE.Vector2(0.32, -0.25),
        new THREE.Vector2(0.23, 0.02),  // Narrow waist
        new THREE.Vector2(0.34, 0.32),  // Bust
        new THREE.Vector2(0.33, 0.52),  // Shoulders
        new THREE.Vector2(0.11, 0.64),  // Neck base
        new THREE.Vector2(0.095, 0.82), // Neck top
        new THREE.Vector2(0.01, 0.85),
      ];
    } else if (gender === 'men') {
      pts = [
        new THREE.Vector2(0.01, -0.6),
        new THREE.Vector2(0.33, -0.52), // Pelvis
        new THREE.Vector2(0.31, -0.2),
        new THREE.Vector2(0.32, 0.08),  // Straight athletic waist
        new THREE.Vector2(0.41, 0.38),  // Broad chest
        new THREE.Vector2(0.43, 0.56),  // Broad shoulders
        new THREE.Vector2(0.13, 0.68),  // Neck base
        new THREE.Vector2(0.115, 0.86), // Neck top
        new THREE.Vector2(0.01, 0.89),
      ];
    } else {
      pts = [
        new THREE.Vector2(0.01, -0.58),
        new THREE.Vector2(0.35, -0.5),
        new THREE.Vector2(0.33, -0.15),
        new THREE.Vector2(0.33, 0.15),
        new THREE.Vector2(0.38, 0.45),
        new THREE.Vector2(0.38, 0.58),
        new THREE.Vector2(0.12, 0.68),
        new THREE.Vector2(0.105, 0.84),
        new THREE.Vector2(0.01, 0.87),
      ];
    }
    const curve = new THREE.SplineCurve(pts);
    const sampled = curve.getPoints(48);
    const geo = new THREE.LatheGeometry(sampled, 48);
    // Slightly flatten front-to-back for natural anatomical depth
    geo.scale(1.06, 1, 0.72);
    geo.computeVertexNormals();
    return geo;
  }, [gender]);
}

// Load user-uploaded photo into a GPU texture for real-time 3D NPC face mapping
function useUserFaceTexture(photoUrl: string | null) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!photoUrl) return;

    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.load(photoUrl, (loaded) => {
      if (cancelled) {
        loaded.dispose();
        return;
      }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.needsUpdate = true;
      setTexture((prev) => {
        if (prev) prev.dispose();
        return loaded;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [photoUrl]);

  return photoUrl ? texture : null;
}

function RealNpcCharacter({
  gender,
  skinTone,
  userPhotoUrl,
  showArms = true,
  showLegs = true,
}: {
  gender: GenderType;
  skinTone: SkinToneId;
  userPhotoUrl: string | null;
  showArms?: boolean;
  showLegs?: boolean;
}) {
  const torsoGeo = useMannequinTorso(gender);
  const headRef = useRef<THREE.Group>(null);
  const faceTexture = useUserFaceTexture(userPhotoUrl);
  const skinHex = SKIN_TONES[skinTone].hex;

  // Natural subtle idle head & breathing movement
  useFrame((state) => {
    if (headRef.current) {
      const t = state.clock.elapsedTime;
      headRef.current.rotation.y = Math.sin(t * 0.7) * 0.08 + state.pointer.x * 0.14;
      headRef.current.rotation.x = Math.sin(t * 0.5) * 0.03 - state.pointer.y * 0.06;
    }
  });

  const armX = gender === 'men' ? 0.53 : gender === 'unisex' ? 0.48 : 0.41;
  const armRadius = gender === 'men' ? 0.085 : 0.068;
  const hairColor = '#171312';

  return (
    <group position={[0, 0.68, 0]}>
      {/* Realistic Human Torso */}
      <mesh geometry={torsoGeo}>
        <meshPhysicalMaterial color={skinHex} roughness={0.62} metalness={0.02} sheen={0.3} sheenColor="#ffcdb2" />
      </mesh>

      {/* Articulated Head + Real-Time Uploaded User Photo Face */}
      <group ref={headRef} position={[0, 1.06, 0.02]}>
        {/* Sculpted Head Cranium */}
        <mesh scale={[0.88, 1.08, 0.94]}>
          <sphereGeometry args={[0.21, 40, 40]} />
          <meshPhysicalMaterial color={skinHex} roughness={0.58} metalness={0.02} sheen={0.25} />
        </mesh>

        {/* Chin & Jaw Contour */}
        <mesh position={[0, -0.1, 0.04]} scale={[0.75, 0.85, 0.82]}>
          <sphereGeometry args={[0.15, 24, 24]} />
          <meshPhysicalMaterial color={skinHex} roughness={0.58} />
        </mesh>

        {/* User Uploaded Photo Mapped Onto Front Face Portrait Surface OR Stylized Anime NPC Features */}
        {faceTexture ? (
          <mesh position={[0, -0.01, 0.185]}>
            <circleGeometry args={[0.145, 48]} />
            <meshBasicMaterial map={faceTexture} toneMapped={false} />
          </mesh>
        ) : (
          <group>
            {/* Expressive Cyan-Blue Anime Eyes + Specular Highlights */}
            {[-0.062, 0.062].map((ex, ei) => (
              <group key={ei} position={[ex, 0.015, 0.175]}>
                {/* Sclera */}
                <mesh scale={[1.15, 0.85, 0.5]}>
                  <sphereGeometry args={[0.025, 16, 16]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.2} />
                </mesh>
                {/* Bright Cyan Iris */}
                <mesh position={[0, 0, 0.008]} scale={[1, 1, 0.5]}>
                  <sphereGeometry args={[0.017, 16, 16]} />
                  <meshBasicMaterial color={gender === 'men' ? '#38BDF8' : '#22D3EE'} />
                </mesh>
                {/* Pupil */}
                <mesh position={[0, 0, 0.013]}>
                  <sphereGeometry args={[0.008, 12, 12]} />
                  <meshBasicMaterial color="#09090b" />
                </mesh>
                {/* Specular Catchlight */}
                <mesh position={[0.006, 0.006, 0.016]}>
                  <sphereGeometry args={[0.004, 8, 8]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                {/* Eyelash / Brow */}
                <mesh position={[0, 0.028, 0.006]} rotation={[0, 0, ei === 0 ? 0.1 : -0.1]}>
                  <boxGeometry args={[0.052, 0.009, 0.01]} />
                  <meshStandardMaterial color={gender === 'men' ? '#e2e8f0' : '#171312'} roughness={0.5} />
                </mesh>
              </group>
            ))}

            {/* Nose Bridge */}
            <mesh position={[0, -0.018, 0.195]} rotation={[-0.15, 0, 0]}>
              <boxGeometry args={[0.022, 0.055, 0.028]} />
              <meshPhysicalMaterial color={skinHex} roughness={0.58} />
            </mesh>
            {/* Lips */}
            <mesh position={[0, -0.082, 0.18]}>
              <boxGeometry args={[0.055, 0.015, 0.02]} />
              <meshStandardMaterial color={gender === 'women' ? '#be123c' : '#8c4a4a'} roughness={0.4} />
            </mesh>
          </group>
        )}

        {/* Gender-Specific Anime Hair Styling */}
        {gender === 'women' ? (
          <group>
            {/* Dark Espresso Hair Crown */}
            <mesh position={[0, 0.06, -0.02]} scale={[0.98, 1.0, 1.04]}>
              <sphereGeometry args={[0.218, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              <meshStandardMaterial color={hairColor} roughness={0.38} metalness={0.18} />
            </mesh>
            {/* Long Flowing Wavy Back Hair Cascade */}
            <mesh position={[0, -0.24, -0.14]} scale={[1.1, 1.0, 0.65]}>
              <cylinderGeometry args={[0.22, 0.34, 0.72, 32]} />
              <meshStandardMaterial color={hairColor} roughness={0.4} metalness={0.15} />
            </mesh>
            {/* Side Wavy Locks + Signature Silver-White Front Highlight Streaks */}
            {[-1, 1].map((side) => (
              <group key={side}>
                <mesh position={[side * 0.18, -0.18, 0.04]} rotation={[0.08, 0, side * -0.1]}>
                  <capsuleGeometry args={[0.055, 0.45, 12, 20]} />
                  <meshStandardMaterial color={hairColor} roughness={0.38} />
                </mesh>
                {/* Silver-White Front Streak */}
                <mesh position={[side * 0.155, -0.12, 0.1]} rotation={[0.1, 0, side * -0.08]}>
                  <capsuleGeometry args={[0.022, 0.38, 10, 16]} />
                  <meshStandardMaterial color="#E2E8F0" roughness={0.3} metalness={0.2} />
                </mesh>
                {/* Pearl Drop Earring */}
                <mesh position={[side * 0.195, -0.06, 0.01]}>
                  <sphereGeometry args={[0.022, 16, 16]} />
                  <meshPhysicalMaterial color="#FFFFFF" roughness={0.1} clearcoat={1} />
                </mesh>
              </group>
            ))}
          </group>
        ) : gender === 'men' ? (
          /* Gojo-Inspired Spiky Snow-White Anime Hair */
          <group>
            <mesh position={[0, 0.075, -0.01]} scale={[0.96, 0.96, 1.0]}>
              <sphereGeometry args={[0.212, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
              <meshStandardMaterial color="#F1F5F9" roughness={0.42} />
            </mesh>
            {[
              [0, 0.28, 0.02, 0.2, 0, 0],
              [-0.12, 0.25, 0.05, 0.3, 0, 0.5],
              [0.12, 0.25, 0.05, 0.3, 0, -0.5],
              [-0.18, 0.18, -0.04, -0.1, 0, 0.85],
              [0.18, 0.18, -0.04, -0.1, 0, -0.85],
              [0, 0.24, -0.14, -0.55, 0, 0],
              [-0.09, 0.2, -0.15, -0.5, 0, 0.4],
              [0.09, 0.2, -0.15, -0.5, 0, -0.4],
              [-0.06, 0.14, 0.18, 0.85, 0, 0.25],
              [0.06, 0.14, 0.18, 0.85, 0, -0.25],
            ].map(([sx, sy, sz, rx, ry, rz], idx) => (
              <mesh key={idx} position={[sx, sy, sz]} rotation={[rx, ry, rz]}>
                <coneGeometry args={[0.075, 0.22, 12]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
              </mesh>
            ))}
          </group>
        ) : (
          <mesh position={[0, 0.075, -0.01]} scale={[0.98, 1.02, 1.02]}>
            <sphereGeometry args={[0.215, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
            <meshStandardMaterial color="#27201e" roughness={0.48} />
          </mesh>
        )}
      </group>

      {/* Natural Arms & Hands */}
      {showArms && (
        <group>
          {/* Left Arm + Hand */}
          <group position={[-armX, 0.14, 0.02]} rotation={[0, 0, -0.14]}>
            <mesh>
              <capsuleGeometry args={[armRadius, 0.62, 12, 24]} />
              <meshPhysicalMaterial color={skinHex} roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.4, 0.02]} scale={[0.85, 1.1, 0.65]}>
              <sphereGeometry args={[armRadius * 0.95, 16, 16]} />
              <meshPhysicalMaterial color={skinHex} roughness={0.6} />
            </mesh>
          </group>
          {/* Right Arm + Hand */}
          <group position={[armX, 0.14, 0.02]} rotation={[0, 0, 0.14]}>
            <mesh>
              <capsuleGeometry args={[armRadius, 0.62, 12, 24]} />
              <meshPhysicalMaterial color={skinHex} roughness={0.6} />
            </mesh>
            <mesh position={[0, -0.4, 0.02]} scale={[0.85, 1.1, 0.65]}>
              <sphereGeometry args={[armRadius * 0.95, 16, 16]} />
              <meshPhysicalMaterial color={skinHex} roughness={0.6} />
            </mesh>
          </group>
        </group>
      )}

      {/* Lower Legs & Boutique Footwear */}
      {showLegs && (
        <group>
          <mesh position={[-0.14, -1.28, 0]}>
            <capsuleGeometry args={[0.095, 1.15, 12, 24]} />
            <meshPhysicalMaterial color={skinHex} roughness={0.6} />
          </mesh>
          <mesh position={[0.14, -1.28, 0]}>
            <capsuleGeometry args={[0.095, 1.15, 12, 24]} />
            <meshPhysicalMaterial color={skinHex} roughness={0.6} />
          </mesh>
          {/* Shoes */}
          <mesh position={[-0.14, -2.06, 0.06]} scale={[0.9, 0.6, 1.6]}>
            <sphereGeometry args={[0.11, 20, 20]} />
            <meshStandardMaterial color="#111116" roughness={0.25} metalness={0.3} />
          </mesh>
          <mesh position={[0.14, -2.06, 0.06]} scale={[0.9, 0.6, 1.6]}>
            <sphereGeometry args={[0.11, 20, 20]} />
            <meshStandardMaterial color="#111116" roughness={0.25} metalness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// WOMEN: Couture Evening Gown / Wrap Dress
function WomenDressModel({
  variant,
  colorway,
  fabric,
  skinTone,
  userPhotoUrl,
  breeze,
  showHotspots,
  onSelectHotspot,
}: {
  variant: 'evening-gown' | 'wrap-dress';
  colorway: ColorwayOption;
  fabric: FabricType;
  skinTone: SkinToneId;
  userPhotoUrl: string | null;
  breeze: number;
  showHotspots: boolean;
  onSelectHotspot: (title: string, detail: string) => void;
}) {
  const skirtRef = useRef<THREE.Mesh>(null);
  const spec = FABRIC_SPECS[fabric];
  const { bumpMap, roughnessMap } = useFabricTextures(fabric);
  const floralMap = useFloralPrintTexture(colorway.id === 'floral');
  const isGown = variant === 'evening-gown';

  const { skirtGeo, basePositions } = useMemo(() => {
    const height = isGown ? 1.85 : 1.05;
    const bottomRadius = isGown ? 1.08 : 0.64;
    const geo = new THREE.CylinderGeometry(0.27, bottomRadius, height, 96, 48, true);
    const pos = geo.attributes.position;
    const base = new Float32Array(pos.array.length);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const angle = Math.atan2(z, x);
      const normY = (height / 2 - y) / height;
      const pleat = Math.sin(angle * 14) * (isGown ? 0.07 : 0.045) * Math.pow(normY, 1.15);
      // Slight elliptical waist-to-hip proportion
      const xScale = (1 + pleat) * 1.05;
      const zScale = (1 + pleat) * (0.76 + normY * 0.24);
      pos.setXYZ(i, x * xScale, y, z * zScale);
    }
    geo.computeVertexNormals();
    base.set(pos.array);
    return { skirtGeo: geo, basePositions: base };
  }, [isGown]);

  useFrame((state) => {
    if (!skirtRef.current) return;
    const pos = skirtRef.current.geometry.attributes.position;
    const t = state.clock.elapsedTime;
    const height = isGown ? 1.85 : 1.05;
    const amp = 0.012 + breeze * 0.085;

    for (let i = 0; i < pos.count; i++) {
      const bx = basePositions[i * 3];
      const by = basePositions[i * 3 + 1];
      const bz = basePositions[i * 3 + 2];
      const normY = Math.max(0, (height / 2 - by) / height);
      const wave = Math.sin(t * 2.5 + bx * 3.0 + by * 2.2) * amp * Math.pow(normY, 1.4);
      const swayZ = Math.cos(t * 2.0 + bz * 2.4) * amp * 0.75 * Math.pow(normY, 1.4);
      pos.setXYZ(i, bx + wave, by, bz + swayZ);
    }
    pos.needsUpdate = true;
    skirtRef.current.geometry.computeVertexNormals();
  });

  const matProps = {
    color: floralMap ? '#ffffff' : colorway.hex,
    map: floralMap ?? undefined,
    roughness: spec.roughness,
    metalness: spec.metalness,
    sheen: spec.sheen,
    sheenRoughness: spec.sheenRoughness,
    sheenColor: colorway.sheenHex,
    clearcoat: spec.clearcoat,
    bumpMap: bumpMap ?? undefined,
    bumpScale: fabric === 'linen' ? 0.028 : fabric === 'velvet' ? 0.018 : 0.01,
    roughnessMap: roughnessMap ?? undefined,
    side: THREE.DoubleSide,
  };

  return (
    <group>
      <RealNpcCharacter
        gender="women"
        skinTone={skinTone}
        userPhotoUrl={userPhotoUrl}
        showArms={true}
        showLegs={true}
      />

      {/* Fitted Sculpted Bodice */}
      <mesh position={[0, 0.88, 0]} scale={[1.08, 1, 0.75]}>
        <cylinderGeometry args={[0.35, 0.25, 0.56, 48]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* Center Bust Satin Ribbon Bow (Matches Reference Dress) */}
      <group position={[0, 1.04, 0.26]}>
        <mesh>
          <sphereGeometry args={[0.026, 16, 16]} />
          <meshPhysicalMaterial color={colorway.hardwareHex} roughness={0.22} sheen={1} />
        </mesh>
        <mesh position={[-0.035, 0.01, 0]} rotation={[0, 0, 0.4]}>
          <boxGeometry args={[0.06, 0.025, 0.018]} />
          <meshPhysicalMaterial color={colorway.hardwareHex} roughness={0.22} sheen={1} />
        </mesh>
        <mesh position={[0.035, 0.01, 0]} rotation={[0, 0, -0.4]}>
          <boxGeometry args={[0.06, 0.025, 0.018]} />
          <meshPhysicalMaterial color={colorway.hardwareHex} roughness={0.22} sheen={1} />
        </mesh>
        <mesh position={[-0.02, -0.075, 0]} rotation={[0, 0, -0.15]}>
          <boxGeometry args={[0.018, 0.14, 0.012]} />
          <meshPhysicalMaterial color={colorway.hardwareHex} roughness={0.22} sheen={1} />
        </mesh>
        <mesh position={[0.02, -0.075, 0]} rotation={[0, 0, 0.15]}>
          <boxGeometry args={[0.018, 0.14, 0.012]} />
          <meshPhysicalMaterial color={colorway.hardwareHex} roughness={0.22} sheen={1} />
        </mesh>
      </group>

      {/* Waistline Satin / Metallic Belt */}
      <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.08, 0.77, 1]}>
        <torusGeometry args={[0.255, 0.022, 16, 64]} />
        <meshStandardMaterial color={colorway.hardwareHex} metalness={0.5} roughness={0.22} />
      </mesh>

      {/* Delicate Shoulder Straps with Crimson Bow Ties */}
      {isGown ? (
        <>
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[side * 0.22, 1.2, 0]} rotation={[0, 0, side * -0.18]}>
                <torusGeometry args={[0.11, 0.015, 12, 32, Math.PI]} />
                <meshPhysicalMaterial color={colorway.hardwareHex} roughness={0.25} sheen={1} />
              </mesh>
              <mesh position={[side * 0.23, 1.3, 0.02]}>
                <sphereGeometry args={[0.025, 12, 12]} />
                <meshPhysicalMaterial color={colorway.hardwareHex} roughness={0.22} sheen={1} />
              </mesh>
            </group>
          ))}
        </>
      ) : (
        /* Wrap Dress Diagonal Sash & Short Sleeves */
        <>
          <mesh position={[0, 0.92, 0.23]} rotation={[0.1, 0, -0.55]}>
            <boxGeometry args={[0.09, 0.62, 0.04]} />
            <meshPhysicalMaterial {...matProps} color={colorway.sheenHex} />
          </mesh>
          <mesh position={[-0.39, 1.05, 0]} rotation={[0, 0, -0.35]}>
            <cylinderGeometry args={[0.11, 0.12, 0.28, 24]} />
            <meshPhysicalMaterial {...matProps} />
          </mesh>
          <mesh position={[0.39, 1.05, 0]} rotation={[0, 0, 0.35]}>
            <cylinderGeometry args={[0.11, 0.12, 0.28, 24]} />
            <meshPhysicalMaterial {...matProps} />
          </mesh>
        </>
      )}

      {/* Flowing Live-Animated Skirt */}
      <mesh ref={skirtRef} geometry={skirtGeo} position={[0, isGown ? -0.32 : 0.08, 0]}>
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {showHotspots && (
        <>
          <Html position={[0.38, 0.92, 0.22]} center distanceFactor={6}>
            <button
              onClick={() =>
                onSelectHotspot('Corset Bust Darting', 'Anatomical French-seamed bodice tailored to women’s proportions.')
              }
              className="w-5 h-5 rounded-full bg-white text-black text-[10px] font-black shadow-xl border-2 border-black/40 hover:scale-125 transition-transform cursor-pointer flex items-center justify-center"
            >
              +
            </button>
          </Html>
          <Html position={[-0.55, isGown ? -0.6 : 0.0, 0.55]} center distanceFactor={6}>
            <button
              onClick={() =>
                onSelectHotspot('14-Pleat Bias Drape', 'Live airflow-responsive hem showcasing natural fabric weight.')
              }
              className="w-5 h-5 rounded-full bg-white text-black text-[10px] font-black shadow-xl border-2 border-black/40 hover:scale-125 transition-transform cursor-pointer flex items-center justify-center"
            >
              +
            </button>
          </Html>
        </>
      )}
    </group>
  );
}

// MEN: Bespoke Tuxedo Suit or Architectural Trench Coat
function MensTailoredModel({
  variant,
  colorway,
  fabric,
  skinTone,
  userPhotoUrl,
  showHotspots,
  onSelectHotspot,
}: {
  variant: 'mens-tuxedo' | 'mens-trench';
  colorway: ColorwayOption;
  fabric: FabricType;
  skinTone: SkinToneId;
  userPhotoUrl: string | null;
  showHotspots: boolean;
  onSelectHotspot: (title: string, detail: string) => void;
}) {
  const spec = FABRIC_SPECS[fabric];
  const { bumpMap, roughnessMap } = useFabricTextures(fabric);
  const isTux = variant === 'mens-tuxedo';

  const matProps = {
    color: colorway.hex,
    roughness: spec.roughness,
    metalness: spec.metalness,
    sheen: spec.sheen,
    sheenRoughness: spec.sheenRoughness,
    sheenColor: colorway.sheenHex,
    clearcoat: spec.clearcoat,
    bumpMap: bumpMap ?? undefined,
    bumpScale: fabric === 'linen' ? 0.028 : fabric === 'velvet' ? 0.018 : 0.01,
    roughnessMap: roughnessMap ?? undefined,
  };

  return (
    <group>
      <RealNpcCharacter
        gender="men"
        skinTone={skinTone}
        userPhotoUrl={userPhotoUrl}
        showArms={true}
        showLegs={true}
      />

      {/* High Standing Funnel Collar with Crimson/Accent Trim */}
      <group position={[0, 1.33, 0.02]}>
        <mesh>
          <cylinderGeometry args={[0.19, 0.21, 0.24, 32, 1, true]} />
          <meshPhysicalMaterial {...matProps} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.19, 0.012, 12, 48]} />
          <meshBasicMaterial color={colorway.sheenHex} />
        </mesh>
        {/* Gold Collar Clasp Button */}
        <mesh position={[0.09, 0.04, 0.17]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.018, 24]} />
          <meshStandardMaterial color={colorway.hardwareHex} metalness={0.95} roughness={0.12} />
        </mesh>
      </group>

      {/* Structured Male Jacket / Trench Body */}
      <mesh position={[0, isTux ? 0.68 : 0.42, 0]} scale={[1.1, 1, 0.76]}>
        <cylinderGeometry args={[0.42, isTux ? 0.36 : 0.48, isTux ? 1.15 : 1.75, 48]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* Broad Tailored Shoulders */}
      <mesh position={[0, 1.18, 0]} scale={[1.18, 0.36, 0.74]}>
        <sphereGeometry args={[0.42, 32, 32]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* Left & Right Sleeves + Crimson Accent Cuffs */}
      <mesh position={[-0.55, 0.72, 0.04]} rotation={[0, 0, -0.14]}>
        <cylinderGeometry args={[0.14, 0.115, 1.05, 24]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>
      <mesh position={[-0.62, 0.21, 0.04]} rotation={[Math.PI / 2, 0.14, 0]}>
        <torusGeometry args={[0.116, 0.014, 12, 32]} />
        <meshBasicMaterial color={colorway.sheenHex} />
      </mesh>
      <mesh position={[0.55, 0.72, 0.04]} rotation={[0, 0, 0.14]}>
        <cylinderGeometry args={[0.14, 0.115, 1.05, 24]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>
      <mesh position={[0.62, 0.21, 0.04]} rotation={[Math.PI / 2, -0.14, 0]}>
        <torusGeometry args={[0.116, 0.014, 12, 32]} />
        <meshBasicMaterial color={colorway.sheenHex} />
      </mesh>

      {/* Peak Satin Lapels */}
      <mesh position={[-0.14, 0.96, 0.32]} rotation={[0.12, -0.2, -0.22]}>
        <boxGeometry args={[0.14, 0.64, 0.045]} />
        <meshPhysicalMaterial {...matProps} color={colorway.sheenHex} roughness={0.18} />
      </mesh>
      <mesh position={[0.14, 0.96, 0.32]} rotation={[0.12, 0.2, 0.22]}>
        <boxGeometry args={[0.14, 0.64, 0.045]} />
        <meshPhysicalMaterial {...matProps} color={colorway.sheenHex} roughness={0.18} />
      </mesh>

      {/* Metallic Buttons */}
      {[0.68, 0.48, 0.28].map((y, idx) => (
        <mesh key={idx} position={[0.04, y, 0.33]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.026, 0.026, 0.02, 24]} />
          <meshStandardMaterial color={colorway.hardwareHex} metalness={0.95} roughness={0.12} />
        </mesh>
      ))}

      {/* Tailored Trouser Legs */}
      <mesh position={[-0.17, -0.68, 0]} scale={[1, 1, 0.85]}>
        <cylinderGeometry args={[0.16, 0.125, 1.55, 28]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>
      <mesh position={[0.17, -0.68, 0]} scale={[1, 1, 0.85]}>
        <cylinderGeometry args={[0.16, 0.125, 1.55, 28]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {showHotspots && (
        <>
          <Html position={[0.24, 1.02, 0.36]} center distanceFactor={6}>
            <button
              onClick={() =>
                onSelectHotspot('Satin Peak Lapel', 'Full-canvas Savile Row chest construction with hand-rolled lapel.')
              }
              className="w-5 h-5 rounded-full bg-white text-black text-[10px] font-black shadow-xl border-2 border-black/40 hover:scale-125 transition-transform cursor-pointer flex items-center justify-center"
            >
              +
            </button>
          </Html>
          <Html position={[-0.22, -0.55, 0.2]} center distanceFactor={6}>
            <button
              onClick={() =>
                onSelectHotspot('Tapered Wool Trouser', 'Pressed front crease with satin side-stripe trim.')
              }
              className="w-5 h-5 rounded-full bg-white text-black text-[10px] font-black shadow-xl border-2 border-black/40 hover:scale-125 transition-transform cursor-pointer flex items-center justify-center"
            >
              +
            </button>
          </Html>
        </>
      )}
    </group>
  );
}

// UNISEX: Architectural Heavyweight Hoodie + Joggers
function UnisexHoodieModel({
  colorway,
  fabric,
  skinTone,
  userPhotoUrl,
  showHotspots,
  onSelectHotspot,
}: {
  colorway: ColorwayOption;
  fabric: FabricType;
  skinTone: SkinToneId;
  userPhotoUrl: string | null;
  showHotspots: boolean;
  onSelectHotspot: (title: string, detail: string) => void;
}) {
  const spec = FABRIC_SPECS[fabric];
  const { bumpMap, roughnessMap } = useFabricTextures(fabric);
  const matProps = {
    color: colorway.hex,
    roughness: spec.roughness,
    metalness: spec.metalness,
    sheen: spec.sheen,
    sheenRoughness: spec.sheenRoughness,
    sheenColor: colorway.sheenHex,
    bumpMap: bumpMap ?? undefined,
    bumpScale: fabric === 'linen' ? 0.028 : fabric === 'velvet' ? 0.018 : 0.01,
    roughnessMap: roughnessMap ?? undefined,
  };

  return (
    <group>
      <RealNpcCharacter
        gender="unisex"
        skinTone={skinTone}
        userPhotoUrl={userPhotoUrl}
        showArms={true}
        showLegs={true}
      />

      {/* Oversized Boxy Hoodie Torso */}
      <mesh position={[0, 0.72, 0]} scale={[1.15, 1, 0.85]}>
        <cylinderGeometry args={[0.42, 0.41, 1.05, 48]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* Sculpted Hood Collar */}
      <mesh position={[0, 1.32, -0.05]} rotation={[0.35, 0, 0]}>
        <torusGeometry args={[0.24, 0.11, 18, 48]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* Kangaroo Front Pocket */}
      <mesh position={[0, 0.45, 0.35]}>
        <boxGeometry args={[0.48, 0.28, 0.08]} />
        <meshPhysicalMaterial {...matProps} color={colorway.sheenHex} />
      </mesh>

      {/* Drawstrings with Metallic Aglets */}
      <mesh position={[-0.08, 1.05, 0.37]}>
        <cylinderGeometry args={[0.012, 0.012, 0.36, 12]} />
        <meshStandardMaterial color={colorway.hardwareHex} metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0.08, 1.05, 0.37]}>
        <cylinderGeometry args={[0.012, 0.012, 0.36, 12]} />
        <meshStandardMaterial color={colorway.hardwareHex} metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Dropped-Shoulder Sleeves */}
      <mesh position={[-0.58, 0.76, 0.03]} rotation={[0, 0, -0.18]}>
        <cylinderGeometry args={[0.16, 0.13, 1.02, 24]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>
      <mesh position={[0.58, 0.76, 0.03]} rotation={[0, 0, 0.18]}>
        <cylinderGeometry args={[0.16, 0.13, 1.02, 24]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>

      {/* Relaxed Tapered Joggers */}
      <mesh position={[-0.18, -0.65, 0]}>
        <cylinderGeometry args={[0.18, 0.13, 1.5, 28]} />
        <meshPhysicalMaterial {...matProps} color="#18181B" />
      </mesh>
      <mesh position={[0.18, -0.65, 0]}>
        <cylinderGeometry args={[0.18, 0.13, 1.5, 28]} />
        <meshPhysicalMaterial {...matProps} color="#18181B" />
      </mesh>

      {showHotspots && (
        <Html position={[0, 0.48, 0.44]} center distanceFactor={6}>
          <button
            onClick={() =>
              onSelectHotspot('520gsm French Terry', 'Drop-shoulder unisex cut with brushed metal drawcord aglets.')
            }
            className="w-5 h-5 rounded-full bg-white text-black text-[10px] font-black shadow-xl border-2 border-black/40 hover:scale-125 transition-transform cursor-pointer flex items-center justify-center"
          >
            +
          </button>
        </Html>
      )}
    </group>
  );
}

// UNISEX ACCESSORY: Monolith Tote
function ToteModel({
  colorway,
  fabric,
  showHotspots,
  onSelectHotspot,
}: {
  colorway: ColorwayOption;
  fabric: FabricType;
  showHotspots: boolean;
  onSelectHotspot: (title: string, detail: string) => void;
}) {
  const spec = FABRIC_SPECS[fabric];
  const matProps = {
    color: colorway.hex,
    roughness: spec.roughness,
    metalness: spec.metalness,
    sheen: spec.sheen,
    sheenRoughness: spec.sheenRoughness,
    sheenColor: colorway.sheenHex,
    clearcoat: spec.clearcoat,
  };

  return (
    <group position={[0, -0.1, 0]}>
      <mesh position={[0, 0.15, 0]} scale={[1.35, 1.0, 0.62]}>
        <cylinderGeometry args={[0.68, 0.56, 1.15, 4]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>
      <mesh position={[0, 0.72, 0.2]}>
        <torusGeometry args={[0.36, 0.04, 16, 48, Math.PI]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>
      <mesh position={[0, 0.72, -0.2]}>
        <torusGeometry args={[0.36, 0.04, 16, 48, Math.PI]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>
      <mesh position={[0, 0.35, 0.42]}>
        <boxGeometry args={[0.24, 0.16, 0.06]} />
        <meshStandardMaterial color={colorway.hardwareHex} metalness={0.96} roughness={0.1} />
      </mesh>

      {showHotspots && (
        <Html position={[0, 0.35, 0.5]} center distanceFactor={6}>
          <button
            onClick={() =>
              onSelectHotspot('24K Hardware Clasp', 'CNC-milled solid brass magnetic lock with micro-engraving.')
            }
            className="w-5 h-5 rounded-full bg-white text-black text-[10px] font-black shadow-xl border-2 border-black/40 hover:scale-125 transition-transform cursor-pointer flex items-center justify-center"
          >
            +
          </button>
        </Html>
      )}
    </group>
  );
}

function AtelierStage({
  garment,
  colorway,
  fabric,
  size,
  skinTone,
  userPhotoUrl,
  breeze,
  autoRotate,
  showHotspots,
  onSelectHotspot,
}: {
  garment: GarmentType;
  colorway: ColorwayOption;
  fabric: FabricType;
  size: SizeOption;
  skinTone: SkinToneId;
  userPhotoUrl: string | null;
  breeze: number;
  autoRotate: boolean;
  showHotspots: boolean;
  onSelectHotspot: (title: string, detail: string) => void;
}) {
  const stageRef = useRef<THREE.Group>(null);
  const targetScale = SIZE_SCALES[size];

  useFrame((_, delta) => {
    if (!stageRef.current) return;
    if (autoRotate) {
      stageRef.current.rotation.y += Math.min(delta, 0.05) * 0.25;
    }
    stageRef.current.scale.x = THREE.MathUtils.lerp(stageRef.current.scale.x, targetScale[0], 0.1);
    stageRef.current.scale.y = THREE.MathUtils.lerp(stageRef.current.scale.y, targetScale[1], 0.1);
    stageRef.current.scale.z = THREE.MathUtils.lerp(stageRef.current.scale.z, targetScale[2], 0.1);
  });

  return (
    <group>
      <Float speed={1.0} rotationIntensity={0.05} floatIntensity={0.16}>
        <group ref={stageRef}>
          {(garment === 'evening-gown' || garment === 'wrap-dress') && (
            <WomenDressModel
              variant={garment}
              colorway={colorway}
              fabric={fabric}
              skinTone={skinTone}
              userPhotoUrl={userPhotoUrl}
              breeze={breeze}
              showHotspots={showHotspots}
              onSelectHotspot={onSelectHotspot}
            />
          )}
          {(garment === 'mens-tuxedo' || garment === 'mens-trench') && (
            <MensTailoredModel
              variant={garment}
              colorway={colorway}
              fabric={fabric}
              skinTone={skinTone}
              userPhotoUrl={userPhotoUrl}
              showHotspots={showHotspots}
              onSelectHotspot={onSelectHotspot}
            />
          )}
          {garment === 'unisex-hoodie' && (
            <UnisexHoodieModel
              colorway={colorway}
              fabric={fabric}
              skinTone={skinTone}
              userPhotoUrl={userPhotoUrl}
              showHotspots={showHotspots}
              onSelectHotspot={onSelectHotspot}
            />
          )}
          {garment === 'atelier-tote' && (
            <ToteModel
              colorway={colorway}
              fabric={fabric}
              showHotspots={showHotspots}
              onSelectHotspot={onSelectHotspot}
            />
          )}
        </group>
      </Float>

      {/* Boutique Runway Plinth */}
      <mesh position={[0, -1.62, 0]}>
        <cylinderGeometry args={[1.65, 1.75, 0.12, 64]} />
        <meshStandardMaterial color="#0d0d12" metalness={0.8} roughness={0.22} />
      </mesh>
      <mesh position={[0, -1.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.64, 0.012, 16, 96]} />
        <meshBasicMaterial color={colorway.hardwareHex} transparent opacity={0.75} />
      </mesh>

      <ContactShadows position={[0, -1.55, 0]} opacity={0.65} scale={6} blur={2} far={3} />
    </group>
  );
}

export function EcommerceAtelierScene({
  garment,
  colorway,
  fabric,
  size,
  skinTone,
  userPhotoUrl,
  breeze,
  lighting,
  autoRotate,
  showHotspots,
  onSelectHotspot,
}: {
  garment: GarmentType;
  colorway: ColorwayOption;
  fabric: FabricType;
  size: SizeOption;
  skinTone: SkinToneId;
  userPhotoUrl: string | null;
  breeze: number;
  lighting: LightingMode;
  autoRotate: boolean;
  showHotspots: boolean;
  onSelectHotspot: (title: string, detail: string) => void;
}) {
  const lightTint =
    lighting === 'daylight' ? '#F8FAFC' : lighting === 'runway' ? '#C084FC' : '#FDE68A';

  return (
    <div className="w-full h-full relative">
      <Canvas
        camera={{ position: [0, 0.35, 5.4], fov: 42 }}
        dpr={[1.5, 2.5]}
        shadows
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          precision: 'highp',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.18,
        }}
      >
        <ambientLight intensity={lighting === 'daylight' ? 0.95 : 0.55} />
        <directionalLight position={[5, 8, 6]} intensity={lighting === 'daylight' ? 2.4 : 2.0} color={lightTint} />
        <directionalLight position={[-6, 4, -4]} intensity={1.4} color="#ffffff" />
        <spotLight position={[-5, 6, 4]} angle={0.45} penumbra={0.8} intensity={2.8} color={colorway.sheenHex} />
        <pointLight position={[0, -0.5, 3]} intensity={1.5} color={colorway.hardwareHex} />

        <AtelierStage
          garment={garment}
          colorway={colorway}
          fabric={fabric}
          size={size}
          skinTone={skinTone}
          userPhotoUrl={userPhotoUrl}
          breeze={breeze}
          autoRotate={autoRotate}
          showHotspots={showHotspots}
          onSelectHotspot={onSelectHotspot}
        />

        <OrbitControls
          enableZoom={true}
          minDistance={2.6}
          maxDistance={8.2}
          enablePan={false}
          maxPolarAngle={Math.PI / 1.85}
          minPolarAngle={Math.PI / 4}
        />

        <Environment resolution={512}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer form="circle" intensity={3.2} rotation-x={Math.PI / 2} position={[0, 5, -8]} scale={3} color={lightTint} />
            <Lightformer form="rect" intensity={2.4} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[10, 2, 1]} color={colorway.sheenHex} />
            <Lightformer form="rect" intensity={2.2} rotation-y={-Math.PI / 2} position={[5, -1, 2]} scale={[10, 2, 1]} color="#ffffff" />
          </group>
        </Environment>
      </Canvas>
    </div>
  );
}
