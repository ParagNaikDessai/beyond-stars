import { useRef, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";

interface CameraRigProps {
  phase: "journey" | "transition" | "solar";
  activeTargetRef: React.RefObject<THREE.Group>;
  activeSize: number;
  onTransitionEnd?: () => void;
}

const SOLAR_POS = { pos: [0, 20, 60], look: [0, 0, 0] };

export default function CameraRig({ phase, activeTargetRef, activeSize, onTransitionEnd }: CameraRigProps) {
  // Current animated positions
  const currentCamPos = useRef(new THREE.Vector3(13.2, 0.8, 5));
  const currentLookAt = useRef(new THREE.Vector3(12, -0.1, 0));
  
  // Target positions (where the camera should go in journey mode)
  const targetCamPos = useRef(new THREE.Vector3(13.2, 0.8, 5));
  const targetLookAt = useRef(new THREE.Vector3(12, -0.1, 0));
  
  const enabled = useRef(true);

  // We keep a local vector to read world positions
  const worldPos = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (phase === "transition") {
      enabled.current = true;
      gsap.to(currentCamPos.current, {
        x: SOLAR_POS.pos[0], y: SOLAR_POS.pos[1], z: SOLAR_POS.pos[2],
        duration: 4.5,
        ease: "power2.inOut",
        onComplete: () => {
          enabled.current = false; // Let OrbitControls take over
          onTransitionEnd?.();
        },
      });
      gsap.to(currentLookAt.current, {
        x: SOLAR_POS.look[0], y: SOLAR_POS.look[1], z: SOLAR_POS.look[2],
        duration: 4.5,
        ease: "power2.inOut",
      });
    } else if (phase === "journey") {
      enabled.current = true;
      
      // Update the target vectors immediately when activeTargetRef changes
      setTimeout(() => {
        if (!activeTargetRef.current) return;
        activeTargetRef.current.getWorldPosition(worldPos);
        
        targetLookAt.current.set(worldPos.x, worldPos.y - 0.1, worldPos.z);
        targetCamPos.current.set(
          worldPos.x + activeSize * 1.5 + 0.5,
          worldPos.y + activeSize * 0.4 + 0.5,
          worldPos.z + activeSize * 2.5 + 1.5
        );
      }, 50);
    }
  }, [phase, activeTargetRef, activeSize, onTransitionEnd, worldPos]);

  useFrame((state, delta) => {
    if (!enabled.current) return;

    // Smoothly interpolate towards target positions in journey mode
    if (phase === "journey") {
      const dampFactor = 1 - Math.exp(-3 * delta); // Frame-rate independent smooth lerp
      currentCamPos.current.lerp(targetCamPos.current, dampFactor);
      currentLookAt.current.lerp(targetLookAt.current, dampFactor);
    }

    const mx = state.pointer.x * 0.12;
    const my = state.pointer.y * 0.08;

    state.camera.position.set(
      currentCamPos.current.x + (phase === "journey" ? mx : 0),
      currentCamPos.current.y + (phase === "journey" ? my : 0),
      currentCamPos.current.z
    );

    state.camera.lookAt(currentLookAt.current);
  });

  return null;
}
