// src/components/MachineAsset.jsx
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF, Text } from "@react-three/drei";

function ProceduralWindTurbine({ telemetry = "", status = "NORMAL" }) {
  const rotorRef = useRef();

  useFrame((_, delta) => {
    if (!rotorRef.current) return;

    const rpmMatch = telemetry?.match(/RPM:\s*(\d+)/i);
    const rpm = rpmMatch ? Number(rpmMatch[1]) : 18;
    const speed = status === "NORMAL" ? (rpm / 18) * 1.4 : 0.08;

    rotorRef.current.rotation.z -= delta * speed;
  });

  const bladeAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];

  return (
    <group>
      {/* Pondasi bawah */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.9, 1.15, 0.4, 24]} />
        <meshStandardMaterial
          color="#334155"
          roughness={0.75}
          metalness={0.2}
        />
      </mesh>

      {/* Tiang utama (tetap diam) */}
      <mesh position={[0, 4.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.48, 8, 24]} />
        <meshStandardMaterial
          color="#e2e8f0"
          roughness={0.45}
          metalness={0.15}
        />
      </mesh>

      {/* Nacelle / rumah generator di puncak tiang (tetap diam) */}
      <mesh position={[0, 8.25, 0.25]} castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.85, 1.8]} />
        <meshStandardMaterial
          color="#cbd5e1"
          roughness={0.4}
          metalness={0.25}
        />
      </mesh>

      {/* Rotor (hub + 3 baling-baling) yang berputar */}
      <group ref={rotorRef} position={[0, 8.25, 1.25]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.36, 0.9, 24]} />
          <meshStandardMaterial
            color="#f97316"
            roughness={0.35}
            metalness={0.2}
          />
        </mesh>

        {bladeAngles.map((angle, idx) => (
          <group key={idx} rotation={[0, 0, angle]}>
            <mesh position={[0, 2.35, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.28, 4.3, 0.08]} />
              <meshStandardMaterial
                color="#f8fafc"
                roughness={0.35}
                metalness={0.1}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function ProceduralGenerator({ status = "NORMAL" }) {
  const fanRef = useRef();

  useFrame((_, delta) => {
    if (!fanRef.current) return;
    const speed = status === "NORMAL" ? 9 : 0.4;
    fanRef.current.rotation.z -= delta * speed;
  });

  const finOffsets = [-1.1, -0.66, -0.22, 0.22, 0.66, 1.1];

  return (
    <group>
      {/* Base frame / skid baja */}
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.36, 4.2]} />
        <meshStandardMaterial
          color="#1e293b"
          roughness={0.65}
          metalness={0.5}
        />
      </mesh>

      {/* Kaki penyangga bodi generator */}
      {[-1.1, 1.1].map((zPos, i) => (
        <mesh key={i} position={[0, 0.65, zPos]} castShadow receiveShadow>
          <boxGeometry args={[1.7, 0.65, 0.35]} />
          <meshStandardMaterial
            color="#334155"
            roughness={0.6}
            metalness={0.45}
          />
        </mesh>
      ))}

      {/* Bodi utama silinder generator */}
      <mesh
        position={[0, 1.55, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.92, 0.92, 3.1, 28]} />
        <meshStandardMaterial
          color="#2563eb"
          roughness={0.38}
          metalness={0.45}
        />
      </mesh>

      {/* Sirip pendingin (cooling fins) */}
      {finOffsets.map((zOff, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[-0.95, 1.55, zOff]} castShadow>
            <boxGeometry args={[0.14, 1.15, 0.14]} />
            <meshStandardMaterial
              color="#1d4ed8"
              roughness={0.45}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0.95, 1.55, zOff]} castShadow>
            <boxGeometry args={[0.14, 1.15, 0.14]} />
            <meshStandardMaterial
              color="#1d4ed8"
              roughness={0.45}
              metalness={0.5}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Terminal box di atas bodi */}
      <mesh position={[0, 2.58, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 0.45, 0.95]} />
        <meshStandardMaterial
          color="#f59e0b"
          roughness={0.4}
          metalness={0.25}
        />
      </mesh>

      {/* Cover kipas pendingin belakang + bilah kipas berputar */}
      <group position={[0, 1.55, -1.68]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.82, 0.82, 0.25, 24]} />
          <meshStandardMaterial
            color="#475569"
            roughness={0.5}
            metalness={0.5}
          />
        </mesh>

        <group ref={fanRef} position={[0, 0, -0.15]}>
          {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((ang, i) => (
            <mesh key={i} rotation={[0, 0, ang]} position={[0, 0.35, 0]}>
              <boxGeometry args={[0.14, 0.65, 0.04]} />
              <meshStandardMaterial
                color="#e2e8f0"
                roughness={0.4}
                metalness={0.3}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Lampu indikator status */}
      <mesh position={[0, 2.86, -0.2]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial
          color={status === "NORMAL" ? "#22c55e" : "#ef4444"}
          emissive={status === "NORMAL" ? "#22c55e" : "#ef4444"}
          emissiveIntensity={1.5}
        />
      </mesh>
    </group>
  );
}

function ProceduralTower({ status = "NORMAL" }) {
  const beaconRef = useRef();

  useFrame(({ clock }) => {
    if (!beaconRef.current?.material) return;
    const pulse =
      status === "NORMAL"
        ? 1.1 + Math.sin(clock.getElapsedTime() * 3) * 0.7
        : 2.2;
    beaconRef.current.material.emissiveIntensity = pulse;
  });

  const legCorners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];

  const tierHeights = [1.8, 3.6, 5.4, 7.2, 9.0];

  return (
    <group>
      {/* 4 Pondasi kaki menara */}
      {legCorners.map(([sx, sz], i) => (
        <mesh
          key={`foot-${i}`}
          position={[sx * 1.45, 0.2, sz * 1.45]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.55, 0.4, 0.55]} />
          <meshStandardMaterial
            color="#334155"
            roughness={0.75}
            metalness={0.3}
          />
        </mesh>
      ))}

      {/* 4 Tiang utama (main legs) dari bawah ke puncak */}
      {legCorners.map(([sx, sz], i) => {
        const bottomX = sx * 1.4;
        const bottomZ = sz * 1.4;
        const topX = sx * 0.32;
        const topZ = sz * 0.32;
        const height = 9.0;

        const start = new THREE.Vector3(bottomX, 0.35, bottomZ);
        const end = new THREE.Vector3(topX, 0.35 + height, topZ);
        const mid = new THREE.Vector3()
          .addVectors(start, end)
          .multiplyScalar(0.5);
        const dir = new THREE.Vector3().subVectors(end, start);
        const length = dir.length();

        const quat = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          dir.clone().normalize(),
        );

        return (
          <mesh
            key={`leg-${i}`}
            position={mid}
            quaternion={quat}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.09, 0.13, length, 8]} />
            <meshStandardMaterial
              color="#94a3b8"
              roughness={0.42}
              metalness={0.72}
            />
          </mesh>
        );
      })}

      {/* Bracing horizontal & diagonal antar-tingkat */}
      {tierHeights.map((yLevel, idx) => {
        const t = yLevel / 9.0;
        const halfSpan = THREE.MathUtils.lerp(1.4, 0.32, t);
        const yPos = 0.35 + yLevel;

        return (
          <group key={`tier-${idx}`}>
            <mesh position={[0, yPos, halfSpan]} castShadow>
              <boxGeometry args={[halfSpan * 2, 0.11, 0.11]} />
              <meshStandardMaterial
                color="#64748b"
                roughness={0.45}
                metalness={0.7}
              />
            </mesh>
            <mesh position={[0, yPos, -halfSpan]} castShadow>
              <boxGeometry args={[halfSpan * 2, 0.11, 0.11]} />
              <meshStandardMaterial
                color="#64748b"
                roughness={0.45}
                metalness={0.7}
              />
            </mesh>

            <mesh position={[-halfSpan, yPos, 0]} castShadow>
              <boxGeometry args={[0.11, 0.11, halfSpan * 2]} />
              <meshStandardMaterial
                color="#64748b"
                roughness={0.45}
                metalness={0.7}
              />
            </mesh>
            <mesh position={[halfSpan, yPos, 0]} castShadow>
              <boxGeometry args={[0.11, 0.11, halfSpan * 2]} />
              <meshStandardMaterial
                color="#64748b"
                roughness={0.45}
                metalness={0.7}
              />
            </mesh>

            <mesh
              position={[0, yPos - 0.9, halfSpan * 0.96]}
              rotation={[0, 0, Math.PI / 4]}
              castShadow
            >
              <boxGeometry args={[1.65, 0.07, 0.07]} />
              <meshStandardMaterial
                color="#475569"
                roughness={0.5}
                metalness={0.65}
              />
            </mesh>
            <mesh
              position={[0, yPos - 0.9, -halfSpan * 0.96]}
              rotation={[0, 0, -Math.PI / 4]}
              castShadow
            >
              <boxGeometry args={[1.65, 0.07, 0.07]} />
              <meshStandardMaterial
                color="#475569"
                roughness={0.5}
                metalness={0.65}
              />
            </mesh>
          </group>
        );
      })}

      {/* 2 Cross-arm (palang kabel transmisi) di bagian atas */}
      {[7.1, 8.5].map((armY, idx) => {
        const armWidth = idx === 0 ? 4.4 : 3.2;
        return (
          <group key={`arm-${idx}`} position={[0, armY, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[armWidth, 0.18, 0.24]} />
              <meshStandardMaterial
                color="#94a3b8"
                roughness={0.4}
                metalness={0.75}
              />
            </mesh>

            {[-armWidth * 0.45, 0, armWidth * 0.45].map((xOff, i) => (
              <group key={i} position={[xOff, -0.32, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.11, 0.14, 0.45, 12]} />
                  <meshStandardMaterial
                    color="#38bdf8"
                    roughness={0.25}
                    metalness={0.15}
                  />
                </mesh>
                <mesh position={[0, -0.32, 0]}>
                  <sphereGeometry args={[0.09, 12, 12]} />
                  <meshStandardMaterial
                    color="#f59e0b"
                    emissive="#f59e0b"
                    emissiveIntensity={0.8}
                  />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}

      {/* Tiang puncak & lampu beacon merah */}
      <mesh position={[0, 9.85, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.1, 1.1, 10]} />
        <meshStandardMaterial
          color="#94a3b8"
          roughness={0.4}
          metalness={0.75}
        />
      </mesh>
      <mesh ref={beaconRef} position={[0, 10.48, 0]}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={1.5}
        />
      </mesh>
    </group>
  );
}

function GlbModel({ modelPath, scale }) {
  const { scene } = useGLTF(modelPath);
  const modelRef = useRef();
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    if (!modelRef.current) return;

    modelRef.current.position.set(0, 0, 0);
    modelRef.current.rotation.set(0, 0, 0);
    modelRef.current.scale.set(1, 1, 1);
    modelRef.current.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(modelRef.current);
    if (!box.isEmpty()) {
      const center = new THREE.Vector3();
      box.getCenter(center);
      modelRef.current.position.set(
        -center.x * scale,
        -box.min.y * scale,
        -center.z * scale,
      );
      modelRef.current.scale.setScalar(scale);
    }
  }, [clonedScene, scale]);

  return (
    <group ref={modelRef}>
      <primitive object={clonedScene} castShadow receiveShadow />
    </group>
  );
}

export function MachineAsset({
  modelPath,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  panelHeight = 4.5,
  label = "UNIT PEMBANGKIT",
  status = "NORMAL",
  telemetry = "20 kV | 50 Hz",
}) {
  const isTurbine = modelPath?.includes("turbine");
  const isGenerator = modelPath?.includes("generator");
  const isTower = modelPath?.includes("tower");

  const turbineTopY = 12.6 * scale;
  const generatorTopY = 3.1 * scale;
  const towerTopY = 10.7 * scale;

  const computedPanelHeight = isTurbine
    ? turbineTopY + 1.4
    : isGenerator
      ? generatorTopY + 1.1
      : isTower
        ? towerTopY + 1.2
        : panelHeight;

  return (
    <group position={position} rotation={rotation}>
      {isTurbine ? (
        <group scale={scale}>
          <ProceduralWindTurbine telemetry={telemetry} status={status} />
        </group>
      ) : isGenerator ? (
        <group scale={scale}>
          <ProceduralGenerator status={status} />
        </group>
      ) : isTower ? (
        <group scale={scale}>
          <ProceduralTower status={status} />
        </group>
      ) : (
        <GlbModel modelPath={modelPath} scale={scale} />
      )}

      <group position={[0, computedPanelHeight, 0]}>
        <mesh position={[0, 0, -0.05]}>
          <planeGeometry args={[5.2, 1.85]} />
          <meshBasicMaterial color="#0b132b" transparent opacity={0.85} />
        </mesh>

        <Text
          position={[0, 0.5, 0]}
          fontSize={0.34}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>

        <Text
          position={[0, 0.03, 0]}
          fontSize={0.24}
          color="#90e0ef"
          anchorX="center"
          anchorY="middle"
        >
          {telemetry}
        </Text>

        <Text
          position={[0, -0.45, 0]}
          fontSize={0.26}
          color={status === "NORMAL" ? "#2ecc71" : "#e74c3c"}
          anchorX="center"
          anchorY="middle"
        >
          STATUS: {status}
        </Text>
      </group>
    </group>
  );
}
