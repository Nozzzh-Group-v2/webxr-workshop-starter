// src/components/PowerLines.jsx
import React, { useMemo } from "react";
import * as THREE from "three";

function createSagCable(start, mid, end, radius = 0.045, tubularSegments = 36) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(...start),
    new THREE.Vector3(...mid),
    new THREE.Vector3(...end),
  ]);
  return new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false);
}

export function PowerLines() {
  const geometries = useMemo(() => {
    const cables = [];

    // 1. Kabel penghubung Turbin #01 -> Generator #02 (2 jalur)
    cables.push(
      createSagCable(
        [-9.8, 1.2, -1.8],
        [-4.6, 0.35, 0.2],
        [-0.9, 1.4, 1.2],
        0.04,
      ),
    );
    cables.push(
      createSagCable(
        [-9.8, 0.8, -1.5],
        [-4.6, 0.2, 0.5],
        [-0.9, 1.0, 1.5],
        0.04,
      ),
    );

    // 2. Kabel utama Generator #02 -> Menara Transmisi (3 jalur fasa)
    const phaseOffsets = [-0.45, 0, 0.45];
    phaseOffsets.forEach((zOff, idx) => {
      cables.push(
        createSagCable(
          [1.9, 2.3 + idx * 0.18, 1.3 + zOff * 0.7],
          [6.4, 1.4 + idx * 0.2, 0.1 + zOff * 0.85],
          [10.3, 3.4 + idx * 0.55, -1.9 + zOff * 0.9],
          0.045,
        ),
      );
    });

    return cables;
  }, []);

  return (
    <group name="power-lines">
      {geometries.map((geo, i) => (
        <mesh key={i} geometry={geo} castShadow>
          <meshStandardMaterial
            color="#1e293b"
            roughness={0.55}
            metalness={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}
