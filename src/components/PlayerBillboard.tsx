import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture, Billboard } from '@react-three/drei';
import * as THREE from 'three';

interface PlayerBillboardProps {
  position: [number, number, number];
  action: 'idle' | 'walk' | 'attack' | 'dance';
  facingLeft: boolean;
}

export const PlayerBillboard: React.FC<PlayerBillboardProps> = ({
  position,
  action,
  facingLeft,
}) => {
  // Load the 4x4 player sprite sheet
  const texture = useTexture('https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/player.png');
  const groupRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);

  // Configure pixel-art crispness
  useEffect(() => {
    if (texture) {
      texture.magFilter = THREE.NearestFilter;
      texture.minFilter = THREE.NearestMipmapLinearFilter;
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      // Each frame is 1/4 of width and 1/4 of height
      texture.repeat.set(0.25, 0.25);
    }
  }, [texture]);

  // Keep track of animation timing
  const accumulatedTime = useRef<number>(0);

  useFrame((state, delta) => {
    if (!materialRef.current || !texture) return;

    // Determine Y Offset based on Action State (top-to-bottom layout in typical sprite sheet)
    // Row 1 (Idle): offset Y = 0.75
    // Row 2 (Walk): offset Y = 0.50
    // Row 3 (Attack): offset Y = 0.25
    // Row 4 (Dance): offset Y = 0.00
    let rowY = 3; // Default Idle
    let fps = 6;  // Animation speed

    switch (action) {
      case 'idle':
        rowY = 3;
        fps = 5;
        break;
      case 'walk':
        rowY = 2;
        fps = 8;
        break;
      case 'attack':
        rowY = 1;
        fps = 16; // Faster animation for punching, as requested ("เล่น Animation ไวขึ้น")
        break;
      case 'dance':
        rowY = 0;
        fps = 10;
        break;
    }

    // Accumulate time for frame ticks
    accumulatedTime.current += delta;
    
    // Calculate 4-frame index (0 to 3)
    const frameIndex = Math.floor(accumulatedTime.current * fps) % 4;

    // Apply texture offsets
    texture.offset.set(frameIndex * 0.25, rowY * 0.25);
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Billboard component from Drei forces the mesh to face the camera at all times */}
      <Billboard
        follow={true}
        lockX={false}
        lockY={false}
        lockZ={false}
      >
        <mesh name="player-sprite-mesh" scale={[facingLeft ? -1 : 1, 1, 1]} castShadow receiveShadow>
          <planeGeometry args={[2.5, 2.5]} />
          <meshBasicMaterial
            ref={materialRef}
            map={texture}
            transparent={true}
            side={THREE.DoubleSide}
            alphaTest={0.1}
          />
        </mesh>
      </Billboard>
    </group>
  );
};
