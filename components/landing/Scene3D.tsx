"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Stars } from "@react-three/drei";
import { useRef, Suspense } from "react";
import type { Group, Mesh } from "three";

function Spinner({ children, speed = 0.2 }: { children: React.ReactNode; speed?: number }) {
  const ref = useRef<Mesh>(null);
  useFrame((_, d) => {
    if (ref.current) {
      ref.current.rotation.x += d * speed;
      ref.current.rotation.y += d * speed * 0.7;
    }
  });
  return <mesh ref={ref}>{children}</mesh>;
}

function FloatingShapes() {
  const group = useRef<Group>(null);
  useFrame((_, d) => {
    if (group.current) group.current.rotation.y += d * 0.05;
  });

  return (
    <group ref={group}>
      <Float speed={2} rotationIntensity={1} floatIntensity={2}>
        <Spinner speed={0.3}>
          <icosahedronGeometry args={[1.1, 0]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.4} wireframe />
        </Spinner>
      </Float>

      <Float speed={1.5} rotationIntensity={1.5} floatIntensity={1.5} position={[2.6, 1, -1]}>
        <Spinner speed={0.25}>
          <torusGeometry args={[0.6, 0.22, 16, 60]} />
          <meshStandardMaterial color="#00e676" emissive="#2dd4bf" emissiveIntensity={0.6} metalness={0.6} roughness={0.2} />
        </Spinner>
      </Float>

      <Float speed={2.2} rotationIntensity={1} floatIntensity={2} position={[-2.8, -0.6, -1]}>
        <Spinner speed={0.4}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial color="#a3e635" emissive="#a3e635" emissiveIntensity={0.5} />
        </Spinner>
      </Float>

      <Float speed={1.8} rotationIntensity={2} floatIntensity={1.5} position={[2.2, -1.4, 0.5]}>
        <Spinner speed={0.5}>
          <boxGeometry args={[0.7, 0.7, 0.7]} />
          <meshStandardMaterial color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={0.35} wireframe />
        </Spinner>
      </Float>

      <Float speed={1.3} rotationIntensity={1} floatIntensity={2} position={[-2.4, 1.6, 0.5]}>
        <Spinner speed={0.35}>
          <dodecahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color="#00e676" emissive="#00e676" emissiveIntensity={0.4} wireframe />
        </Spinner>
      </Float>
    </group>
  );
}

export default function Scene3D() {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 50 }} dpr={[1, 1.8]} gl={{ antialias: true, alpha: true }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1.2} color="#10b981" />
        <pointLight position={[-10, -6, -4]} intensity={1} color="#2dd4bf" />
        <pointLight position={[0, 5, -8]} intensity={0.8} color="#2dd4bf" />
        <Stars radius={60} depth={40} count={1800} factor={4} saturation={0} fade speed={1} />
        <FloatingShapes />
      </Suspense>
    </Canvas>
  );
}
