import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Grid } from '@react-three/drei';
import * as THREE from 'three';

const Apercu3D = ({ walls }) => {
  return (
    <Canvas camera={{ position: [5, 10, 10], fov: 50 }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[10, 20, 5]} intensity={1.5} castShadow />
      <Sky sunPosition={[10, 20, 10]} />
      <Grid args={[100, 100]} cellColor="white" sectionColor="gray" fadeDistance={30} />
      <OrbitControls makeDefault />
      <group>
        {walls.map((wall) => {
          const dx = wall.x2 - wall.x1;
          const dy = wall.y2 - wall.y1;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const angle = -Math.atan2(dy, dx);
          const midX = (wall.x1 + wall.x2) / 2;
          const midZ = (wall.y1 + wall.y2) / 2;
          const epaisseur = (wall.thickness || 20) / 100; 
          const hauteur = 2.5;

          return (
            <mesh key={wall.id} position={[midX, hauteur / 2, midZ]} rotation={[0, angle, 0]}>
              <boxGeometry args={[distance, hauteur, epaisseur]} />
              <meshStandardMaterial color="#bdc3c7" />
              <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(distance, hauteur, epaisseur)]} />
                <lineBasicMaterial color="#2c3e50" />
              </lineSegments>
            </mesh>
          );
        })}
      </group>
    </Canvas>
  );
};

export default Apercu3D;