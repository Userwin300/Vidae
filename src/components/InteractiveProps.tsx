import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';

// Export state structures so main canvas can manage them
export interface SlimeState {
  id: string;
  x: number;
  z: number;
  vx: number;
  vz: number;
  health: number;
  maxHealth: number;
  scaleY: number;
  phase: number;
  hitTimer: number;
  knockbackX: number;
  knockbackZ: number;
}

export interface CrateState {
  id: string;
  x: number;
  z: number;
  health: number;
  maxHealth: number;
  type: 'wooden_crate' | 'glowing_crystal';
  hitTimer: number;
}

export interface CollectibleState {
  id: string;
  x: number;
  z: number;
  type: 'health' | 'energy' | 'gem';
  collected: boolean;
  bounceOffset: number;
}

export interface ParticleState {
  id: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface DamageNumberState {
  id: string;
  x: number;
  y: number;
  z: number;
  text: string;
  color: string;
  life: number;
}

// 1. Wandering Slimes Component
interface WanderingSlimesProps {
  slimes: SlimeState[];
}

export const WanderingSlimes: React.FC<WanderingSlimesProps> = ({ slimes }) => {
  return (
    <group name="interactive-slimes">
      {slimes.map((slime) => {
        // Red hit flash logic
        const flashColor = slime.hitTimer > 0 ? '#ff4d4d' : '#22c55e';
        const healthPercent = Math.max(0, slime.health / slime.maxHealth);

        return (
          <group key={slime.id} position={[slime.x, 0.45, slime.z]}>
            {/* Cute semi-transparent squishy slime body */}
            <mesh castShadow receiveShadow scale={[0.8, slime.scaleY, 0.8]}>
              <sphereGeometry args={[0.55, 16, 16]} />
              <meshStandardMaterial
                color={flashColor}
                roughness={0.1}
                metalness={0.1}
                transparent={true}
                opacity={0.85}
                emissive={slime.hitTimer > 0 ? '#cc0000' : '#14532d'}
                emissiveIntensity={slime.hitTimer > 0 ? 1.5 : 0.2}
              />
            </mesh>

            {/* Glowing Slime Eyes */}
            <mesh position={[0.2, 0.1, 0.4]} scale={[0.08, 0.08, 0.08]}>
              <sphereGeometry />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.2, 0.1, 0.4]} scale={[0.08, 0.08, 0.08]}>
              <sphereGeometry />
              <meshBasicMaterial color="#ffffff" />
            </mesh>

            {/* Small Cute Slime Health bar billboard */}
            <Billboard position={[0, 0.9, 0]}>
              <group scale={[0.8, 1, 1]}>
                {/* Background */}
                <mesh>
                  <planeGeometry args={[1, 0.1]} />
                  <meshBasicMaterial color="#1a1a1a" transparent={true} opacity={0.6} />
                </mesh>
                {/* Health value */}
                <mesh position={[-(1 - healthPercent) * 0.5, 0, 0.01]}>
                  <planeGeometry args={[healthPercent, 0.1]} />
                  <meshBasicMaterial color="#ef4444" />
                </mesh>
              </group>
            </Billboard>
          </group>
        );
      })}
    </group>
  );
};

// 2. Destructible Props Component
interface DestructiblePropsProps {
  crates: CrateState[];
}

