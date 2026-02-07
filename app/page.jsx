"use client";

import React, {
  useState,
  useMemo,
  useRef,
  Suspense,
  useEffect  // 👈 ADD THIS
} from "react";
import { useLoader } from "@react-three/fiber";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, useGLTF, useAnimations, Text } from "@react-three/drei";
import * as THREE from "three";
import { AboutModalGate } from "./components/AboutModalGate";


/* =============== RAIN FOR SHOP SCENE =============== */
function Rain() {
  const count = 1500;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 20;
      const y = Math.random() * 10 + 2;
      const z = (Math.random() - 0.5) * 20;
      arr[i * 3 + 0] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;
    }
    return arr;
  }, []);

  const speeds = useMemo(() => {
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i++) arr[i] = 0.12 + Math.random() * 0.25;
    return arr;
  }, []);

  const pointsRef = useRef();

  useFrame(() => {
    const pts = pointsRef.current;
    if (!pts) return;
    const pos = pts.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] -= speeds[i];
      if (pos[i * 3 + 1] < 0) {
        pos[i * 3 + 1] = 10 + Math.random() * 4;
      }
    }
    pts.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#93c5fd" transparent opacity={0.7} />
    </points>
  );
}

/* =============== NOODLE SHOP MODEL + NAME TEXT + STATIC BANNER =============== */
function NoodleShop(props) {
  const shopRef = useRef();
  const bannerRef = useRef();

  const { scene: shopScene } = useGLTF(
    "/models/cyberpunk_noodle_kiosk_environment_prop_gltf/scene.gltf"
  );
  const { scene: bannerScene } = useGLTF("/models/menu_board/scene.gltf");

  // --- Material tweaks for shop (keep your polished look) ---
  useMemo(() => {
    if (!shopScene) return;
    shopScene.traverse((child) => {
      if (child.isMesh && child.material) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material.metalness !== undefined) child.material.metalness = 0.7;
        if (child.material.roughness !== undefined) child.material.roughness = 0.4;
      }
    });
  }, [shopScene]);

  // --- Tweak banner materials to be darker base + neon emissive (matches shop) ---
  useMemo(() => {
    if (!bannerScene) return;
    bannerScene.traverse((child) => {
      if (child.isMesh && child.material) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material.color) child.material.color = new THREE.Color("#0b0d10");
        if (child.material.emissive !== undefined) {
          child.material.emissive = new THREE.Color("#000000"); // tweak to match shop neon
          child.material.emissiveIntensity = 0.4;
        }
        if (child.material.roughness !== undefined) child.material.roughness = 0.12;
        if (child.material.metalness !== undefined) child.material.metalness = 0.6;
      }
    });
  }, [bannerScene]);

  // ======= USER-TWEAK VALUES (edit these to nudge banner) =======
  // position is relative to the shop group's origin
  // X moves right/left, Y moves up/down, Z moves forward/back
  const bannerPos = [3.2, 1.15, 2.4];   // <-- change Z to bring forward/back; X moves it horizontally
  const bannerRotY = -Math.PI / 2 + 1.0;   // <-- rotation around Y (facing camera). flip with +/- Math.PI/2 or add Math.PI if it's backwards
  const bannerScale = 1.1;              // <-- increase to make banner bigger
  // =============================================================

  return (
    <group ref={shopRef} {...props}>
      {/* original kiosk */}
      <primitive object={shopScene} />

      {/* neon name text */}
      <Text
        position={[-1, 3.5, 2.5]}
        rotation={[0, 0, 0]}
        fontSize={0.3}
        color="#fed7aa"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.011}
        outlineColor="#f97316"
      >
        VISHAL TIWARI
      </Text>

      {/* pedestal / base slab under banner so it doesn't look floating */}
      <mesh
        position={[bannerPos[0], 0.03, bannerPos[2]]} // slight lift so it sits just above ground
        rotation={[0, 0, 0]}
        receiveShadow
      >
        <boxGeometry args={[0.85, 0.08, 1.6]} />
        <meshStandardMaterial color="#0f1416" metalness={0.6} roughness={0.45} />
      </mesh>
{/* ---------------- BANNER GROUP (child of shop) ---------------- */}
<group
  ref={bannerRef}
  position={bannerPos}
  rotation={[0, bannerRotY, 0]}
  scale={[bannerScale, bannerScale, bannerScale]}
>
  {/* banner model (child of shop so it moves with the model) */}
  <primitive object={bannerScene} />

  {/* translucent overlay to help neon readability (optional)
      small z-offset and depthWrite=false to avoid z-fighting */}
  <mesh position={[0, 0, 0.14]}>
    <planeGeometry args={[1.6, 3.0]} />
    <meshBasicMaterial
      color="#b07bff"
      transparent
      opacity={0.06}
      depthWrite={false}  // <-- avoid z-fighting
    />
  </mesh>
 
