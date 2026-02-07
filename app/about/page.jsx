"use client";

import { useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import Earth from "../components/Earth";

/* =========================
   CAMERA RIG (DRIFT + SCROLL)
========================= */
function CameraRig({ mouse, zoom }) {
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime;

    camera.position.x +=
      (Math.sin(t * 0.1) * 0.12 + mouse.current.x * 0.35 - camera.position.x) *
      0.05;
    camera.position.y +=
      (Math.sin(t * 0.08) * 0.06 + mouse.current.y * 0.2 - camera.position.y) *
      0.05;
    camera.position.z += (zoom.current - camera.position.z) * 0.08;

    camera.lookAt(0, 0, 0);
  });

  return null;
}

/* =========================
   ATMOSPHERE GLOW
========================= */
function Atmosphere() {
  return (
    <mesh scale={1.03}>
      <sphereGeometry args={[2.02, 64, 64]} />
      <meshBasicMaterial
        color="#4f83ff"
        transparent
        opacity={0.08}
        side={THREE.BackSide}
      />
    </mesh>
  );
}

/* =========================
   HACKER TERMINAL INTRO
========================= */
function HackerIntro({ onComplete }) {
  const lines = [
    "> Initializing secure shell...",
    "> Loading cyber modules...",
    "> Establishing encrypted channel...",
    "> Verifying identity: Vishal Tiwari",
    "> Role: Cyber Security Engineer",
    "> Access granted.",
  ];

  const [output, setOutput] = useState([]);
  const [cursor, setCursor] = useState(true);

  useEffect(() => {
    let line = 0;
    let char = 0;
    let current = "";

    const type = setInterval(() => {
      if (line >= lines.length) {
        clearInterval(type);
        setTimeout(onComplete, 900);
        return;
      }

      current += lines[line][char];
      char++;

      setOutput((prev) => {
        const copy = [...prev];
        copy[line] = current;
        return copy;
      });

      if (char === lines[line].length) {
        line++;
        char = 0;
        current = "";
      }
    }, 35);

    const blink = setInterval(() => setCursor((c) => !c), 500);

    return () => {
      clearInterval(type);
      clearInterval(blink);
    };
  }, [onComplete]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "radial-gradient(circle at center, #020617, #000)",
        color: "#60a5fa",
        fontFamily: "monospace",
        fontSize: "1rem",
        padding: "60px",
        zIndex: 50,
      }}
    >
      {output.map((l, i) => (
        <div key={i}>
          {l}
          {i === output.length - 1 && cursor && <span>▌</span>}
        </div>
      ))}
    </div>
  );
}

