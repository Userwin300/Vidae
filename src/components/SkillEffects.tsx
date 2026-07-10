import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// State definitions managed by the main game loop
export interface PunchEffectState {
  id: string;
  x: number;
  z: number;
  dirX: number;
  dirZ: number;
  life: number; // 0 to 1
  size: number;
}

export interface SkillBlastState {
  id: string;
  x: number;
  z: number;
  life: number; // 0 to 1
  maxRadius: number;
  currentRadius: number;
}

interface SkillEffectsProps {
  punches: PunchEffectState[];
  blasts: SkillBlastState[];
}

export const SkillEffects: React.FC<SkillEffectsProps> = ({ punches, blasts }) => {
  return (
    <group name="tactical-skill-effects">
      {/* 1. Punch Hitbox Slash Trails */}
      {punches.map((punch) => {
        const opacity = Math.max(0, 1 - punch.life);
        const rotationAngle = Math.atan2(punch.dirX, punch.dirZ);
        
        return (
          <group
            key={punch.id}
            position={[punch.x, 0.6, punch.z]}
            rotation={[0, rotationAngle + Math.PI / 2, 0]}
          >
            {/* Forward shockwave crescent */}
            <mesh scale={[1, 1, punch.size * 0.7]}>
              <torusGeometry args={[1.2, 0.12, 8, 24, Math.PI]} />
              <meshBasicMaterial
                color="#facc15"
                transparent={true}
                opacity={opacity * 0.9}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Glowing burst light */}
            <pointLight color="#facc15" intensity={opacity * 2} distance={3.5} />
          </group>
        );
      })}

      {/* 2. Expanding Energy Blast Ring ("วงแหวนรอบตัวขยาย") */}
      {blasts.map((blast) => {
        const opacity = Math.max(0, 1 - blast.life);
        
        return (
          <group key={blast.id} position={[blast.x, 0.05, blast.z]}>
            {/* Flat expanding ring on the floor */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[blast.currentRadius - 0.25, blast.currentRadius, 32]} />
              <meshBasicMaterial
                color="#6366f1"
                transparent={true}
                opacity={opacity * 0.95}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Glowing expanding cylinder shield wall */}
            <mesh position={[0, 0.3, 0]}>
              <cylinderGeometry
                args={[blast.currentRadius, blast.currentRadius, 0.6, 32, 1, true]}
              />
              <meshBasicMaterial
                color="#818cf8"
                transparent={true}
                opacity={opacity * 0.25}
                side={THREE.DoubleSide}
                wireframe={true}
              />
            </mesh>

            {/* Glowing secondary core circle */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
              <circleGeometry args={[blast.currentRadius * 0.8, 32]} />
              <meshBasicMaterial
                color="#4f46e5"
                transparent={true}
                opacity={opacity * 0.12}
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Expanding skill burst point light */}
            <pointLight
              color="#a5b4fc"
              intensity={opacity * 4}
              distance={blast.currentRadius * 2.5}
            />
          </group>
        );
      })}
    </group>
  );
};
