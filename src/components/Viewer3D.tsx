import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment } from '@react-three/drei';
import * as THREE from 'three';
import { useEffect, useRef } from 'react';

interface Viewer3DProps {
  geometry: THREE.BufferGeometry | null;
}

function LuminariaModel({ geometry }: { geometry: THREE.BufferGeometry }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    if (meshRef.current && geometry) {
      meshRef.current.geometry = geometry;
    }
  }, [geometry]);

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        color="#f0f0f0"
        roughness={0.3}
        metalness={0.1}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function Viewer3D({ geometry }: Viewer3DProps) {
  return (
    <div style={{ width: '100%', height: '100%', background: '#1a1a1a' }}>
      <Canvas
        camera={{ position: [200, 200, 200], fov: 50 }}
        shadows
      >
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <pointLight position={[-10, -10, -5]} intensity={0.5} />

        {/* Environment */}
        <Environment preset="studio" />

        {/* Grid */}
        <Grid
          args={[300, 300]}
          cellSize={10}
          cellThickness={0.5}
          cellColor="#6e6e6e"
          sectionSize={50}
          sectionThickness={1}
          sectionColor="#9d9d9d"
          fadeDistance={400}
          fadeStrength={1}
          followCamera={false}
        />

        {/* Model */}
        {geometry && <LuminariaModel geometry={geometry} />}

        {/* Controls */}
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          rotateSpeed={0.5}
          minDistance={50}
          maxDistance={500}
        />
      </Canvas>
    </div>
  );
}
