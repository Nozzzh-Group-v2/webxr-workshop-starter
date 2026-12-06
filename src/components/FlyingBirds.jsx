import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

function Bird({ index, total, radius = 34, height = 16, speed = 0.14 }) {
  const groupRef = useRef();
  const leftWingRef = useRef();
  const rightWingRef = useRef();

  const phaseOffset = useMemo(
    () => (index / total) * Math.PI * 2,
    [index, total],
  );
  const localHeight = useMemo(
    () => height + Math.sin(index * 1.9) * 2.5,
    [height, index],
  );
  const localRadius = useMemo(
    () => radius + Math.cos(index * 2.3) * 3.5,
    [radius, index],
  );
  const flapSpeed = useMemo(() => 7.5 + (index % 4) * 0.9, [index]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const angle = t * speed + phaseOffset;

    if (groupRef.current) {
      // Orbit melingkar/melengkung di langit sekitar area pembangkit
      const x = Math.cos(angle) * localRadius;
      const z = Math.sin(angle) * localRadius * 0.65 - 8;
      const y = localHeight + Math.sin(t * 1.4 + index) * 0.6;

      groupRef.current.position.set(x, y, z);

      // Arah hadap burung mengikuti tangen gerak orbit
      const nextAngle = angle + 0.05;
      const nextX = Math.cos(nextAngle) * localRadius;
      const nextZ = Math.sin(nextAngle) * localRadius * 0.65 - 8;
      groupRef.current.rotation.y = Math.atan2(nextX - x, nextZ - z);
    }

    // Kepakan sayap kiri & kanan
    const flap = Math.sin(t * flapSpeed + index * 0.7) * 0.55;
    if (leftWingRef.current) leftWingRef.current.rotation.z = flap;
    if (rightWingRef.current) rightWingRef.current.rotation.z = -flap;
  });

  return (
    <group ref={groupRef}>
      {/* Badan kecil */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.09, 0.45, 5]} />
        <meshStandardMaterial color="#1e1b2e" roughness={0.8} flatShading />
      </mesh>

      {/* Sayap kiri */}
      <group ref={leftWingRef} position={[0.05, 0.02, 0]}>
        <mesh position={[0.28, 0, 0]} scale={[1, 0.15, 0.45]}>
          <boxGeometry args={[0.56, 0.08, 0.35]} />
          <meshStandardMaterial color="#1e1b2e" roughness={0.8} flatShading />
        </mesh>
      </group>

      {/* Sayap kanan */}
      <group ref={rightWingRef} position={[-0.05, 0.02, 0]}>
        <mesh position={[-0.28, 0, 0]} scale={[1, 0.15, 0.45]}>
          <boxGeometry args={[0.56, 0.08, 0.35]} />
          <meshStandardMaterial color="#1e1b2e" roughness={0.8} flatShading />
        </mesh>
      </group>
    </group>
  );
}

export function FlyingBirds({
  count = 9,
  radius = 34,
  height = 16,
  speed = 0.14,
}) {
  const birds = useMemo(
    () => Array.from({ length: count }, (_, i) => i),
    [count],
  );

  return (
    <group name="flying-birds">
      {birds.map((idx) => (
        <Bird
          key={idx}
          index={idx}
          total={count}
          radius={radius}
          height={height}
          speed={speed}
        />
      ))}
    </group>
  );
}