{/* --------------------------------------------------------------------------------- */}


  {/* ========= Stable HTML menu attached to banner (replace existing Html block) ========== */}
<Html
  position={[0.00, 0.35, 0.05]}   // <- tweak X,Y,Z: Z pushes it forward from the banner plane
  rotation={[0, 0, 0]}           // <- keep 0 if banner group already rotated; change Y to yaw if needed
  transform={true}               // render as 3D transformed element (so it sits on the sign)
  occlude={false}                // set true to hide when behind objects; false keeps it always visible
  distanceFactor={1.5}           // smaller => less screen-scaling; tweak 1.0-2.5
  // optional: reduce flicker by rendering in its own layer and improving CSS hints
  zIndexRange={[200, 200]}       // ensure it renders above most scene geometry (optional)
>
  <div
    style={{
      width: 200,
      display: "flex",
      flexDirection: "column",
      gap: 14,
      alignItems: "center",
      pointerEvents: "auto",
      fontFamily: "Inter, Arial, sans-serif",
      // anti-flicker CSS hints:
      backfaceVisibility: "hidden",
      willChange: "transform, opacity",
      transformStyle: "preserve-3d",
    }}
  >
    {["Projects", "Articles", "About Me", "Credits"].map((item) => {
  if (item === "About Me") {
    return (
      <a
        key={item}
        href="/about"
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          // LEFT click → open modal
          if (e.button === 0 && !e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            window.dispatchEvent(
              new CustomEvent("openModal", { detail: "About Me" })
            );
          }
        }}
        className="glow-btn"
        style={{
          width: "100%",
          padding: "12px 14px",
          borderRadius: 26,
          border: "1px solid rgba(148,163,184,0.12)",
          background: "rgba(6,10,18,0.86)",
          color: "white",
          fontSize: 20,
          cursor: "pointer",
          textAlign: "center",
          textDecoration: "none",
          display: "block",
          boxShadow:
            "inset 0 -6px 14px rgba(176,123,255,0.06), 0 8px 30px rgba(16,24,40,0.25)",
        }}
      >
        About Me
      </a>
    );
  }

  // ALL OTHER ITEMS
  return (
    <button
      key={item}
      className="glow-btn"
      onClick={(e) => {
        e.stopPropagation();
        alert(`${item} clicked`);
      }}
      style={{
        width: "100%",
        padding: "12px 14px",
        borderRadius: 26,
        border: "1px solid rgba(148,163,184,0.12)",
        background: "rgba(6,10,18,0.86)",
        color: "white",
        fontSize: 20,
        cursor: "pointer",
        boxShadow:
          "inset 0 -6px 14px rgba(176,123,255,0.06), 0 8px 30px rgba(16,24,40,0.25)",
      }}
    >
      {item}
    </button>
  );
})}



  
  </div>
</Html>
{/* ======================================================= */}

</group>
{/* ------------------------------------------------------ */}

    </group>
  );
}

useGLTF.preload("/models/cyberpunk_noodle_kiosk_environment_prop_gltf/scene.gltf");
useGLTF.preload("/models/menu_board/scene.gltf");

/* =============== FLOOR UNDER SHOP =============== */
function WetStreet() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial
        color="#020617"
        metalness={0.95}
        roughness={0.16}
      />
    </mesh>
  );
}



/* =============== LUFFY FULL-BODY TRACKING (USING REACT CURSOR) =============== */
function AlienFollower({ cursor, ...props }) {
  const group = useRef();
  const { scene } = useGLTF("/models/luffy 2/scene.gltf");

  // base rotation you liked
  const baseRot = { x: 0.1, y: Math.PI * 5.5 };

  useFrame(() => {
    if (!group.current) return;

    const cx = cursor?.x ?? 0; // normalized [-1, 1]
    const cy = cursor?.y ?? 0;

    const maxYaw = 0.6;    // left / right
    const maxPitch = 0.35; // up / down

    const targetYaw =
      baseRot.y + THREE.MathUtils.clamp(cx * 0.8, -maxYaw, maxYaw);
    const targetPitch =
      baseRot.x + THREE.MathUtils.clamp(-cy * 0.6, -maxPitch, maxPitch);

    group.current.rotation.y = THREE.MathUtils.lerp(
      group.current.rotation.y ?? baseRot.y,
      targetYaw,
      0.12
    );
    group.current.rotation.x = THREE.MathUtils.lerp(
      group.current.rotation.x ?? baseRot.x,
      targetPitch,
      0.12
    );
  });

  return (
    <group
      ref={group}
      rotation={[baseRot.x, baseRot.y, 0]}
      {...props}
    >
      <primitive object={scene} />
    </group>
  );
}
useGLTF.preload("/models/luffy 2/scene.gltf");

