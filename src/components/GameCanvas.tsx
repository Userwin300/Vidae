import React, { useState, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useTexture, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { PlayerBillboard } from './PlayerBillboard';
import { audioSynth } from '../utils/audio';
import { 
  Flame, 
  Heart, 
  Zap, 
  Sparkles, 
  RotateCcw, 
  ArrowLeft,
  Volume2,
  VolumeX,
  Footprints,
  Shield,
  Coins,
  ArrowUp,
  ArrowDown,
  ShieldAlert,
  Sword
} from 'lucide-react';

interface GameCanvasProps {
  onGameOver: (finalScore: number) => void;
  onExit: () => void;
  highScore: number;
}

// Custom data types for our endless runner state
interface Platform {
  id: string;
  x: number;
  y: number;
  width: number;
}

interface Collectible {
  id: string;
  x: number;
  y: number;
  z: number;
  type: 'gold_coin' | 'silver_coin' | 'bean' | 'health_potion';
  color?: string; // Colorful bean color
  collected: boolean;
  scoreValue: number;
  rotationSpeed: number;
}

interface Obstacle {
  id: string;
  x: number;
  y: number;
  z: number;
  type: 'spike' | 'cyber_laser' | 'wooden_crate' | 'slime';
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  hitTimer: number;
}

interface Particle {
  id: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  color: string;
  size: number;
  life: number; // 1 -> 0
}

interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number; // 1 -> 0
}

