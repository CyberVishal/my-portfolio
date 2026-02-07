"use client";

import { useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const AtmosphereMaterial = {
    uniforms: {
      color: { value: new THREE.Color("#4f83ff") }
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      uniform vec3 color;
      void main() {
        float intensity = pow(0.6 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.5);
        gl_FragColor = vec4(color, intensity);
      }
    `
  };
  
export default function Earth() {
  const earthRef = useRef();
  const cloudsRef = useRef();

  const { nodes, materials } = useGLTF("/models/planet_earth/scene.gltf");

  useFrame(() => {
    earthRef.current.rotation.y += 0.0004;
    cloudsRef.current.rotation.y += 0.0006;
  });

  return (
    <group
      ref={earthRef}
      scale={[0.2, 0.2, 0.2]}
      
    >
      {/* 🌍 Surface */}
      <mesh
        geometry={nodes.Tierra_Tierra_blin_superficie_0.geometry}
        material={materials.Tierra_blin_superficie}
      />

      {/* ☁️ Clouds */}
      <mesh
        ref={cloudsRef}
        geometry={nodes.Nubes_tierra_nubes_0.geometry}
        material={materials.tierra_nubes}
        scale={1.01}
      />
      {/* 🌌 REAL ATMOSPHERE (Fresnel rim) */}
<mesh scale={1.12}>
  <sphereGeometry args={[1, 64, 64]} />
  <shaderMaterial
    vertexShader={AtmosphereMaterial.vertexShader}
    fragmentShader={AtmosphereMaterial.fragmentShader}
    uniforms={AtmosphereMaterial.uniforms}
    transparent
    side={THREE.BackSide}
    blending={THREE.AdditiveBlending}
  />
</mesh>
    </group>
  );
}

useGLTF.preload("/models/planet_earth/scene.gltf");