export const DestructibleProps: React.FC<DestructiblePropsProps> = ({ crates }) => {
  return (
    <group name="destructible-props">
      {crates.map((crate) => {
        const isCrate = crate.type === 'wooden_crate';
        const flashColor = crate.hitTimer > 0 ? '#ff8888' : (isCrate ? '#854d0e' : '#a855f7');
        const emIntensity = crate.hitTimer > 0 ? 2 : (isCrate ? 0.1 : 1.2);

        return (
          <group key={crate.id} position={[crate.x, isCrate ? 0.5 : 0.7, crate.z]}>
            {isCrate ? (
              // Wooden Crate Geometry
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.9, 0.9, 0.9]} />
                <meshStandardMaterial
                  color={flashColor}
                  roughness={0.7}
                  metalness={0.1}
                  emissive={crate.hitTimer > 0 ? '#aa2222' : '#3f2203'}
                  emissiveIntensity={emIntensity}
                />
              </mesh>
            ) : (
              // Glowing Crystal Geometry
              <group>
                <mesh castShadow receiveShadow>
                  <octahedronGeometry args={[0.5, 1]} />
                  <meshStandardMaterial
                    color={flashColor}
                    roughness={0.1}
                    metalness={0.9}
                    transparent={true}
                    opacity={0.9}
                    emissive={crate.hitTimer > 0 ? '#ffffff' : '#4a0e4e'}
                    emissiveIntensity={emIntensity}
                  />
                </mesh>
                <pointLight color="#c084fc" intensity={0.6} distance={4} />
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};

// 3. Collectible Orbs Component
interface CollectibleOrbsProps {
  collectibles: CollectibleState[];
}

export const CollectibleOrbs: React.FC<CollectibleOrbsProps> = ({ collectibles }) => {
  return (
    <group name="collectible-orbs">
      {collectibles.filter(c => !c.collected).map((item) => {
        // Color mapping
        let color = '#22c55e'; // Health: Green
        let emissive = '#15803d';
        if (item.type === 'energy') {
          color = '#3b82f6'; // Energy: Blue
          emissive = '#1d4ed8';
        } else if (item.type === 'gem') {
          color = '#eab308'; // Gem: Yellow
          emissive = '#a16207';
        }

        const yPos = 0.45 + Math.sin(item.bounceOffset) * 0.12;

        return (
          <group key={item.id} position={[item.x, yPos, item.z]}>
            <mesh castShadow scale={[0.35, 0.45, 0.35]}>
              <octahedronGeometry />
              <meshStandardMaterial
                color={color}
                roughness={0.1}
                metalness={0.8}
                emissive={emissive}
                emissiveIntensity={1.5}
              />
            </mesh>
            {/* Small ground shadow indicator */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -yPos + 0.02, 0]}>
              <ringGeometry args={[0.01, 0.25, 8]} />
              <meshBasicMaterial color="#000000" transparent={true} opacity={0.3} />
            </mesh>
            {/* Subtle light aura */}
            <pointLight color={color} intensity={0.3} distance={2.5} />
          </group>
        );
      })}
    </group>
  );
};

// 4. Custom Particle Engine Component
interface GameParticlesProps {
  particles: ParticleState[];
}

export const GameParticles: React.FC<GameParticlesProps> = ({ particles }) => {
  return (
    <group name="game-particles">
      {particles.map((p) => {
        return (
          <mesh key={p.id} position={[p.x, p.y, p.z]} scale={[p.size, p.size, p.size]}>
            <boxGeometry />
            <meshBasicMaterial
              color={p.color}
              transparent={true}
              opacity={1 - p.life}
            />
          </mesh>
        );
      })}
    </group>
  );
};

// 5. Floating Damage Billboard Texts Component
interface DamageTextsProps {
  damageNumbers: DamageNumberState[];
}

export const DamageTexts: React.FC<DamageTextsProps> = ({ damageNumbers }) => {
  return (
    <group name="damage-indicators">
      {damageNumbers.map((num) => {
        // Linear fade out
        const opacity = Math.max(0, 1 - num.life);
        
        return (
          <Billboard key={num.id} position={[num.x, num.y, num.z]}>
            {/* Simple text background box to highlight the number */}
            <group scale={[0.6, 0.6, 0.6]}>
              <mesh>
                <planeGeometry args={[1.1, 0.45]} />
                <meshBasicMaterial color="#000000" transparent={true} opacity={opacity * 0.75} />
              </mesh>
              {/* Highlight Border */}
              <mesh position={[0, 0, -0.01]}>
                <planeGeometry args={[1.15, 0.5]} />
                <meshBasicMaterial color={num.color} transparent={true} opacity={opacity * 0.3} />
              </mesh>
              {/* Note: In basic react three fiber without troika-three-text, we can render simple glowing geometric indicators,
                  or small canvas-drawn text billboards.
                  To ensure 100% compile compatibility without needing external text modules, we draw the damage numbers 
                  by writing into a dynamic canvas texture! This is incredibly robust and compatible. */}
              <DamageTextCanvas text={num.text} color={num.color} opacity={opacity} />
            </group>
          </Billboard>
        );
      })}
    </group>
  );
};

// Sub-component to draw damage text on canvas texture dynamically
interface DamageTextCanvasProps {
  text: string;
  color: string;
  opacity: number;
}

const DamageTextCanvas: React.FC<DamageTextCanvasProps> = ({ text, color, opacity }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);

  React.useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 128, 64);
      ctx.fillStyle = color;
      ctx.font = 'bold 36px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // Shadow
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
      ctx.fillText(text, 64, 32);
    }
    canvasRef.current = canvas;
    if (textureRef.current) {
      textureRef.current.needsUpdate = true;
    }
  }, [text, color]);

  return canvasRef.current ? (
    <mesh position={[0, 0, 0.01]}>
      <planeGeometry args={[1, 0.5]} />
      <meshBasicMaterial transparent={true} opacity={opacity} side={THREE.DoubleSide}>
        <canvasTexture ref={textureRef} attach="map" image={canvasRef.current} />
      </meshBasicMaterial>
    </mesh>
  ) : null;
};

