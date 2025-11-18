import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Environment, ContactShadows } from '@react-three/drei';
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
    <group>
      {/* Main luminaria mesh */}
      <mesh ref={meshRef} geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#ffe8d6"
          roughness={0.2}
          metalness={0.0}
          clearcoat={0.3}
          clearcoatRoughness={0.4}
          side={THREE.DoubleSide}
          transparent={false}
          opacity={1}
        />
      </mesh>

      {/* Inner glow effect to simulate light source */}
      <mesh ref={meshRef} geometry={geometry}>
        <meshBasicMaterial
          color="#fff4e6"
          side={THREE.BackSide}
          transparent={true}
          opacity={0.1}
        />
      </mesh>
    </group>
  );
}

export default function Viewer3D({ geometry }: Viewer3DProps) {
  return (
    <div style={{ width: '100%', height: '100%', background: '#2a2a2a' }}>
      <Canvas
        camera={{ position: [250, 150, 250], fov: 45 }}
        shadows
        gl={{ antialias: true, alpha: true }}
      >
        {/* Improved Lighting Setup */}
        <color attach="background" args={['#2a2a2a']} />

        {/* Ambient light for overall illumination */}
        <ambientLight intensity={0.4} color="#ffffff" />

        {/* Key light (main) */}
        <directionalLight
          position={[5, 8, 3]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={500}
          shadow-camera-left={-150}
          shadow-camera-right={150}
          shadow-camera-top={150}
          shadow-camera-bottom={-150}
          color="#ffffff"
        />

        {/* Fill light (softer, from opposite side) */}
        <directionalLight
          position={[-3, 5, -2]}
          intensity={0.4}
          color="#b3d9ff"
        />

        {/* Rim light (from behind for edge definition) */}
        <directionalLight
          position={[-5, 3, -5]}
          intensity={0.6}
          color="#ffd9b3"
        />

        {/* Point lights for accent */}
        <pointLight position={[0, 10, 0]} intensity={0.3} color="#fff4e6" />
        <pointLight position={[0, -5, 0]} intensity={0.2} color="#ffebcc" />

        {/* Environment for reflections */}
        <Environment preset="city" />

        {/* Soft contact shadows */}
        <ContactShadows
          position={[0, -100, 0]}
          opacity={0.4}
          scale={300}
          blur={2}
          far={100}
        />

        {/* Grid */}
        <Grid
          args={[400, 400]}
          cellSize={20}
          cellThickness={0.6}
          cellColor="#454545"
          sectionSize={100}
          sectionThickness={1.2}
          sectionColor="#656565"
          fadeDistance={500}
          fadeStrength={1}
          followCamera={false}
          infiniteGrid={false}
        />

        {/* Model */}
        {geometry && <LuminariaModel geometry={geometry} />}

        {/* Controls */}
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          rotateSpeed={0.6}
          zoomSpeed={0.8}
          minDistance={100}
          maxDistance={600}
          target={[0, 0, 0]}
        />
      </Canvas>
    </div>
  );
}
