"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, MeshDistortMaterial, Sparkles, Float } from "@react-three/drei";
import { useRef, Suspense } from "react";
import type { Mesh } from "three";

/** Slowly morphing emerald wireframe blob — sits low-opacity behind the hero. */
function Blob() {
  const ref = useRef<Mesh>(null);
  useFrame((_, d) => {
    if (ref.current) {
      ref.current.rotation.y += d * 0.12;
      ref.current.rotation.x += d * 0.04;
    }
  });
  return (
    <Float speed={1.1} rotationIntensity={0.5} floatIntensity={0.7}>
      {/* outer wireframe shell */}
      <Sphere ref={ref} args={[2.35, 96, 96]}>
        <MeshDistortMaterial
          color="#10b981"
          emissive="#065f46"
          emissiveIntensity={0.5}
          roughness={0.3}
          metalness={0.25}
          distort={0.4}
          speed={1.8}
          wireframe
        />
      </Sphere>
      {/* inner glowing core */}
      <Sphere args={[1.7, 64, 64]}>
        <MeshDistortMaterial
          color="#022c22"
          emissive="#0f766e"
          emissiveIntensity={0.35}
          roughness={0.1}
          metalness={0.6}
          distort={0.3}
          speed={1.2}
          transparent
          opacity={0.55}
        />
      </Sphere>
    </Float>
  );
}

export default function Backdrop3D() {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.6]} gl={{ antialias: true, alpha: true }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.5} />
        <pointLight position={[6, 6, 6]} intensity={1.2} color="#34d399" />
        <pointLight position={[-6, -4, -3]} intensity={0.9} color="#2dd4bf" />
        <pointLight position={[0, 4, -6]} intensity={0.7} color="#a3e635" />
        <Blob />
        <Sparkles count={70} scale={[12, 8, 6]} size={2.4} speed={0.3} color="#34d399" opacity={0.7} />
      </Suspense>
    </Canvas>
  );
}