/* =========================
   ABOUT PAGE
========================= */
export default function AboutPage() {
  const mouse = useRef({ x: 0, y: 0 });
  const zoom = useRef(12);
  const [showIntro, setShowIntro] = useState(true);
  const [pulse, setPulse] = useState(false);
  const [showName, setShowName] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [scrollYPos, setScrollYPos] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrollYPos(y);
  
      zoom.current = 12 - y * 0.01;
      zoom.current = Math.max(6, Math.min(14, zoom.current));
    };
  
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  

  useEffect(() => {
    if (!showIntro) {
      setTimeout(() => setShowName(true), 600);
    }
  }, [showIntro]);

  return (
    <>
      {showIntro && <HackerIntro onComplete={() => setShowIntro(false)} />}

      <div
        onMouseMove={(e) => {
          mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
          mouse.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
        }}
        style={{
          width: "100vw",
          height: "200vh",
          background: "#000",
        }}
      >
        {/* ===== 3D SCENE ===== */}
        <Canvas
          camera={{ position: [0, 0, 12], fov: 35 }}
          style={{ position: "fixed", inset: 0 }}
        >
          <color attach="background" args={["#000"]} />
          <directionalLight position={[6, 1, 4]} intensity={2} />
          <directionalLight
            position={[-6, 0, -4]}
            intensity={pulse ? 0.6 : 0.35}
            color="#4f83ff"
          />
          <hemisphereLight intensity={0.12} />
          <Stars radius={300} depth={60} count={20000} factor={7} fade />

          <group scale={pulse ? 1.03 : 1}>
            <Earth />
            <Atmosphere />
          </group>

          <CameraRig mouse={mouse} zoom={zoom} />
        </Canvas>

        {/* ===== ABOUT PANEL ===== */}
        <div
          style={{
            position: "absolute",
            left: "10%",
            top: "34%",
            maxWidth: "420px",
            padding: "24px",
            borderRadius: "16px",
            background: "rgba(10,15,25,0.55)",
            border: "1px solid rgba(96,165,250,0.25)",
            color: "#e5e7eb",
          }}          
        >
          <h2>About Me</h2>
          <p>
            I’m a <strong>Cyber Security Engineer</strong> building cinematic,
            immersive web experiences using React, Three.js, and motion systems.
          </p>
        </div>

       {/* ===== IDENTITY HUD OVERLAY (NON-INTRUSIVE) ===== */}
<div className="identity-hud">
  <div className="hud-line" />
  <div className="hud-sub">IDENTITY CONFIRMED</div>

  <div className="hud-name">
    Vishal <span>Tiwari</span>
  </div>

  <div className="hud-role">CYBER SECURITY ENGINEER</div>

  <div className="hud-signals">
    <span />
    <span />
    <span />
  </div>
</div>

{/* ===== RIGHT SIDE CORE SKILLS HUD ===== */}
<div
  className="skills-hud"
  style={{
    transform: `translateY(${-Math.min(scrollYPos, 120)}px)`,
    transition: "transform 0.15s ease-out",
  }}
>

  {[
    "Cyber Security",
    "Network Security",
    "React / Next.js",
    "Three.js / R3F",
    "JavaScript (ES6+)",
    "UI Motion",
  ].map((skill) => (
    <div key={skill} className="skill-node">
      <span className="dot" />
      <span className="label">{skill}</span>
    </div>
  ))}
</div>

<style>{`
  .identity-hud {
    position: fixed;
    bottom: 10%;
    width: 100%;
    text-align: center;
    z-index: 6;
    pointer-events: none;
    font-family: "Orbitron", "Segoe UI", sans-serif;
    color: #e5e7eb;
  }

  .hud-sub {
    font-size: 0.65rem;
    letter-spacing: 0.35em;
    opacity: 0.6;
    margin-bottom: 6px;
  }

  .hud-name {
    font-size: 3.2rem;
    letter-spacing: 0.08em;
    color: #e0f2ff;
    text-shadow:
      0 0 20px rgba(96,165,250,0.35),
      0 0 60px rgba(59,130,246,0.25);
    animation: namePulse 4s ease-in-out infinite;
  }

  .hud-name span {
    color: #60a5fa;
  }

  .hud-role {
    margin-top: 6px;
    font-size: 0.85rem;
    letter-spacing: 0.25em;
    opacity: 0.65;
  }

  .hud-line {
    width: 140px;
    height: 1px;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(96,165,250,0.8),
      transparent
    );
    margin: 0 auto 10px;
    animation: scan 3s linear infinite;
  }

  .hud-signals {
    margin-top: 10px;
    display: flex;
    justify-content: center;
    gap: 10px;
  }

  .hud-signals span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #60a5fa;
    box-shadow: 0 0 10px #60a5fa;
    animation: blink 1.6s infinite;
  }

  .hud-signals span:nth-child(2) {
    animation-delay: 0.3s;
  }

  .hud-signals span:nth-child(3) {
    animation-delay: 0.6s;
  }

  @keyframes namePulse {
    0%, 100% { opacity: 0.9; }
    50% { opacity: 1; }
  }

  @keyframes scan {
    from { background-position-x: 0; }
    to { background-position-x: 200px; }
  }

  @keyframes blink {
    0%, 100% { opacity: 0.3; }
    50% { opacity: 1; }
  }
    /* ===== RIGHT SKILLS HUD ===== */
.skills-hud {
  position: fixed;
  right: 10%;
  top: 34%;
  width: 220px;
  padding: 18px;
  border-radius: 16px;

  background: rgba(10, 15, 25, 0.55);
  border: 1px solid rgba(96, 165, 250, 0.25);

  font-family: "Orbitron", "Segoe UI", sans-serif;
  color: #c7d2fe;
  z-index: 5;
}

.skills-title {
  font-size: 0.7rem;
  letter-spacing: 0.18em;
  opacity: 0.6;
  margin-bottom: 12px;
}

.skill-node {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  margin-bottom: 12px;
  animation: nodePulse 3.5s ease-in-out infinite;
}

.skill-node:nth-child(odd) {
  animation-delay: 0.6s;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #60a5fa;
  box-shadow: 0 0 12px rgba(96,165,250,0.9);
}

.label {
  font-size: 0.85rem;
  opacity: 0.85;
  white-space: nowrap;
}

@keyframes nodePulse {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

`}</style>

      </div>
    </>
  );
}