// 6. Arena Boundaries and Beacon Pillars Component
export const ArenaWalls: React.FC = () => {
  const boundarySize = 25; // Since plane is 50x50, range is [-25, 25]

  // Pillars around the boundary
  const pillars: [number, number][] = [];
  for (let i = -boundarySize; i <= boundarySize; i += 5) {
    if (i === -boundarySize || i === boundarySize) {
      // Along north & south edges
      for (let j = -boundarySize; j <= boundarySize; j += 5) {
        pillars.push([i, j]);
      }
    } else {
      // Just the sides
      pillars.push([i, -boundarySize]);
      pillars.push([i, boundarySize]);
    }
  }

  return (
    <group name="arena-structures">
      {/* Corner giant glowing obelisks */}
      {[-boundarySize, boundarySize].map((x) =>
        [-boundarySize, boundarySize].map((z) => (
          <group key={`corner-${x}-${z}`} position={[x, 2, z]}>
            <mesh castShadow>
              <coneGeometry args={[0.8, 4, 4]} />
              <meshStandardMaterial
                color="#000000"
                roughness={0.2}
                metalness={0.8}
              />
            </mesh>
            {/* Floating glowing crown crystal */}
            <mesh position={[0, 2.5, 0]}>
              <octahedronGeometry args={[0.35, 1]} />
              <meshStandardMaterial
                color="#f43f5e"
                emissive="#f43f5e"
                emissiveIntensity={2}
                roughness={0.1}
              />
            </mesh>
            <pointLight position={[0, 2.5, 0]} color="#f43f5e" intensity={1.5} distance={10} />
          </group>
        ))
      )}

      {/* Grid of smaller boundary warning beacons */}
      {pillars.map(([px, pz], idx) => {
        // Skip corner pillars which are handled by obelisks
        if (Math.abs(px) === boundarySize && Math.abs(pz) === boundarySize) return null;

        return (
          <group key={`beacon-${idx}`} position={[px, 0.6, pz]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.15, 0.25, 1.2, 5]} />
              <meshStandardMaterial color="#2d2d30" roughness={0.4} />
            </mesh>
            {/* Small blinking red alarm light on top */}
            <mesh position={[0, 0.65, 0]}>
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
          </group>
        );
      })}

      {/* Cyber Laser fencing lines connecting beacons */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[50, 50]} />
        {/* Draw a grid outline of the boundary */}
        <meshBasicMaterial
          color="#f43f5e"
          transparent={true}
          opacity={0.06}
          wireframe={true}
        />
      </mesh>
    </group>
  );
};
