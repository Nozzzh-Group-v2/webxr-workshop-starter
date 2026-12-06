import React, { Suspense, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { createXRStore, XR, XROrigin } from "@react-three/xr";
import { PowerPlantArea } from "./PowerPlantArea";
import { Lighting } from "./Lighting";
import { MachineAsset } from "./MachineAsset";
import { VRControllerDisplay } from "./VRControllerManager";
import { BackgroundMusic } from "./BackgroundMusic";

const INITIAL_CAMERA_POS = [0, 8.5, 24];
const INITIAL_TARGET = [0, 5.5, -1];

const store = createXRStore({
  requiredFeatures: ["local-floor"],
  optionalFeatures: ["bounded-floor", "hand-tracking"],
  controller: VRControllerDisplay,
  hand: true,
});

function SunsetMountains({ radius = 56, mountainCount = 28, baseY = -0.2 }) {
  const peaks = useMemo(() => {
    const items = [];
    const startAngle = Math.PI * 0.85;
    const endAngle = Math.PI * 2.15;
    const palette = ["#38324b", "#453957", "#2f3548", "#4e3d59"];

    for (let i = 0; i < mountainCount; i++) {
      const t = i / (mountainCount - 1);
      const angle = THREE.MathUtils.lerp(startAngle, endAngle, t);

      const wave1 = Math.sin(i * 1.73) * 0.5 + 0.5;
      const wave2 = Math.cos(i * 2.91) * 0.5 + 0.5;

      const r = radius + (wave2 - 0.5) * 10;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;

      const peakRadius = 11 + wave1 * 12;
      const peakHeight = 4.5 + wave2 * 7.5;

      items.push({
        key: i,
        position: [x, baseY + peakHeight * 0.45, z],
        rotation: [0, i * 0.65, 0],
        args: [peakRadius, peakHeight, 6],
        color: palette[i % palette.length],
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

function Bird({ index, total, radius = 34, height = 17, speed = 0.14 }) {
  const groupRef = useRef();
  const leftWingRef = useRef();
  const rightWingRef = useRef();

  const phaseOffset = useMemo(
    () => (index / total) * Math.PI * 2,
    [index, total],
  );
  const localHeight = useMemo(
    () => height + Math.sin(index * 1.9) * 2.2,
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
      const x = Math.cos(angle) * localRadius;
      const z = Math.sin(angle) * localRadius * 0.65 - 8;
      const y = localHeight + Math.sin(t * 1.4 + index) * 0.6;

      groupRef.current.position.set(x, y, z);

      const nextAngle = angle + 0.05;
      const nextX = Math.cos(nextAngle) * localRadius;
      const nextZ = Math.sin(nextAngle) * localRadius * 0.65 - 8;
      groupRef.current.rotation.y = Math.atan2(nextX - x, nextZ - z);
    }

    const flap = Math.sin(t * flapSpeed + index * 0.7) * 0.55;
    if (leftWingRef.current) leftWingRef.current.rotation.z = flap;
    if (rightWingRef.current) rightWingRef.current.rotation.z = -flap;
  });

  return (
    <group ref={groupRef}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.09, 0.45, 5]} />
        <meshStandardMaterial color="#1e1b2e" roughness={0.8} flatShading />
      </mesh>

      <group ref={leftWingRef} position={[0.05, 0.02, 0]}>
        <mesh position={[0.28, 0, 0]} scale={[1, 0.15, 0.45]}>
          <boxGeometry args={[0.56, 0.08, 0.35]} />
          <meshStandardMaterial color="#1e1b2e" roughness={0.8} flatShading />
        </mesh>
      </group>

      <group ref={rightWingRef} position={[-0.05, 0.02, 0]}>
        <mesh position={[-0.28, 0, 0]} scale={[1, 0.15, 0.45]}>
          <boxGeometry args={[0.56, 0.08, 0.35]} />
          <meshStandardMaterial color="#1e1b2e" roughness={0.8} flatShading />
        </mesh>
      </group>
    </group>
  );
}

function FlyingBirds({ count = 9, radius = 34, height = 17, speed = 0.14 }) {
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

function createSagCable(start, mid, end, radius = 0.045, tubularSegments = 36) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(...start),
    new THREE.Vector3(...mid),
    new THREE.Vector3(...end),
  ]);
  return new THREE.TubeGeometry(curve, tubularSegments, radius, 8, false);
}

function PowerLines() {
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

export default function Experience() {
  const controlsRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleToggleAudio = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleResetView = () => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    controls.object.position.set(...INITIAL_CAMERA_POS);
    controls.target.set(...INITIAL_TARGET);
    controls.update();
  };

  return (
    <>
      {/* BACKSOUND */}
      <BackgroundMusic
        src={`${import.meta.env.BASE_URL}audio/backsound.mp3`}
        volume={0.35}
        isPlaying={isPlaying}
        onPlayingChange={setIsPlaying}
      />

      {/* Control Bar Terpadu Pojok Kanan Bawah */}
      <div
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          zIndex: 40,
          display: "flex",
          alignItems: "center",
          gap: "10px",
        }}
      >
        <button
          onClick={handleResetView}
          style={{
            padding: "10px 14px",
            borderRadius: "999px",
            border: "1px solid rgba(255, 255, 255, 0.18)",
            backgroundColor: "rgba(15, 23, 42, 0.82)",
            color: "#f8fafc",
            fontSize: "12px",
            fontWeight: 600,
            cursor: "pointer",
            backdropFilter: "blur(8px)",
          }}
        >
          ↺ Reset View
        </button>

        <button
          onClick={handleToggleAudio}
          style={{
            padding: "10px 14px",
            borderRadius: "999px",
            border: "1px solid rgba(255, 255, 255, 0.18)",
            backgroundColor: "rgba(15, 23, 42, 0.82)",
            color: "#f8fafc",
            fontSize: "12px",
            fontWeight: 600,
            cursor: "pointer",
            backdropFilter: "blur(8px)",
          }}
        >
          {isPlaying ? "🔊 Backsound ON" : "🔇 Backsound OFF"}
        </button>
      </div>

      <Canvas
        camera={{ position: INITIAL_CAMERA_POS, fov: 55 }}
        shadows
        style={{ width: "100vw", height: "100vh", background: "#5c4769" }}
      >
        <XR store={store}>
          <XROrigin position={[0, 0, 14]} />

          <Lighting />
          <ambientLight intensity={0.4} />
          <SunsetMountains radius={56} mountainCount={28} />
          <PowerPlantArea />

          <Suspense fallback={null}>
            {/* TURBIN #01 - Sisi Kiri */}
            <MachineAsset
              modelPath="turbine"
              position={[-11, 0, -2]}
              scale={1.35}
              label="TURBIN #01"
              telemetry="MW: 2.4 MW | RPM: 18"
              status="NORMAL"
            />

            {/* GENERATOR #02 - Area Tengah Depan */}
            <MachineAsset
              modelPath="generator"
              position={[0.5, 0, 1.5]}
              scale={1.85}
              label="GENERATOR #02"
              telemetry="TEMP: 68°C | LOAD: 82%"
              status="NORMAL"
            />

            {/* MENARA TRANSMISI - Sisi Kanan */}
            <MachineAsset
              modelPath="tower"
              position={[11.5, 0, -2]}
              scale={1.15}
              label="MENARA TRANSMISI"
              telemetry="LINE: 150 kV | ACTIVE"
              status="NORMAL"
            />

            <FlyingBirds count={9} radius={34} height={17} speed={0.14} />
            <PowerLines />
          </Suspense>

          <OrbitControls
            ref={controlsRef}
            makeDefault
            target={INITIAL_TARGET}
            maxPolarAngle={Math.PI / 2 - 0.05}
            minDistance={6}
            maxDistance={65}
          />
        </XR>
      </Canvas>
    </>
  );
}
