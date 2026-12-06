// src/components/SunsetMountains.jsx
import React, { useMemo } from "react";
import * as THREE from "three";

export function SunsetMountains({
  radius = 58,
  mountainCount = 26,
  baseY = -0.2,
}) {
  const peaks = useMemo(() => {
    const items = [];
    // Rentang sudut melingkar di bagian belakang & samping (hindari menutupi kamera depan)
    const startAngle = Math.PI * 0.85;
    const endAngle = Math.PI * 2.15;

    for (let i = 0; i < mountainCount; i++) {
      const t = i / (mountainCount - 1);
      const angle = THREE.MathUtils.lerp(startAngle, endAngle, t);

      // Variasi deterministik (biar stabil antar render, nggak berubah-ubah)
      const wave1 = Math.sin(i * 1.73) * 0.5 + 0.5;
      const wave2 = Math.cos(i * 2.91) * 0.5 + 0.5;

      const r = radius + (wave2 - 0.5) * 10;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      const peakRadius = 11 + wave1 * 12;
      const peakHeight = 4.5 + wave2 * 7.5;
      const rotY = i * 0.65;

      // Warna low-poly twilight/sunset yang kalem biar kontras sama aset & langit
      const palette = ["#38324b", "#453957", "#2f3548", "#4e3d59"];
      const color = palette[i % palette.length];

      items.push({
        key: i,
        position: [x, baseY + peakHeight * 0.45, z],
        rotation: [0, rotY, 0],
        args: [peakRadius, peakHeight, 6], // 6 sisi = look low-poly tegas
        color,
      });
    }

    return items;
  }, [radius, mountainCount, baseY]);

  return (
    <group name="sunset-mountains">
      {peaks.map((peak) => (
        <mesh
          key={peak.key}
          position={peak.position}
          rotation={peak.rotation}
          receiveShadow
        >
          <coneGeometry args={peak.args} />
          <meshStandardMaterial
            color={peak.color}
            roughness={0.88}
            metalness={0.05}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}
