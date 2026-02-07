"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { SciFiGate } from "./SciFiGate";



export function AboutModalGate({ open, onClose }) {
  // Tweak these to match your GateScene timing & desired layout
  const GATE_ANIM_MS = 3000;      // how long the gate open/close feels like (ms)
  const PANEL_DELAY_MS = 1000;    // small buffer after gate opens before showing panel
  const PANEL_HIDE_MS = 900;     // panel hide animation time (ms)

  const [gateOpen, setGateOpen] = useState(false);
const seq = useRef({ closing: false, t1: null, t2: null });

  const [panelVisible, setPanelVisible] = useState(false);
  const [gateFullyOpen, setGateFullyOpen] = useState(false);
  const [windowState, setWindowState] = useState("normal");

  
// "normal" | "minimized" | "maximized"
const [panelPos, setPanelPos] = useState(null);
// { x, y } or null
  // 🧲 drag state
const dragRef = useRef(null);
const dragPos = useRef({ x: 0, y: 0 });



  useEffect(() => {
    return () => {
      clearTimeout(seq.current.t1);
      clearTimeout(seq.current.t2);
    };
  }, []);

  // When parent asks to open, start gate -> panel sequence
  useEffect(() => {
    if (open) {
      seq.current.closing = false;
      setGateFullyOpen(false); 
      setGateOpen(true);
    
      // ignore clicks for a short time to avoid the opening click bubbling through
      seq.current.ignoreMouseUntil = Date.now() + 5650; // 350ms ignore
    
      clearTimeout(seq.current.t1);
      seq.current.t1 = setTimeout(() => {
        if (!seq.current.closing) setPanelVisible(true);
      }, GATE_ANIM_MS + PANEL_DELAY_MS);
    }
    else {
      // if parent suddenly toggles false, run full close sequence
      
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function startCloseSequence() {
    if (seq.current.closing) return;
    seq.current.closing = true;
    setGateFullyOpen(false);

    // 1) hide panel first
    setPanelVisible(false);

    // 2) after panel hide completes, close gate
    clearTimeout(seq.current.t2);
    seq.current.t2 = setTimeout(() => {
      setGateOpen(false);

      // 3) after gate close animation completes, call parent's onClose
      seq.current.t2 = setTimeout(() => {
        try { onClose && onClose(); } catch (e) {}
      }, GATE_ANIM_MS);
    }, PANEL_HIDE_MS);
  }

  // handle clicks on Close button / backdrop (backdrop click should close too)
  function handleClose(e) {
    e && e.stopPropagation && e.stopPropagation();
    startCloseSequence();
  }

  // Only render the modal while gate/panel should be visible
  const shouldRender = gateOpen || panelVisible || open;
  if (!shouldRender) return null;

  return (
    <>
      {/* minimal CSS local to this component — adjust z-index if needed */}
      <style>{`
        .about-overlay {
          position: fixed;
          inset: 0;
          display:flex;
          align-items:center;
          justify-content:center;
          z-index: 9999;
          background: rgba(2,6,23,0.55);
          pointer-events: auto;
        }

        /* small fallback when Html panel is used so it can have a consistent look */
        .panel-inner {
          width: min(780px, 78%);
          max-width: 880px;
          padding: 24px;
          border-radius: 12px;
          background: linear-gradient(180deg, rgba(6,10,14,0.88), rgba(5,8,12,0.56));
          border: 1px solid rgba(176,123,255,0.06);
          box-shadow: 0 40px 120px rgba(2,6,18,0.66);
          color: #eef0ff;
          pointer-events: auto; /* important — allow clicks inside Html */
          transform-style: preserve-3d;
        }

        .panel-hidden {
          opacity: 0;
          transform: translateY(12px) scale(0.995);
          transition: opacity ${PANEL_HIDE_MS}ms ease, transform ${PANEL_HIDE_MS}ms ease;
        }
        .panel-visible {
          opacity: 1;
          transform: translateY(0) scale(1);
          transition: opacity ${PANEL_HIDE_MS}ms ease, transform ${PANEL_HIDE_MS}ms ease;
        }

        .panel-title { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:12px; }
        .close-btn { background: linear-gradient(90deg,#7c3aed,#60a5fa); color:white; padding:8px 12px; border-radius:10px; border:none; cursor:pointer; font-weight:600; }
        /* blur effect applied to the gate when about panel is visible */

  /* when the wrapper has .canvas-blur, blur only the actual canvas element (not Html) */
/* blur ONLY the gate canvas, not the About UI */
.gate-container.canvas-blur canvas {
  filter: blur(6px) saturate(1.02);
}
  transition: filter 360ms ease;
  will-change: filter;
}

/* ensure the Html panel renders above the canvas */
.panel-inner {
  position: relative;
  z-index: 11000; /* higher than canvas */
}

      `}</style>

<div
  className="about-overlay"
  style={{
    position: "fixed",
    inset: 0,

    /* ⬇️ KEY FIX: remove flex centering at runtime */
    display: windowState === "maximized" ? "block" : "flex",
    alignItems: "center",
    justifyContent: "center"
  }}
  onMouseDown={(e) => {
    // only treat clicks on the backdrop (not children)
    if (e.target !== e.currentTarget) return;

    if (seq.current.ignoreMouseUntil && Date.now() < seq.current.ignoreMouseUntil) return;
    if (!panelVisible) return;

    handleClose(e);
  }}
>

<div
  className={`gate-container ${gateFullyOpen ? "open" : ""} ${panelVisible ? "canvas-blur" : ""}`}
  style={{ position: "fixed", inset: 0, zIndex: 10000, pointerEvents: "none" }}
>

<Canvas
  className="about-gate-canvas"
  style={{
    width: "100%",
    height: "100%",
    background: "transparent",
    position: "relative",
    zIndex: 10000
  }}
  camera={{ position: [0, 0, 4], fov: 45 }}
  gl={{ alpha: true }}
>

    <ambientLight intensity={0.8} />
    <directionalLight position={[2, 4, 6]} intensity={1.2} color="#ffffff" />
    <Suspense fallback={null}>
    <SciFiGate
  open={gateOpen}
  onOpened={() => {
    // SciFiGate paused at the open pose — trigger projector blast
    setGateFullyOpen(true);
    // optionally safe: ensure panelVisible will be shown by your existing seq timing
  }}
  onClosed={() => {
    // gate fully closed — clear projector blast
    setGateFullyOpen(false);
  }}
/>

    </Suspense>
  </Canvas>
  {panelVisible && (
  <div
    className="about-ui-root"
    style={{
      position: "fixed",
      inset: 0,
      zIndex: 11000,
      pointerEvents: "auto"
      
    }}
    onMouseDown={(e) => e.stopPropagation()}
  >
  <div
  className="panel-inner panel-visible"
  style={{
    position: "fixed",

    /* ✅ LOCK FULLSCREEN TO VIEWPORT */
    top:
  windowState === "maximized"
    ? 0
    : panelPos
    ? panelPos.y
    : windowState === "minimized"
    ? 96
    : "50%",

left:
  windowState === "maximized"
    ? 0
    : panelPos
    ? panelPos.x
    : "50%",

    right: windowState === "maximized" ? 0 : "auto",
    bottom: windowState === "maximized" ? 0 : "auto",

    transform:
    windowState === "maximized"
      ? "none"
      : panelPos
      ? "none"
      : windowState === "minimized"
      ? "translateX(-50%)"
      : "translate(-50%, -50%)",
  

    /* ✅ SIZE LOGIC */
    width:
      windowState === "maximized"
        ? "100vw"
        : "420px",

    height:
      windowState === "maximized"
        ? "100vh"
        : "240px",

    /* ✅ REMOVE ALL LIMITS IN FULLSCREEN */
    maxWidth: windowState === "maximized" ? "none" : "420px",
    maxHeight: windowState === "maximized" ? "none" : "none",

    borderRadius: windowState === "maximized" ? 0 : 16,
    padding:
  windowState === "maximized"
    ? "32px"
    : "20px 24px",   // ✅ compact card padding
    overflow: "hidden",
    overflow: "hidden",
    resize: windowState === "maximized" ? "none" : "both", // ⬅️ ADD
    minWidth: "360px",    // ⬅️ ADD
    minHeight: "200px",   // ⬅️ ADD

    transition: "all 300ms cubic-bezier(.4,0,.2,1)",
    zIndex: 11001
  }}
>

  {/* VIDEO BACKGROUND — ONLY INSIDE ABOUT PANEL */}
  <video
    autoPlay
    loop
    muted
    playsInline
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
      zIndex: 0,
      opacity: 1.55
    }}
  >
    <source src="/videos/Hii!.mp4" type="video/mp4" />
  </video>

  {/* GLASS OVERLAY */}
  <div
    style={{
      position: "absolute",
      inset: 0,
      background:
        "linear-gradient(180deg, rgba(6,10,14,0.55), rgba(6,10,14,0.85))",
      zIndex: 1
    }}
  />

  {/* UI CONTROLS LAYER — ABOVE VIDEO */}
<div
  style={{
    position: "relative",
    zIndex: 2,
    display: "flex",
    justifyContent: "flex-end",
    gap: 14
  }}
>
 {/* WINDOW CONTROLS + DRAG BAR */}
<div
  ref={dragRef}                    // ⬅️ ADD
  onMouseDown={(e) => {             // ⬅️ ADD
    if (windowState === "maximized") return;

    dragPos.current = {
      x: e.clientX,
      y: e.clientY
    };

    const panel = e.currentTarget.closest(".panel-inner");
    const rect = panel.getBoundingClientRect();

    const startX = rect.left;
    const startY = rect.top;

    const onMove = (ev) => {
      const dx = ev.clientX - dragPos.current.x;
      const dy = ev.clientY - dragPos.current.y;
    
      setPanelPos({
        x: startX + dx,
        y: startY + dy
      });
    };    

    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }}
  style={{
    position: "absolute",
    top: -10,
    left: -10,
    height: 42,                     // ⬅️ macOS drag height
    display: "flex",
    alignItems: "center",
    gap: 10,
    cursor: "grab",                 // ⬅️ macOS feel
    zIndex: 10
  }}
>
  {[
    {
      color: "#ef4444",
      label: "Close",
      icon: "✕",
      action: handleClose
    },
    
    {
      color: "#22c55e",
      label: "Maximize",
      icon: "⤢",
      action: () =>
        setWindowState((s) => {
          if (s === "maximized") {
            setPanelPos(null); // ⬅️ reset to centered
            return "normal";
          }
          setPanelPos(null);
          return "maximized";
        })      
    }
  ].map(({ color, label, icon, action }) => (
    <div
      key={label}
      onClick={action}
      title={label}
      style={{
        width: 14,
        height: 14,
        borderRadius: "50%",
        background: color,
        cursor: "pointer",
        boxShadow: `0 0 8px ${color}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 10,
        fontWeight: "bold",
        color: "transparent"
      }}
      onMouseEnter={(e) => (e.currentTarget.style.color = "#000")}
      onMouseLeave={(e) => (e.currentTarget.style.color = "transparent")}
    >
      {icon}
    </div>
  ))}
</div>
</div>
</div>
  </div>
)}

  {/* projector DOM layers (pure decorative overlays, pointer-events none) */}
  <div className="volumetric" aria-hidden="true" />
  <div className="streaks" aria-hidden="true">
    <div className="beam" />
    <div className="beam right" />
  </div>
  <div className="gate-bezel" aria-hidden="true" />
  <div className="projected-screen" aria-hidden="true">
    <div className="holo">
      <div className="fringe" />
    </div>
  </div>
  <div className="rim-glow" aria-hidden="true" />
</div>
      </div>
    </>
  );
}