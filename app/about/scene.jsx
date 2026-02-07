"use client";

import { OrbitControls, Text, Stars } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useRef } from "react";

export default function AboutScene() {
  const earthRef = useRef();

  // slow realistic rotation
  useFrame((_, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <>
      {/* Space background */}
      <Stars radius={100} depth={50} count={5000} factor={4} fade />

      {/* Lights */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={1.5} />

      {/* Earth */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[1.6, 64, 64]} />
        <meshStandardMaterial
          color="#1e40af"
          emissive="#2563eb"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Name Text */}
      <Text
        position={[0, -2.2, 0]}
        fontSize={0.4}
        color="#e0e7ff"
        anchorX="center"
        anchorY="middle"
      >
        Vishal Tiwari
      </Text>

      <OrbitControls
        enableZoom={false}
        autoRotate
        autoRotateSpeed={0.3}
      />
    </>
  );
}