// 1. Parallax Cyber Background Component
const ParallaxBackground: React.FC<{ speed: number }> = ({ speed }) => {
  const starsRef = useRef<THREE.Group>(null);
  const gridRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (starsRef.current) {
      // Very slow parallax scroll for stars
      starsRef.current.position.x = (starsRef.current.position.x - speed * 0.1 * delta) % 10;
    }
    if (gridRef.current) {
      // Medium parallax scroll for background grid structure
      gridRef.current.position.x = (gridRef.current.position.x - speed * 0.35 * delta) % 8;
    }
  });

  return (
    <group>
      {/* Deep Space Background Glow */}
      <mesh position={[0, 0, -8]}>
        <planeGeometry args={[30, 18]} />
        <meshBasicMaterial color="#04020a" />
      </mesh>

      {/* Far Stars Layer */}
      <group ref={starsRef}>
        {Array.from({ length: 45 }).map((_, i) => {
          const x = (i * 1.5) % 30 - 15;
          const y = (Math.sin(i * 3.4) * 6) + 2;
          const isGlow = i % 5 === 0;
          return (
            <mesh key={`star-${i}`} position={[x, y, -5]}>
              <planeGeometry args={[isGlow ? 0.15 : 0.08, isGlow ? 0.15 : 0.08]} />
              <meshBasicMaterial 
                color={isGlow ? "#818cf8" : "#ffffff"} 
                transparent 
                opacity={isGlow ? 0.8 : 0.4} 
              />
            </mesh>
          );
        })}
      </group>

      {/* Distant Cyber Hills Wireframe */}
      <group ref={gridRef}>
        {Array.from({ length: 15 }).map((_, i) => {
          const x = (i * 4) % 40 - 20;
          const height = Math.abs(Math.sin(i * 0.8)) * 3 + 0.5;
          return (
            <group key={`hill-${i}`} position={[x, -0.5, -4]}>
              <mesh position={[0, height / 2, 0]}>
                <planeGeometry args={[1.5, height]} />
                <meshBasicMaterial color="#312e81" transparent opacity={0.15} wireframe />
              </mesh>
              <mesh position={[0, height, 0]}>
                <sphereGeometry args={[0.08, 4, 4]} />
                <meshBasicMaterial color="#ec4899" />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Ambient Cosmic Lights */}
      <pointLight position={[-6, 4, -2]} color="#6366f1" intensity={0.8} distance={15} />
      <pointLight position={[6, 3, -2]} color="#ec4899" intensity={0.6} distance={15} />
    </group>
  );
};

// 2. 3D Ground & Floating Platform Renderer
const RenderPlatforms: React.FC<{ platforms: Platform[] }> = ({ platforms }) => {
  return (
    <group>
      {platforms.map((p) => (
        <group key={p.id} position={[p.x, p.y, 0]}>
          {/* Main platform slab */}
          <mesh receiveShadow castShadow>
            <boxGeometry args={[p.width, 0.4, 1.8]} />
            <meshStandardMaterial 
              color="#1e1b4b" 
              roughness={0.5} 
              metalness={0.8}
            />
          </mesh>
          {/* Top neon grid edge */}
          <mesh position={[0, 0.201, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[p.width, 1.75]} />
            <meshBasicMaterial color="#3b82f6" transparent opacity={0.15} wireframe />
          </mesh>
          {/* Glowing front trim */}
          <mesh position={[0, -0.05, 0.901]}>
            <planeGeometry args={[p.width, 0.25]} />
            <meshBasicMaterial color="#6366f1" transparent opacity={0.5} />
          </mesh>
          {/* Neon side highlights */}
          <mesh position={[-p.width / 2, 0, 0]}>
            <boxGeometry args={[0.04, 0.42, 1.82]} />
            <meshBasicMaterial color="#ec4899" />
          </mesh>
          <mesh position={[p.width / 2, 0, 0]}>
            <boxGeometry args={[0.04, 0.42, 1.82]} />
            <meshBasicMaterial color="#ec4899" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// 3. Render Collectible Items (Coins & Colorful Beans)
const RenderCollectibles: React.FC<{ collectibles: Collectible[] }> = ({ collectibles }) => {
  return (
    <group>
      {collectibles.filter((c) => !c.collected).map((c) => {
        const isCoin = c.type === 'gold_coin' || c.type === 'silver_coin';
        const isBean = c.type === 'bean';
        const isPotion = c.type === 'health_potion';

        return (
          <group key={c.id} position={[c.x, c.y, c.z]}>
            {isCoin && (
              <mesh castShadow>
                <torusGeometry args={[0.18, 0.06, 8, 16]} />
                <meshStandardMaterial 
                  color={c.type === 'gold_coin' ? '#fbbf24' : '#94a3b8'} 
                  metalness={0.9} 
                  roughness={0.1}
                  emissive={c.type === 'gold_coin' ? '#b45309' : '#475569'}
                  emissiveIntensity={0.5}
                />
              </mesh>
            )}

            {isBean && (
              <mesh castShadow>
                {/* Custom bean shape */}
                <capsuleGeometry args={[0.16, 0.16, 4, 8]} />
                <meshStandardMaterial 
                  color={c.color || '#3b82f6'} 
                  roughness={0.2}
                  metalness={0.3}
                  emissive={c.color || '#3b82f6'}
                  emissiveIntensity={0.8}
                />
              </mesh>
            )}

            {isPotion && (
              <group>
                {/* Bottle body */}
                <mesh castShadow position={[0, -0.05, 0]}>
                  <cylinderGeometry args={[0.16, 0.16, 0.4, 8]} />
                  <meshStandardMaterial 
                    color="#22c55e" 
                    transparent 
                    opacity={0.8} 
                    emissive="#15803d" 
                    emissiveIntensity={1} 
                  />
                </mesh>
                {/* Bottle cap */}
                <mesh castShadow position={[0, 0.2, 0]}>
                  <boxGeometry args={[0.12, 0.1, 0.12]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.3} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};

// 4. Render Obstacles
const RenderObstacles: React.FC<{ obstacles: Obstacle[] }> = ({ obstacles }) => {
  return (
    <group>
      {obstacles.map((obs) => {
        const flashColor = obs.hitTimer > 0 ? '#ff3b30' : undefined;

        return (
          <group key={obs.id} position={[obs.x, obs.y, obs.z]}>
            {/* 1. Ground Spike */}
            {obs.type === 'spike' && (
              <mesh castShadow>
                <coneGeometry args={[0.35, 0.8, 5]} />
                <meshStandardMaterial 
                  color={flashColor || '#475569'} 
                  roughness={0.7} 
                  metalness={0.6}
                  emissive={flashColor || '#991b1b'}
                  emissiveIntensity={obs.hitTimer > 0 ? 1.5 : 0.4}
                />
              </mesh>
            )}

            {/* 2. Cyber Translucent Laser Barrier */}
            {obs.type === 'cyber_laser' && (
              <mesh castShadow>
                <boxGeometry args={[0.2, 0.15, 2.5]} />
                <meshBasicMaterial 
                  color={flashColor || '#ef4444'} 
                  transparent 
                  opacity={0.85}
                />
              </mesh>
            )}

            {/* 3. Wooden Crate */}
            {obs.type === 'wooden_crate' && (
              <mesh castShadow>
                <boxGeometry args={[0.85, 0.85, 0.85]} />
                <meshStandardMaterial 
                  color={flashColor || '#854d0e'} 
                  roughness={0.9} 
                  metalness={0.1}
                  emissive={flashColor || '#78350f'}
                  emissiveIntensity={obs.hitTimer > 0 ? 1.2 : 0}
                />
              </mesh>
            )}

            {/* 4. Wandering Slime */}
            {obs.type === 'slime' && (
              <mesh castShadow>
                <sphereGeometry args={[0.42, 16, 16]} />
                <meshStandardMaterial 
                  color={flashColor || '#10b981'} 
                  roughness={0.1} 
                  metalness={0.1}
                  emissive={flashColor || '#047857'}
                  emissiveIntensity={obs.hitTimer > 0 ? 1.5 : 0.6}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

// 5. Particle System Renderer
const RenderParticles: React.FC<{ particles: Particle[] }> = ({ particles }) => {
  return (
    <group>
      {particles.map((p) => (
        <mesh key={p.id} position={[p.x, p.y, p.z]}>
          <boxGeometry args={[p.size, p.size, p.size]} />
          <meshBasicMaterial 
            color={p.color} 
            transparent 
            opacity={p.life} 
          />
        </mesh>
      ))}
    </group>
  );
};

export default function GameCanvas({ onGameOver, onExit, highScore }: GameCanvasProps) {
  // Sound Synth Mute Helper
  const [muted, setMuted] = useState<boolean>(false);

  // HUD and Core States managed inside refs for 60fps high performance (eliminates screen flashing)
  const scoreRef = useRef<number>(0);
  const coinsRef = useRef<number>(0);
  const beansCountRef = useRef<number>(0);
  const distanceRef = useRef<number>(0);
  const levelRef = useRef<number>(1);
  const healthRef = useRef<number>(100);
  const energyRef = useRef<number>(100);
  const isGameOverRef = useRef<boolean>(false);

  // Keyboard controls tracking
  const [keysPressed, setKeysPressed] = useState<Record<string, boolean>>({});

  // 3D rendering lists (under refs/states for fast physics update)
  const [platforms, setPlatforms] = useState<Platform[]>([
    { id: 'start-1', x: -6, y: 0, width: 14 },
    { id: 'start-2', x: 6, y: 0, width: 10 },
  ]);
  const [collectibles, setCollectibles] = useState<Collectible[]>([]);
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

  // Sound Synth Mute Helper
  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    audioSynth.setSoundEnabled(!nextMuted);
    audioSynth.setMusicEnabled(!nextMuted);
  };

  // Player state variables managed inside refs for frame rate physics
  const playerYRef = useRef<number>(1.05);
  const playerVyRef = useRef<number>(0);
  const actionRef = useRef<'idle' | 'walk' | 'attack' | 'dance'>('walk');
  const doubleJumpAvailableRef = useRef<boolean>(true);
  const isSlidingRef = useRef<boolean>(false);
  const slideTimeLeftRef = useRef<number>(0);
  const invincibilityTimeRef = useRef<number>(0);
  const punchCooldownRef = useRef<number>(0);
  const skillBlastScaleRef = useRef<number>(0);
  const skillBlastActiveRef = useRef<boolean>(false);

  // Parallax running speed
  const speedRef = useRef<number>(7.2);
  const lastSpawnXRef = useRef<number>(12);

  // Floating text tracker
  const addFloatingText = (x: number, y: number, text: string, color: string) => {
    const id = `ftext-${Math.random()}`;
    setFloatingTexts((prev) => [
      ...prev,
      { id, x, y, text, color, life: 1 },
    ]);
  };

  // Spawn visual explosion particles
  const spawnExplosion = (x: number, y: number, z: number, color: string, count = 12) => {
    const newParticles: Particle[] = Array.from({ length: count }).map(() => ({
      id: `p-${Math.random()}`,
      x,
      y,
      z,
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() * 5 + 2,
      vz: (Math.random() - 0.5) * 4,
      color,
      size: 0.08 + Math.random() * 0.1,
      life: 1,
    }));
    setParticles((prev) => [...prev, ...newParticles]);
  };

  // Input listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      setKeysPressed((prev) => ({ ...prev, [code]: true }));

      if (isGameOverRef.current) return;

      // JUMP trigger (W, ArrowUp, Space)
      if (code === 'KeyW' || code === 'ArrowUp' || code === 'Space') {
        e.preventDefault();
        triggerJump();
      }

      // SLIDE trigger (S, ArrowDown, ShiftLeft)
      if (code === 'KeyS' || code === 'ArrowDown' || code === 'ShiftLeft') {
        e.preventDefault();
        triggerSlide();
      }

      // PUNCH/ATTACK trigger (KeyP)
      if (code === 'KeyP') {
        triggerPunch();
      }

      // SPECIAL BLAST trigger (KeyO)
      if (code === 'KeyO') {
        triggerSpecialBlast();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      setKeysPressed((prev) => ({ ...prev, [code]: false }));

      // Release sliding on key up
      if (code === 'KeyS' || code === 'ArrowDown' || code === 'ShiftLeft') {
        isSlidingRef.current = false;
        actionRef.current = 'walk';
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    // Start ambient synth loop
    audioSynth.startMusic();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      audioSynth.stopMusic();
    };
  }, []);

  // Jump core actions
  const triggerJump = () => {
    // If on ground: normal jump
    const onGround = playerYRef.current <= getGroundYAtX(-3.5) + 0.05;
    if (onGround) {
      playerVyRef.current = 13.5;
      actionRef.current = 'attack'; // JUMP frame
      doubleJumpAvailableRef.current = true;
      audioSynth.playJump();
    } 
    // Double jump!
    else if (doubleJumpAvailableRef.current) {
      playerVyRef.current = 11.5;
      actionRef.current = 'attack'; // Double jump spin look
      doubleJumpAvailableRef.current = false;
      audioSynth.playJump();
      addFloatingText(-3.5, playerYRef.current + 1.2, 'DOUBLE JUMP!', '#fbbf24');
      spawnExplosion(-3.5, playerYRef.current, 0, '#6366f1', 6);
    }
  };

  // Slide core actions
  const triggerSlide = () => {
    if (playerYRef.current <= getGroundYAtX(-3.5) + 0.1) {
      isSlidingRef.current = true;
      actionRef.current = 'dance'; // SLIDE frames
      audioSynth.playSlide();
      slideTimeLeftRef.current = 0.65; // Max slide duration per click
    }
  };

  // Punch combat actions (P key)
  const triggerPunch = () => {
    if (punchCooldownRef.current > 0) return;
    punchCooldownRef.current = 0.35; // 350ms cooldown
    actionRef.current = 'attack'; // PUNCH sprite frame row 3
    audioSynth.playLaser();

    // Check hit rectangle immediately in front of the player
    const attackX = -2.2; // Player is at -3.5, punch hits slightly ahead
    const attackYRangeMin = playerYRef.current - 0.4;
    const attackYRangeMax = playerYRef.current + 0.8;

    // Trigger visual punch slash particle at impact point
    spawnExplosion(-2.2, playerYRef.current + 0.2, 0, '#38bdf8', 5);

    setObstacles((prev) => {
      const updated = prev.map((obs) => {
        if (obs.type === 'wooden_crate' || obs.type === 'slime') {
          // Distance check
          const distX = Math.abs(obs.x - attackX);
          if (distX < 1.8 && obs.y >= attackYRangeMin && obs.y <= attackYRangeMax) {
            const nextHealth = obs.health - 15;
            audioSynth.playHit();

            if (nextHealth <= 0) {
              // Crate/slime destroyed!
              spawnExplosion(obs.x, obs.y, obs.z, obs.type === 'wooden_crate' ? '#a16207' : '#10b981', 12);
              addFloatingText(obs.x, obs.y + 0.8, 'SMASH!', '#fbbf24');
              scoreRef.current += 250;

              // 50% chance to drop bonus coin or bean inside wood crate
              if (obs.type === 'wooden_crate' && Math.random() > 0.4) {
                const isGold = Math.random() > 0.5;
                setCollectibles((c) => [
                  ...c,
                  {
                    id: `drop-${Math.random()}`,
                    x: obs.x,
                    y: obs.y + 0.2,
                    z: 0,
                    type: isGold ? 'gold_coin' : 'bean',
                    color: isGold ? undefined : '#a855f7',
                    collected: false,
                    scoreValue: isGold ? 200 : 150,
                    rotationSpeed: 3,
                  }
                ]);
              }
              // Remove the obstacle
              return { ...obs, health: 0 };
            } else {
              // Recoil slash
              addFloatingText(obs.x, obs.y + 0.8, '-15 HP', '#ef4444');
              return { ...obs, health: nextHealth, hitTimer: 0.15 };
            }
          }
        }
        return obs;
      });
      // Filter out destroyed obstacles immediately
      return updated.filter((obs) => obs.health > 0);
    });
  };

  // Special skill blast (O key)
  const triggerSpecialBlast = () => {
    if (energyRef.current < 30) {
      addFloatingText(-3.5, playerYRef.current + 1.2, 'LOW ENERGY!', '#ef4444');
      audioSynth.playHit();
      return;
    }

    energyRef.current = Math.max(0, energyRef.current - 30);
    skillBlastActiveRef.current = true;
    skillBlastScaleRef.current = 0.5;
    audioSynth.playExplosion();
    addFloatingText(-3.5, playerYRef.current + 1.5, 'KINETIC BLAST!', '#f59e0b');

    // Vaporize all obstacles in a 4.0 unit circle
    setObstacles((prev) => {
      return prev.map((obs) => {
        const dist = Math.hypot(obs.x - (-3.5), obs.y - playerYRef.current);
        if (dist < 4.2) {
          spawnExplosion(obs.x, obs.y, obs.z, obs.type === 'wooden_crate' ? '#a16207' : '#10b981', 14);
          scoreRef.current += 350;
          return { ...obs, health: 0 };
        }
        return obs;
      });
    });

    // Magnetically collect all nearby coins/beans
    setCollectibles((prev) => {
      return prev.map((item) => {
        const dist = Math.hypot(item.x - (-3.5), item.y - playerYRef.current);
        if (dist < 5.0 && !item.collected) {
          audioSynth.playCoin();
          scoreRef.current += item.scoreValue;
          if (item.type === 'gold_coin') {
            coinsRef.current += 1;
          } else if (item.type === 'bean') {
            beansCountRef.current += 1;
          }
          spawnExplosion(item.x, item.y, item.z, '#fbbf24', 5);
          return { ...item, collected: true };
        }
        return item;
      });
    });
  };

  // Locate the support ground height under X coordinate
  const getGroundYAtX = (targetX: number): number => {
    let bestY = -20.0; // Defaults to deep falling abyss
    platforms.forEach((plat) => {
      const halfW = plat.width / 2;
      if (targetX >= plat.x - halfW && targetX <= plat.x + halfW) {
        if (plat.y > bestY) {
          bestY = plat.y;
        }
      }
    });
    return bestY;
  };

  // Core Game Controller physics simulator loop
  const GameController: React.FC = () => {
    useFrame((state, delta) => {
      if (isGameOverRef.current) {
        actionRef.current = 'idle';
        return;
      }

      // 1. Distance & Score ticks
      const speed = speedRef.current;
      distanceRef.current += speed * 0.15 * delta;
      
      // Score increments proportionally to meters run
      scoreRef.current += Math.floor(speed * 2 * delta);
      
      // Speed up slightly over distance
      speedRef.current = Math.min(13.5, 7.2 + distanceRef.current * 0.05);

      // Increase level at distance milestones
      const nextLevel = Math.floor(distanceRef.current / 50) + 1;
      if (nextLevel > levelRef.current) {
        levelRef.current = nextLevel;
        audioSynth.playPowerUp();
        addFloatingText(-3.5, playerYRef.current + 1.2, `LEVEL UP: CHRONO ${nextLevel}!`, '#10b981');
      }

      // 2. Health Depletion tick ("วิ่งจนเลือดหมด เลือดจะลดลงเมื่อวิ่ง")
      // Decreases health by ~4 HP per second. Level up decreases health drain slightly
      const hpDrain = 4.2 - (levelRef.current * 0.15);
      healthRef.current = Math.max(0, healthRef.current - Math.max(1.8, hpDrain) * delta);
      if (healthRef.current <= 0) {
        // Dead!
        isGameOverRef.current = true;
        audioSynth.playExplosion();
        onGameOver(scoreRef.current);
      }

      // Energy recharge trickle
      energyRef.current = Math.min(100, energyRef.current + 6.5 * delta);

      // 3. Update punch, invincibility cooldown timers
      if (invincibilityTimeRef.current > 0) {
        invincibilityTimeRef.current -= delta;
      }
      if (punchCooldownRef.current > 0) {
        punchCooldownRef.current -= delta;
      }

      // Check sliding limits
      if (isSlidingRef.current) {
        slideTimeLeftRef.current -= delta;
        if (slideTimeLeftRef.current <= 0) {
          isSlidingRef.current = false;
          actionRef.current = 'walk';
        }
      }

      // 4. Player Jump physics
      const currentGroundY = getGroundYAtX(-3.5);
      const isAboveVoid = currentGroundY < -10;

      // Apply Gravity
      const gravity = 32.0;
      playerVyRef.current -= gravity * delta;
      playerYRef.current += playerVyRef.current * delta;

      // Collision checks with support floor
      const playerFeet = playerYRef.current;
      const targetSurfaceY = currentGroundY + 1.05;

      if (playerVyRef.current <= 0) {
        // Landing check
        if (!isAboveVoid && playerFeet <= targetSurfaceY + 0.1 && playerFeet >= targetSurfaceY - 0.4) {
          playerYRef.current = targetSurfaceY;
          playerVyRef.current = 0;
          doubleJumpAvailableRef.current = true;
          
          if (actionRef.current === 'attack' && !isSlidingRef.current) {
            actionRef.current = 'walk'; // Resume walking frames
          }
        }
      }

      // Falling into Gaps Abyss Protection
      if (playerFeet < -4.0) {
        // Take massive void fall damage, trigger rumble, flash screen red, and boost back
        healthRef.current = Math.max(0, healthRef.current - 35);
        if (healthRef.current <= 0) {
          isGameOverRef.current = true;
          audioSynth.playExplosion();
          onGameOver(scoreRef.current);
        }
        
        audioSynth.playExplosion();
        triggerFlash('#7f1d1d');
        addFloatingText(-3.5, 2.0, 'VOID FALL! -35 HP', '#ef4444');

        // Boost them back onto safe altitude
        playerYRef.current = 4.0;
        playerVyRef.current = 8.5;
        invincibilityTimeRef.current = 1.8; // Invincible after fallback
        doubleJumpAvailableRef.current = true;
      }

      // 5. Expand Special Blast sphere ring
      if (skillBlastActiveRef.current) {
        skillBlastScaleRef.current += 15.0 * delta;
        if (skillBlastScaleRef.current > 4.5) {
          skillBlastActiveRef.current = false;
          skillBlastScaleRef.current = 0;
        }
      }

      // 6. Scroll Platforms (Leftwards)
      setPlatforms((prev) => {
        return prev
          .map((p) => ({ ...p, x: p.x - speed * delta }))
          .filter((p) => p.x + p.width / 2 > -12.0); // Remove when past left screen edge
      });

      // 7. Scroll & update Collectibles
      setCollectibles((prev) => {
        return prev
          .map((item) => {
            const dist = Math.hypot(item.x - (-3.5), item.y - playerYRef.current);
            let collected = item.collected;

            // Magnet draw if item is within 2.5 units
            let nextX = item.x - speed * delta;
            let nextY = item.y;

            if (dist < 2.5 && !collected) {
              const pullFactor = 12.0 * delta;
              nextX += ((-3.5 - item.x) / dist) * pullFactor;
              nextY += ((playerYRef.current - item.y) / dist) * pullFactor;
            }

            // Touch checking
            if (dist < 0.95 && !collected) {
              collected = true;
              if (item.type === 'health_potion') {
                healthRef.current = Math.min(100, healthRef.current + 25);
                audioSynth.playPowerUp();
                addFloatingText(-3.5, playerYRef.current + 1.2, '+25 HP POTION!', '#10b981');
                spawnExplosion(item.x, item.y, item.z, '#22c55e', 8);
              } else {
                audioSynth.playCoin();
                if (item.type === 'gold_coin') {
                  scoreRef.current += 200;
                  coinsRef.current += 1;
                  addFloatingText(item.x, item.y + 0.8, '+10 COIN', '#fbbf24');
                } else if (item.type === 'silver_coin') {
                  scoreRef.current += 100;
                  coinsRef.current += 1;
                  addFloatingText(item.x, item.y + 0.8, '+5 COIN', '#94a3b8');
                } else {
                  scoreRef.current += 150;
                  beansCountRef.current += 1;
                  addFloatingText(item.x, item.y + 0.8, '+50 BEAN!', item.color || '#ec4899');
                }
                spawnExplosion(item.x, item.y, item.z, '#f59e0b', 5);
              }
            }

            return {
              ...item,
              x: nextX,
              y: nextY,
              collected,
            };
          })
          .filter((item) => !item.collected && item.x > -12.0);
      });

      // 8. Scroll & update Obstacles
      setObstacles((prev) => {
        return prev
          .map((obs) => {
            const nextX = obs.x - speed * delta;
            
            // Flash cooldown
            const hitTimer = Math.max(0, obs.hitTimer - delta);

            // Bouncing Slime AI jumps
            let nextY = obs.y;
            if (obs.type === 'slime') {
              nextY = obs.y + Math.abs(Math.sin(state.clock.getElapsedTime() * 8 + obs.x)) * 1.5 * delta;
            }

            // Check collision with player
            const playerHeight = isSlidingRef.current ? 0.5 : 1.35;
            const distY = Math.abs(playerYRef.current - nextY);
            const distX = Math.abs(-3.5 - nextX);

            if (distX < 0.9 && distY < playerHeight && invincibilityTimeRef.current <= 0) {
              // Collide! Player takes hit
              let dmg = 15;
              if (obs.type === 'spike') dmg = 20;
              if (obs.type === 'cyber_laser') dmg = 25;
              if (obs.type === 'wooden_crate') dmg = 12;
              if (obs.type === 'slime') dmg = 18;

              healthRef.current = Math.max(0, healthRef.current - dmg);
              if (healthRef.current <= 0) {
                isGameOverRef.current = true;
                audioSynth.playExplosion();
                onGameOver(scoreRef.current);
              }

              audioSynth.playHit();
              invincibilityTimeRef.current = 1.2; // 1.2s flashing shield
              triggerFlash('#991b1b');
              addFloatingText(-3.5, playerYRef.current + 1.2, `HIT! -${dmg} HP`, '#ef4444');
              spawnExplosion(-3.5, playerYRef.current + 0.3, 0, '#ef4444', 10);
            }

            return {
              ...obs,
              x: nextX,
              y: nextY,
              hitTimer,
            };
          })
          .filter((obs) => obs.x > -12.0);
      });

      // 9. Scroll & update visual particles
      setParticles((prev) => {
        if (prev.length === 0) return prev;
        return prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx * delta - speed * 0.3 * delta, // Drifts backwards with scroll
            y: p.y + p.vy * delta - 4 * delta, // Falls slightly
            z: p.z + p.vz * delta,
            life: Math.max(0, p.life - 1.5 * delta),
          }))
          .filter((p) => p.life > 0);
      });

      // 10. Update floating texts life
      setFloatingTexts((prev) => {
        if (prev.length === 0) return prev;
        return prev
          .map((ft) => ({
            ...ft,
            y: ft.y + 1.5 * delta, // Ascends
            life: Math.max(0, ft.life - 1.4 * delta),
          }))
          .filter((ft) => ft.life > 0);
      });

      // 11. Procedural Runner Generator (based on scrolling last spawned element)
      lastSpawnXRef.current -= speed * delta;
      if (lastSpawnXRef.current < 12.0) {
        spawnProceduralRunnerBlock();
      }

      // 12. Direct High-Performance DOM Updates (prevents screen flashing)
      const elHpBar = document.getElementById('hud-hp-bar');
      const elHpText = document.getElementById('hud-hp-text');
      const elEnergyBar = document.getElementById('hud-energy-bar');
      const elEnergyText = document.getElementById('hud-energy-text');
      const elDistance = document.getElementById('hud-distance');
      const elScore = document.getElementById('hud-score');
      const elCoins = document.getElementById('hud-coins');
      const elBeans = document.getElementById('hud-beans');
      const elLevel = document.getElementById('hud-level');
      const elHeart = document.getElementById('hud-hp-heart');
      const elSkillBtn = document.getElementById('hud-skill-button');

      if (elHpBar) elHpBar.style.width = `${healthRef.current}%`;
      if (elHpText) elHpText.textContent = `${Math.round(healthRef.current)} HP`;
      if (elEnergyBar) elEnergyBar.style.width = `${energyRef.current}%`;
      if (elEnergyText) elEnergyText.textContent = `${Math.round(energyRef.current)}%`;
      if (elDistance) elDistance.textContent = `${Math.round(distanceRef.current)} METERS`;
      if (elScore) elScore.textContent = scoreRef.current.toString().padStart(6, '0');
      if (elCoins) elCoins.textContent = coinsRef.current.toString();
      if (elBeans) elBeans.textContent = `${beansCountRef.current} BEANS`;
      if (elLevel) elLevel.textContent = `RANK ${levelRef.current}`;
      if (elHeart) {
        if (healthRef.current < 30) {
          elHeart.classList.add('animate-pulse');
        } else {
          elHeart.classList.remove('animate-pulse');
        }
      }
      if (elSkillBtn) {
        if (energyRef.current >= 30) {
          elSkillBtn.className = "w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 flex flex-col items-center justify-center text-white transition active:scale-95 cursor-pointer shadow-lg select-none bg-amber-600/30 border-amber-500 hover:bg-amber-600/50 hover:border-amber-400 shadow-amber-500/15";
          elSkillBtn.style.opacity = "1";
        } else {
          elSkillBtn.className = "w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 flex flex-col items-center justify-center text-white transition active:scale-95 cursor-pointer shadow-lg select-none bg-white/5 border-white/10 opacity-45 cursor-not-allowed";
          elSkillBtn.style.opacity = "0.45";
        }
      }
    });

    return null;
  };

  // Triggers brief full-screen colored damage flash
  const triggerFlash = (color: string) => {
    const flashEl = document.getElementById('screen-damage-flash');
    if (flashEl) {
      flashEl.style.backgroundColor = color;
      flashEl.style.opacity = '0.35';
      setTimeout(() => {
        flashEl.style.opacity = '0';
      }, 120);
    }
  };

  // Generate a procedural segment of platforms, coins, beans, spikes, crates, potions ahead
  const spawnProceduralRunnerBlock = () => {
    // Determine random layout type
    const rType = Math.floor(Math.random() * 6);
    const startX = Math.max(12.0, lastSpawnXRef.current + 2.5);
    const idSuffix = `${Math.random()}`;

    let blockWidth = 6.0;
    let platY = 0;

    switch (rType) {
      case 0: // Normal ground segment with simple coins arch
        blockWidth = 8.0;
        setPlatforms((p) => [...p, { id: `plat-${idSuffix}`, x: startX + blockWidth / 2, y: 0, width: blockWidth }]);
        
        // Coins forming an arch
        for (let i = 0; i < 4; i++) {
          const offsetX = startX + 1.5 + i * 1.5;
          const arcY = 1.1 + Math.sin((i / 3) * Math.PI) * 1.4;
          setCollectibles((c) => [
            ...c,
            {
              id: `coin-${idSuffix}-${i}`,
              x: offsetX,
              y: arcY,
              z: 0,
              type: i === 1 || i === 2 ? 'gold_coin' : 'silver_coin',
              collected: false,
              scoreValue: i === 1 || i === 2 ? 150 : 100,
              rotationSpeed: 3,
            }
          ]);
        }
        
        // Low Spikes near end of segment
        setObstacles((o) => [
          ...o,
          {
            id: `spike-${idSuffix}`,
            x: startX + 6.5,
            y: 0.45,
            z: 0,
            type: 'spike',
            width: 0.7,
            height: 0.8,
            health: 1,
            maxHealth: 1,
            hitTimer: 0,
          }
        ]);
        break;

      case 1: // Floating platform challenge
        blockWidth = 9.0;
        // Ground platform
        setPlatforms((p) => [...p, { id: `plat-g-${idSuffix}`, x: startX + blockWidth / 2, y: 0, width: blockWidth }]);
        // Floating platform above
        setPlatforms((p) => [...p, { id: `plat-f-${idSuffix}`, x: startX + 4.5, y: 1.8, width: 5.0 }]);

        // Spawn colorful beans on floating platform!
        const colors = ['#ec4899', '#3b82f6', '#a855f7', '#10b981', '#f59e0b'];
        for (let i = 0; i < 4; i++) {
          setCollectibles((c) => [
            ...c,
            {
              id: `bean-${idSuffix}-${i}`,
              x: startX + 2.5 + i * 1.2,
              y: 2.9,
              z: 0,
              type: 'bean',
              color: colors[i % colors.length],
              collected: false,
              scoreValue: 250,
              rotationSpeed: 2.5,
            }
          ]);
        }

        // Giant health potion on the ground below!
        if (Math.random() > 0.4) {
          setCollectibles((c) => [
            ...c,
            {
              id: `pot-${idSuffix}`,
              x: startX + 4.5,
              y: 1.2,
              z: 0,
              type: 'health_potion',
              collected: false,
              scoreValue: 500,
              rotationSpeed: 1,
            }
          ]);
        }

        // High laser barrier to force slide on the ground
        setObstacles((o) => [
          ...o,
          {
            id: `laser-${idSuffix}`,
            x: startX + 8.0,
            y: 2.2, // Slide height
            z: 0,
            type: 'cyber_laser',
            width: 0.2,
            height: 0.15,
            health: 1,
            maxHealth: 1,
            hitTimer: 0,
          }
        ]);
        break;

      case 2: // Combat crates & slimes segment
        blockWidth = 8.5;
        setPlatforms((p) => [...p, { id: `plat-${idSuffix}`, x: startX + blockWidth / 2, y: 0, width: blockWidth }]);

        // Wooden crate in the middle
        setObstacles((o) => [
          ...o,
          {
            id: `crate-${idSuffix}`,
            x: startX + 3.0,
            y: 0.85,
            z: 0,
            type: 'wooden_crate',
            width: 0.85,
            height: 0.85,
            health: 15,
            maxHealth: 15,
            hitTimer: 0,
          }
        ]);

        // Cute bouncy slime ahead of crate
        setObstacles((o) => [
          ...o,
          {
            id: `slime-${idSuffix}`,
            x: startX + 6.5,
            y: 0.45,
            z: 0,
            type: 'slime',
            width: 0.8,
            height: 0.8,
            health: 15,
            maxHealth: 15,
            hitTimer: 0,
          }
        ]);

        // Reward beans high above crate
        setCollectibles((c) => [
          ...c,
          {
            id: `bean-c-${idSuffix}`,
            x: startX + 3.0,
            y: 2.5,
            z: 0,
            type: 'bean',
            color: '#a855f7',
            collected: false,
            scoreValue: 300,
            rotationSpeed: 2.5,
          }
        ]);
        break;

      case 3: // Double gap segment (requires precise jumping!)
        blockWidth = 4.0;
        // Generate two small platform stepping stones separated by gaps
        setPlatforms((p) => [
          ...p, 
          { id: `plat-step1-${idSuffix}`, x: startX + 2.0, y: 0, width: 3.5 },
          { id: `plat-step2-${idSuffix}`, x: startX + 8.0, y: 0, width: 3.5 }
        ]);

        // Gold Coins guiding the leap over the gaps!
        setCollectibles((c) => [
          ...c,
          { id: `gcoin-gap1-${idSuffix}`, x: startX + 4.5, y: 2.1, z: 0, type: 'gold_coin', collected: false, scoreValue: 200, rotationSpeed: 3 },
          { id: `gcoin-gap2-${idSuffix}`, x: startX + 10.5, y: 2.1, z: 0, type: 'gold_coin', collected: false, scoreValue: 200, rotationSpeed: 3 },
        ]);

        blockWidth = 12.0; // Extend overall segment space so the next elements don't bunch up inside the gap
        break;

      case 4: // Triple Laser cyber sweep
        blockWidth = 9.0;
        setPlatforms((p) => [...p, { id: `plat-${idSuffix}`, x: startX + blockWidth / 2, y: 0, width: blockWidth }]);

        // 3 floating cyber laser blades (must slide, jump, then slide!)
        setObstacles((o) => [
          ...o,
          { id: `laser1-${idSuffix}`, x: startX + 2.5, y: 2.3, z: 0, type: 'cyber_laser', width: 0.2, height: 0.15, health: 1, maxHealth: 1, hitTimer: 0 },
          { id: `spike-mid-${idSuffix}`, x: startX + 5.0, y: 0.45, z: 0, type: 'spike', width: 0.7, height: 0.8, health: 1, maxHealth: 1, hitTimer: 0 },
          { id: `laser2-${idSuffix}`, x: startX + 7.5, y: 2.3, z: 0, type: 'cyber_laser', width: 0.2, height: 0.15, health: 1, maxHealth: 1, hitTimer: 0 },
        ]);

        // High floating coins above the center spike
        setCollectibles((c) => [
          ...c,
          { id: `coin-mid-${idSuffix}`, x: startX + 5.0, y: 2.6, z: 0, type: 'gold_coin', collected: false, scoreValue: 200, rotationSpeed: 3 }
        ]);
        break;

      default: // Simple flat sprint with long lines of beans
        blockWidth = 8.0;
        setPlatforms((p) => [...p, { id: `plat-${idSuffix}`, x: startX + blockWidth / 2, y: 0, width: blockWidth }]);

        // Linear array of colorful beans!
        const bColors = ['#ec4899', '#f59e0b', '#10b981', '#3b82f6'];
        for (let i = 0; i < 5; i++) {
          setCollectibles((c) => [
            ...c,
            {
              id: `bean-line-${idSuffix}-${i}`,
              x: startX + 1.0 + i * 1.5,
              y: 1.5,
              z: 0,
              type: 'bean',
              color: bColors[i % bColors.length],
              collected: false,
              scoreValue: 150,
              rotationSpeed: 2,
            }
          ]);
        }
        break;
    }

    lastSpawnXRef.current = startX + blockWidth;
  };

  // Rendering of the player node inside ThreeJS Canvas
  const ActivePlayerNode: React.FC = () => {
    const groupRef = useRef<THREE.Group>(null);
    const slashRef = useRef<THREE.Mesh>(null);
    const ringRef = useRef<THREE.Mesh>(null);
    const [action, setAction] = useState<'idle' | 'walk' | 'attack' | 'dance'>('walk');

    useFrame(() => {
      if (groupRef.current) {
        groupRef.current.position.y = playerYRef.current;
        const isFlashing = invincibilityTimeRef.current > 0 && Math.floor(Date.now() / 80) % 2 === 0;
        groupRef.current.visible = !isFlashing;
      }
      
      // Update local action state when it changes
      if (actionRef.current !== action) {
        setAction(actionRef.current);
      }

      // Update attack slash mesh visibility
      if (slashRef.current) {
        slashRef.current.visible = actionRef.current === 'attack' && punchCooldownRef.current > 0.15;
      }

      // Update ring geometry or mesh scale
      if (ringRef.current) {
        ringRef.current.visible = skillBlastActiveRef.current;
        if (skillBlastActiveRef.current) {
          ringRef.current.scale.setScalar(skillBlastScaleRef.current);
        }
      }
    });

    return (
      <group 
        ref={groupRef}
        position={[-3.5, playerYRef.current, 0]} 
      >
        <PlayerBillboard 
          position={[0, 0, 0]} 
          action={action} 
          facingLeft={false} // Always facing forwards/rightwards as running scroller
        />

        {/* Visual punch glowing crescent slash (rendered when action is attack and punch cooldown is high) */}
        <mesh ref={slashRef} position={[1.0, 0.2, 0.01]} visible={false}>
          <planeGeometry args={[1.2, 1.2]} />
          <meshBasicMaterial 
            color="#38bdf8" 
            transparent 
            opacity={0.8} 
            side={THREE.DoubleSide} 
          />
        </mesh>

        {/* Visual Kinetic Blast bubble ring (grows outward when O skill is detonated) */}
        <mesh ref={ringRef} position={[0, 0, -0.05]} visible={false}>
          <ringGeometry args={[0.8, 1.0, 32]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.65} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  };

  return (
    <div id="game-canvas-root" className="relative w-full h-full bg-[#050508] select-none overflow-hidden">
      
      {/* 1. THREE.JS 3D CANVAS FOR ENDLESS RUNNER PLAYGROUND */}
      <div className="absolute inset-0 w-full h-full z-0">
        <Canvas
          shadows
          camera={{ position: [0, 2.5, 6.5], fov: 50 }}
          gl={{ antialias: true }}
          onCreated={({ gl }) => {
            gl.setClearColor('#050508');
          }}
        >
          <ambientLight intensity={1.2} color="#818cf8" />
          <directionalLight
            position={[5, 10, 5]}
            intensity={1.5}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />

          {/* Scrolling Parallax Cyber space background */}
          <ParallaxBackground speed={speedRef.current} />

          {/* Platforms & Gaps */}
          <RenderPlatforms platforms={platforms} />

          {/* Spikes, Canyons, Lasers */}
          <RenderObstacles obstacles={obstacles} />

          {/* Gold/Silver Coins and Jelly Beans */}
          <RenderCollectibles collectibles={collectibles} />

          {/* Splash Exploded Dust Particles */}
          <RenderParticles particles={particles} />

          {/* Active Player Node (Positioned at X = -3.5) */}
          <ActivePlayerNode />

          {/* Central Frame state solvers */}
          <GameController />
        </Canvas>
      </div>

      {/* 2. CRT & DAMAGE BRIEF SCREEN FLASHES */}
      <div 
        id="screen-damage-flash"
        className="absolute inset-0 z-20 pointer-events-none transition-opacity duration-100 opacity-0"
        style={{ backgroundColor: 'transparent' }}
      />

      {/* 3. SHARP RETRO OVERLAYS & DAMAGE popups */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-6 font-sans">
        
        {/* Floating popups overlay translated from 3D coords to absolute screen points */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {floatingTexts.map((ft) => {
            // Estimate horizontal projection alignment
            // -12.0 is left, 12.0 is right
            const percentX = ((ft.x + 12) / 24) * 100;
            // -4.0 is bottom, 6.0 is top
            const percentY = 100 - ((ft.y + 4) / 10) * 100;

            return (
              <span
                key={ft.id}
                className="absolute text-xs sm:text-sm font-mono font-black tracking-wider drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] select-none transition-all duration-75"
                style={{
                  left: `${percentX}%`,
                  top: `${percentY}%`,
                  color: ft.color,
                  opacity: ft.life,
                  transform: 'translate(-50%, -50%) scale(1.15)',
                }}
              >
                {ft.text}
              </span>
            );
          })}
        </div>

        {/* TOP HUD SECTION: Vital status headers, Score meter, Toggles */}
        <div className="flex justify-between items-start w-full">
          
          {/* Top-Left Panel: Health/Energy Dashboard */}
          <div className="flex flex-col gap-1.5 bg-black/60 border border-white/5 backdrop-blur-md px-4 py-3 rounded-xl pointer-events-auto shadow-lg">
            <div className="flex items-center gap-3">
              <span className="text-white text-xs tracking-widest font-mono font-bold text-indigo-300">CHRONO-RUNNER</span>
              <span id="hud-level" className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono font-bold text-[9px] px-1.5 py-0.5 rounded uppercase">
                RANK 1
              </span>
            </div>

            {/* HP Bar */}
            <div className="flex items-center gap-2 mt-1">
              <Heart id="hud-hp-heart" className="w-3.5 h-3.5 text-rose-500" />
              <div className="w-28 sm:w-44 h-2.5 bg-white/10 rounded overflow-hidden relative">
                <div 
                  id="hud-hp-bar"
                  className="h-full rounded bg-rose-500 transition-all duration-150"
                  style={{ width: '100%' }}
                />
                {/* Micro glowing highlight */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent w-full h-full" />
              </div>
              <span id="hud-hp-text" className="font-mono text-[10px] text-white/90 font-bold min-w-[28px] text-right">
                100 HP
              </span>
            </div>

            {/* Energy Bar */}
            <div className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              <div className="w-28 sm:w-44 h-2 bg-white/10 rounded overflow-hidden relative">
                <div 
                  id="hud-energy-bar"
                  className="h-full bg-indigo-500 rounded transition-all duration-75"
                  style={{ width: '100%' }}
                />
              </div>
              <span id="hud-energy-text" className="font-mono text-[10px] text-white/75 font-bold min-w-[28px] text-right">
                100%
              </span>
            </div>

            {/* Distance meters run */}
            <div className="flex items-center gap-2 mt-0.5 text-indigo-300/60 font-mono text-[9.5px]">
              <Footprints className="w-3.5 h-3.5 text-indigo-400/70" />
              <span>DISTANCE:</span>
              <span id="hud-distance" className="text-white font-bold">0 METERS</span>
            </div>
          </div>

          {/* Top-Center Panel: Score Meter, Bean & Coin counter */}
          <div className="flex flex-col items-center gap-1">
            <div className="flex flex-col items-center bg-black/60 border border-white/5 backdrop-blur-md px-6 py-2 rounded-xl text-center shadow-lg min-w-[140px]">
              <span className="text-[9px] text-white/40 tracking-[0.25em] uppercase font-bold">TACTICAL SCORE</span>
              <span id="hud-score" className="text-2xl font-mono text-white tracking-widest font-black text-amber-300">
                000000
              </span>
            </div>
            
            {/* Coins / Beans tally */}
            <div className="flex gap-2.5">
              <div className="flex items-center gap-1.5 bg-black/60 border border-white/5 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-mono text-amber-400">
                <Coins className="w-3 h-3 text-amber-400" />
                <span id="hud-coins">0</span>
              </div>
              <div className="flex items-center gap-1.5 bg-black/60 border border-white/5 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-mono text-pink-400">
                <Sparkles className="w-3 h-3 text-pink-400" />
                <span id="hud-beans">0 BEANS</span>
              </div>
            </div>
          </div>

          {/* Top-Right Panel: Sound & Lobby Controls */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={toggleMute}
              className="p-2.5 bg-white/5 border border-white/10 hover:border-white/30 rounded-lg text-white hover:bg-white/10 transition cursor-pointer"
              title="Toggle Audio Synth"
            >
              {muted ? <VolumeX className="w-4 h-4 text-white/50" /> : <Volume2 className="w-4 h-4 text-white" />}
            </button>
            <button
              onClick={() => {
                audioSynth.playSelect();
                audioSynth.stopMusic();
                onExit();
              }}
              className="py-2 px-3.5 bg-white/5 border border-white/10 hover:border-white/30 hover:bg-rose-950/20 rounded-lg text-xs tracking-wider uppercase text-white flex items-center gap-2 transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Lobby
            </button>
          </div>
        </div>

        {/* BOTTOM HUD INTERACTIVE SCREEN TAPS FOR MOBILE / NO-KEYBOARD COMPATIBILITY */}
        <div className="flex flex-col gap-4 mt-auto w-full">
          
          {/* Main Tap Control Pad */}
          <div className="flex justify-between items-center w-full pointer-events-auto">
            
            {/* Left Side: Jump and Slide */}
            <div className="flex gap-3">
              {/* JUMP Button */}
              <button
                onMouseDown={(e) => { e.preventDefault(); triggerJump(); }}
                onTouchStart={(e) => { e.preventDefault(); triggerJump(); }}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-indigo-600/30 border-2 border-indigo-500 hover:bg-indigo-600/50 hover:border-indigo-400 flex flex-col items-center justify-center text-white transition active:scale-95 cursor-pointer shadow-lg shadow-indigo-500/5 select-none"
              >
                <ArrowUp className="w-6 h-6 animate-bounce" />
                <span className="text-[9px] font-mono font-bold mt-1 tracking-wider">JUMP</span>
              </button>

              {/* SLIDE Button */}
              <button
                onMouseDown={(e) => { e.preventDefault(); triggerSlide(); }}
                onTouchStart={(e) => { e.preventDefault(); triggerSlide(); }}
                onMouseUp={() => { isSlidingRef.current = false; actionRef.current = 'walk'; }}
                onTouchEnd={() => { isSlidingRef.current = false; actionRef.current = 'walk'; }}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-pink-600/30 border-2 border-pink-500 hover:bg-pink-600/50 hover:border-pink-400 flex flex-col items-center justify-center text-white transition active:scale-95 cursor-pointer shadow-lg shadow-pink-500/5 select-none"
              >
                <ArrowDown className="w-6 h-6" />
                <span className="text-[9px] font-mono font-bold mt-1 tracking-wider">SLIDE</span>
              </button>
            </div>

            {/* Center-Right Key Deck Guides */}
            <div className="hidden md:flex flex-col gap-1 bg-black/50 border border-white/5 backdrop-blur-md px-4 py-2.5 rounded-lg text-left text-[10px] font-mono text-white/50">
              <span className="text-[9px] font-bold text-white/30 tracking-widest uppercase mb-1">KEYBOARD MAPPINGS</span>
              <div className="flex gap-4">
                <div>• Space / W / Up: <span className="text-white font-bold">JUMP</span></div>
                <div>• Shift / S / Down: <span className="text-white font-bold">SLIDE</span></div>
                <div>• P Key: <span className="text-white font-bold">PUNCH</span></div>
                <div>• O Key: <span className="text-white font-bold">SKILL</span></div>
              </div>
            </div>

            {/* Right Side: Punch and Special Blast */}
            <div className="flex gap-3">
              {/* PUNCH (P) Button */}
              <button
                onMouseDown={(e) => { e.preventDefault(); triggerPunch(); }}
                onTouchStart={(e) => { e.preventDefault(); triggerPunch(); }}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-cyan-600/30 border-2 border-cyan-500 hover:bg-cyan-600/50 hover:border-cyan-400 flex flex-col items-center justify-center text-white transition active:scale-95 cursor-pointer shadow-lg shadow-cyan-500/5 select-none"
              >
                <Sword className="w-6 h-6" />
                <span className="text-[9px] font-mono font-bold mt-1 tracking-wider">PUNCH (P)</span>
              </button>

              {/* SPECIAL (O) Button */}
              <button
                id="hud-skill-button"
                onMouseDown={(e) => { e.preventDefault(); triggerSpecialBlast(); }}
                onTouchStart={(e) => { e.preventDefault(); triggerSpecialBlast(); }}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 flex flex-col items-center justify-center text-white transition active:scale-95 cursor-pointer shadow-lg select-none bg-white/5 border-white/10 opacity-45 cursor-not-allowed"
              >
                <Flame className="w-6 h-6 text-amber-400 animate-pulse" />
                <span className="text-[9px] font-mono font-bold mt-1 tracking-wider">SKILL (O)</span>
              </button>
            </div>

          </div>

          {/* Bottom Footing Bar */}
          <div className="flex justify-between items-center text-[10px] text-white/30 tracking-widest font-mono select-none">
            <span>COOKIE RUN RETRO SCROLLER</span>
            <span>ATHENA ENGINE V3.0</span>
          </div>

        </div>

      </div>

    </div>
  );
}
