import React from "react";
import { Environment, Lightformer } from "@react-three/drei";

export function Lighting() {
  return (
    <>
      <ambientLight intensity={0.45} color="#7c8bb5" />
      <hemisphereLight args={["#ffad7a", "#262f45", 0.5]} />

      <directionalLight
        position={[32, 16, -14]}
        intensity={2.2}
        color="#ff9e5e"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={100}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={35}
        shadow-camera-bottom={-35}
      />

      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#ffb07c"
          scale={[30, 8, 1]}
          position={[0, 12, -25]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={0.8}
          color="#6d7fb0"
          scale={20}
          position={[0, 25, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </Environment>
    </>
  );
}
