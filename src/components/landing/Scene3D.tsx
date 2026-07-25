import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial, Environment, Sparkles } from "@react-three/drei";
import * as THREE from "three";

function FloatingCard({
  position,
  rotation,
  color,
  width = 1.4,
  height = 0.8,
  delay = 0,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  width?: number;
  height?: number;
  delay?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const t = useRef(delay);

  useFrame((_, delta) => {
    t.current += delta * 0.3;
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(t.current) * 0.08;
    }
  });

  return (
    <mesh ref={meshRef} position={position} rotation={rotation ?? [0, 0, 0]} castShadow>
      <boxGeometry args={[width, height, 0.04]} />
      <meshStandardMaterial
        color={color}
        roughness={0.15}
        metalness={0.1}
        transparent
        opacity={0.92}
        envMapIntensity={0.6}
      />
    </mesh>
  );
}

function GlassOrb({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.1;
    }
  });
  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.5}>
      <mesh ref={meshRef} position={position} scale={scale}>
        <sphereGeometry args={[0.7, 64, 64]} />
        <MeshTransmissionMaterial
          backside
          samples={4}
          thickness={0.5}
          roughness={0.02}
          transmission={0.97}
          ior={1.5}
          chromaticAberration={0.04}
          color="#ffffff"
          attenuationColor="#a0c4ff"
          attenuationDistance={0.8}
        />
      </mesh>
    </Float>
  );
}

function ConnectionLine({
  start,
  end,
}: {
  start: [number, number, number];
  end: [number, number, number];
}) {
  const ref = useRef<THREE.Mesh>(null);
  const points = useMemo(
    () => [new THREE.Vector3(...start), new THREE.Vector3(...end)],
    [start, end],
  );
  const lineGeometry = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints(points);
    return g;
  }, [points]);

  useFrame((state) => {
    if (ref.current) {
      const mat = ref.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.15 + Math.sin(state.clock.elapsedTime * 1.5) * 0.08;
    }
  });

  return (
    <lineSegments ref={ref} geometry={lineGeometry}>
      <lineBasicMaterial color="#6366f1" transparent opacity={0.2} />
    </lineSegments>
  );
}

function ParticleField() {
  const count = 120;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 5 - 3;
    }
    return arr;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial color="#4a5568" size={0.025} transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.12;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.05) * 0.04;
    }
  });

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 8, 5]} intensity={1.5} color="#ffffff" castShadow />
      <pointLight position={[-4, 3, 2]} intensity={1.2} color="#6366f1" />
      <pointLight position={[4, -2, 1]} intensity={0.8} color="#22d3ee" />
      <pointLight position={[0, 5, -2]} intensity={0.5} color="#a78bfa" />

      <Environment preset="night" />

      <ParticleField />
      <Sparkles count={40} scale={8} size={1.2} speed={0.3} color="#818cf8" />

      <group ref={groupRef}>
        {/* Glass orb — center focal point */}
        <GlassOrb position={[0, 0.2, 0]} scale={1.1} />

        {/* Chat card */}
        <FloatingCard
          position={[-2.2, 0.6, -0.5]}
          rotation={[0, 0.2, -0.04]}
          color="#1a1a2e"
          width={1.8}
          height={1.0}
          delay={0}
        />
        {/* Task card */}
        <FloatingCard
          position={[2.1, 0.3, -0.3]}
          rotation={[0, -0.15, 0.03]}
          color="#0d1117"
          width={1.5}
          height={0.9}
          delay={1.2}
        />
        {/* Board column */}
        <FloatingCard
          position={[-0.4, -1.4, -1]}
          rotation={[0.05, 0.1, 0]}
          color="#111827"
          width={1.2}
          height={1.6}
          delay={2.1}
        />
        {/* Decision card */}
        <FloatingCard
          position={[1.5, 1.5, -1.2]}
          rotation={[0, -0.2, 0.06]}
          color="#1e1b2e"
          width={1.4}
          height={0.6}
          delay={0.8}
        />
        {/* Activity card */}
        <FloatingCard
          position={[-1.6, -1.2, -0.8]}
          rotation={[0.03, 0.25, -0.02]}
          color="#0a0f1a"
          width={1.2}
          height={0.8}
          delay={1.7}
        />

        {/* Connection lines */}
        <ConnectionLine start={[-2.2, 0.6, -0.5]} end={[0, 0.2, 0]} />
        <ConnectionLine start={[2.1, 0.3, -0.3]} end={[0, 0.2, 0]} />
        <ConnectionLine start={[-0.4, -1.4, -1]} end={[0, 0.2, 0]} />
        <ConnectionLine start={[1.5, 1.5, -1.2]} end={[0, 0.2, 0]} />
      </group>
    </>
  );
}

export function Scene3D() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      dpr={[1, 1.5]}
      style={{ background: "transparent" }}
    >
      <Scene />
    </Canvas>
  );
}