/* =============== LUFFY SOFT PURPLE GLOW (SMALL) =============== */
function LuffyGlow() {
  return (
    <mesh
      position={[0, 2.25, -0.6]}
      scale={[0.35, 0.35, 0.35]}   // very small
    >
      <circleGeometry args={[1, 64]} />
      <meshBasicMaterial
        color="#8b5cf6"
        transparent
        opacity={0.12}
      />
    </mesh>
  );
}

/* =============== START BUTTON GLOW (SMALL) =============== */
function StartGlow() {
  return (
    <mesh
      position={[0, 1.35, -0.55]}
      scale={[0.55, 0.55, 0.55]}   // smaller than before
    >
      <circleGeometry args={[1.8, 64]} />
      <meshBasicMaterial
        color="#6366f1"
        transparent
        opacity={0.16}
      />
    </mesh>
  );
}

/* =============== INTRO SCENE (LUFFY ABOVE START) =============== */
function AlienIntroScene({ cursor }) {
  return (
    <>
      {/* soft lights */}
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 4, 2]} intensity={2} color="#f4e1c8" />
      <pointLight position={[-2, 3, -2]} intensity={1.2} color="#60a5fa" />

      {/* small glows */}
      <LuffyGlow />
      <StartGlow />

      {/* Luffy */}
      <AlienFollower
        position={[0, 3.7, 0]}
        scale={[1.8, 1.8, 1.8]}
        cursor={cursor}          // 👈 pass normalized cursor
      />

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableRotate={false}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 2.1, 0]}
      />
    </>
  );
}

/* =============== MAIN SHOP SCENE (NOODLE SHOP + RAIN) =============== */
function ShopScene() {
  return (
    <>
      {/* darker night sky with a bit of depth */}
      <color attach="background" args={["#020617"]} />
      <fog attach="fog" args={["#020617", 12, 40]} />

      {/* base light */}
      <ambientLight intensity={0.25} />

      {/* cool moon-ish key light */}
      <directionalLight
        position={[6, 10, 8]}
        intensity={1.4}
        color="#e5e7eb"
        castShadow
      />

      {/* warm neon from the front signage */}
      <pointLight position={[0, 6, 6]} intensity={3} color="#fb923c" />

      {/* cool blue from the back/side */}
      <pointLight position={[-6, 4, -5]} intensity={1.6} color="#38bdf8" />

      {/* extra purple accent from the right side */}
      <pointLight position={[6, 3, 2]} intensity={1.3} color="#4f46e5" />

      {/* street + subtle cyan underglow under the shop */}
      <WetStreet />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 5]}
        receiveShadow
      >
        <circleGeometry args={[8, 64]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.18}
        />
      </mesh>

      {/* the actual kiosk */}
      <NoodleShop position={[0, 0, 5]} scale={[1, 1, 1]} />

      

      {/* rain */}
      <Rain />

      {/* basic orbit, mostly locked */}
      <OrbitControls
        enablePan={false}
        minDistance={10}
        maxDistance={18}
        target={[0, 3, 6]}
        maxPolarAngle={Math.PI / 2.1}
      />
    </>
  );
}

/* =============== CAMERA RIG (smooth zoom + idle sway) =============== */
function CameraRig({ started }) {
  useFrame((state) => {
    const camera = state.camera;
    const t = state.clock.getElapsedTime();

    // intro camera: straight-on, a bit further back
    const introPos = new THREE.Vector3(0, 2.2, 9);

    // shop camera: slightly above + tiny idle sway
    const swayX = Math.sin(t * 0.15) * 0.4;
    const swayY = 3.4 + Math.sin(t * 0.1) * 0.2;
    const swayZ = 8.3 + Math.cos(t * 0.12) * 0.3;
    const shopPos = new THREE.Vector3(swayX, swayY, swayZ);

    const targetPos = started ? shopPos : introPos;

    camera.position.lerp(targetPos, 0.03);

    // look a bit above the middle of the kiosk
    camera.lookAt(0, 3, 5.5);
  });

  return null;
}




