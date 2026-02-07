"use client";

import { useRef, useEffect } from "react";
import { useGLTF, useAnimations } from "@react-three/drei";
import * as THREE from "three";

export function SciFiGate({ open, onOpened, onClosed }) {
  const group = useRef();
  const actionRef = useRef(null);
  const pauseTimerRef = useRef(null);
  const finishTimerRef = useRef(null);
  const pausedAtOpenRef = useRef(false);
  const lastOpenRef = useRef(null);

  const gltf = useGLTF("/models/scifi_door/scene.gltf");
  const { actions } = useAnimations(gltf.animations || [], group);

  const OPEN_RATIO = 0.48;

  const clearTimers = () => {
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    if (finishTimerRef.current) clearTimeout(finishTimerRef.current);
    pauseTimerRef.current = null;
    finishTimerRef.current = null;
  };

  useEffect(() => {
    const names = Object.keys(actions || {});
    if (!names.length) return;

    const action = actions[names[0]];
    actionRef.current = action;

    action.setLoop(THREE.LoopOnce, 0);
    action.clampWhenFinished = true;
    action.enabled = true;

    return () => {
      action.stop();
      clearTimers();
    };
  }, [actions]);

  const getDuration = () => {
    const a = actionRef.current;
    if (!a) return 0;
    return a.getClip()?.duration || 0;
  };

  useEffect(() => {
    if (lastOpenRef.current === open) return;
    lastOpenRef.current = open;

    clearTimers();
    const action = actionRef.current;
    const duration = getDuration();
    if (!action || !duration) return;

    const openTime = duration * OPEN_RATIO;

    if (open) {
      pausedAtOpenRef.current = false;
      action.reset();
      action.time = 0;
      action.paused = false;
      action.play();

      pauseTimerRef.current = setTimeout(() => {
        action.paused = true;
        pausedAtOpenRef.current = true;
        onOpened && onOpened();
      }, openTime * 1000);
    } else {
      action.paused = false;
      action.play();

      finishTimerRef.current = setTimeout(() => {
        pausedAtOpenRef.current = false;
        onClosed && onClosed();
      }, (duration - action.time) * 1000);
    }

    return clearTimers;
  }, [open]);

  return (
    <group ref={group} position={[0, -2.7, -3]} scale={[1.6, 1.6, 1.6]}>
      <primitive object={gltf.scene} />
    </group>
  );
}

useGLTF.preload("/models/scifi_door/scene.gltf");
