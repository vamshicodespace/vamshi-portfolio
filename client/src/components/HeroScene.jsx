import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function BotanicalSculpture({ accentColor = '#1E5631', softColor = '#8FB299' }) {
  const groupRef = useRef(null);
  const ringRef = useRef(null);

  const wireGeo = useMemo(() => new THREE.IcosahedronGeometry(1.38, 1), []);
  const coreGeo = useMemo(() => new THREE.OctahedronGeometry(0.86, 0), []);
  const ringGeo = useMemo(() => new THREE.TorusGeometry(1.78, 0.014, 12, 96), []);

  useEffect(() => {
    return () => {
      wireGeo.dispose();
      coreGeo.dispose();
      ringGeo.dispose();
    };
  }, [wireGeo, coreGeo, ringGeo]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.14;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        state.pointer.y * 0.22 + Math.sin(t * 0.4) * 0.08,
        0.05
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        -state.pointer.x * 0.12,
        0.05
      );
      groupRef.current.position.y = Math.sin(t * 0.65) * 0.09;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.1;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={coreGeo}>
        <meshStandardMaterial
          color={softColor}
          roughness={0.35}
          metalness={0.08}
          transparent
          opacity={0.28}
        />
      </mesh>
      <mesh geometry={wireGeo}>
        <meshBasicMaterial color={accentColor} wireframe transparent opacity={0.22} />
      </mesh>
      <mesh ref={ringRef} geometry={ringGeo} rotation={[Math.PI * 0.36, Math.PI * 0.12, 0]}>
        <meshBasicMaterial color={accentColor} transparent opacity={0.32} />
      </mesh>
    </group>
  );
}

export default function HeroScene({ accentColor = '#1E5631' }) {
  const [canRender, setCanRender] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reducedMotion) return;

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (gl) setCanRender(true);
    } catch {
      setCanRender(false);
    }
  }, []);

  if (!canRender) {
    return (
      <div
        aria-hidden="true"
        className="h-full w-full rounded-full border border-accent/15 bg-gradient-to-br from-sage/70 via-transparent to-accent/5"
      />
    );
  }

  return (
    <div aria-hidden="true" className="h-full w-full">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.2], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 5, 4]} intensity={1.1} />
        <BotanicalSculpture accentColor={accentColor} />
      </Canvas>
    </div>
  );
}