/* =============== PAGE COMPONENT =============== */
export default function Page() {
  const [started, setStarted] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
const [cursorNorm, setCursorNorm] = useState({ x: 0, y: 0 }); // 👈 NEW
const [aboutOpen, setAboutOpen] = useState(false);

useEffect(() => {
  const handler = (e) => {
    const t = e?.detail;
    if (t === "About Me") setAboutOpen(true);
  };
  window.addEventListener("openModal", handler);
  return () => window.removeEventListener("openModal", handler);
}, []);

const handleMouseMove = (e) => {
  const { innerWidth, innerHeight } = window;

  // screen coords (for neon light)
  const x = e.clientX;
  const y = e.clientY;
  setCursorPos({ x, y });

  // normalized coords in [-1, 1] (for Luffy tracking)
  const normX = (x / innerWidth) * 2 - 1;
  const normY = -(y / innerHeight) * 2 + 1;
  setCursorNorm({ x: normX, y: normY });
};

  const transitionStyle = isTransitioning
  ? "opacity-0 scale-95 blur-md"
  : "opacity-100 scale-100 blur-0";

  return (
    <div
    className="min-h-screen w-full bg-black text-white relative overflow-hidden"
    onMouseMove={handleMouseMove}
  >
    {/* GLOBAL FADE LAYER */}
<div
  className={`fixed inset-0 bg-black transition-opacity duration-700 pointer-events-none z-[998] ${
    isTransitioning ? "opacity-100" : "opacity-0"
  }`}
/>
          {/* NEON CURSOR LIGHT OVERLAY */}
          <div
          className={`pointer-events-none fixed inset-0 z-[999] transition-opacity duration-700 ${
            isTransitioning ? "opacity-0" : "opacity-100"
  }`}
  style={{ mixBlendMode: "screen" }}
>
        <div
          style={{
            position: "absolute",
            left: cursorPos.x,
            top: cursorPos.y,
            width: "300px",
            height: "300px",
            transform: "translate(-50%, -50%)",
            background:
              "radial-gradient(circle, rgba(56,189,248,0.45), rgba(129,140,248,0.1) 40%, rgba(15,23,42,0) 70%)",
            filter: "blur(4px)",
          }}
        />
      </div>

      {/* VIDEO BACKGROUND - ONLY ON INTRO PAGE */}
      {!started && (
        <video
          className="fixed inset-0 w-full h-full object-cover z-0"
          src="/videos/intro-bg.mp4"
          autoPlay
          loop
          muted={videoMuted}
          playsInline
          // TEMP: controls just to be 100% sure it loads & plays
          controls
        />
      )}

      {/* MUTE / UNMUTE BUTTON (ALWAYS VISIBLE) */}
      <button
        onClick={() => setVideoMuted((prev) => !prev)}
        className="fixed top-4 right-4 z-30 px-3 py-1 rounded-full text-xs bg-black/60 border border-white/30 hover:bg-black/80 transition"
      >
        {videoMuted ? "Unmute" : "Mute"}
      </button>

      {/* EVERYTHING ABOVE THE VIDEO */}
      <div className="relative z-10">
        {/* START OVERLAY (INTRO ONLY) */}
        {!started && (
  <div
    className={`absolute inset-0 flex items-center justify-center z-20 bg-black/70 transition-all duration-700 ${transitionStyle}`}
  >
    <div className="flex flex-col items-center gap-6 translate-y-24">
      <button
        onClick={() => {
          setIsTransitioning(true);

          setTimeout(() => {
            setStarted(true);          // Switch scene
          }, 600);                      // Switch early

          setTimeout(() => {
            setIsTransitioning(false); // Fade back in
          }, 800);                      // Matches transition length
        }}
        className="text-5xl md:text-6xl font-extrabold tracking-[0.3em] px-10 py-5 rounded-3xl shadow-2xl transition-transform hover:scale-105"
        style={{
          background: "linear-gradient(90deg,#6366f1,#8b5cf6,#ec4899)",
          color: "white",
        }}
      >
        START
      </button>

      <p className="text-xs md:text-sm text-gray-300 mt-3 uppercase tracking-[0.25em] text-center">
        Luffy watches your cursor. Click START to enter the noodle shop.
      </p>
    </div>
  </div>
)}

        
        {/* TOP TITLE when inside shop */}
        {started && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-20 text-center">
            <div className="px-6 py-2 rounded-full text-xs font-semibold tracking-[0.25em] uppercase bg-gradient-to-r from-fuchsia-500 via-purple-500 to-sky-500 shadow-lg">
              Vishal&apos;s Cyber Lab
            </div>
            <p className="mt-3 text-gray-400 text-xs md:text-sm">
              Noodle Shop • Cyberpunk 3D Portfolio • Ethical Hacking •
              Cybersecurity • Automation
            </p>
          </div>
        )}
          {/* About modal (DOM overlay) */}
          <AboutModalGate open={aboutOpen} onClose={() => setAboutOpen(false)} />


        {/* 3D CANVAS (INTRO + SHOP) */}
        <Canvas
  shadows
  camera={{ position: [0, 2.2, 9], fov: 45 }}
  style={{ width: "100%", height: "100vh", background: "transparent" }}
  gl={{ alpha: true }}
>
  <CameraRig started={started} />   {/* 👈 add this */}

  <Suspense fallback={null}>
  {started ? <ShopScene /> : <AlienIntroScene cursor={cursorNorm} />}
</Suspense>

</Canvas>
      </div>
    </div>
  );
}
