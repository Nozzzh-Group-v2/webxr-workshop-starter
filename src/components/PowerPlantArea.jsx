import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

function SunsetSky() {
  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color("#222647") },
        midColor: { value: new THREE.Color("#734f7a") },
        bottomColor: { value: new THREE.Color("#e69b73") },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          float t1 = smoothstep(-0.05, 0.25, h);
          float t2 = smoothstep(0.22, 0.75, h);
          vec3 col = mix(bottomColor, midColor, t1);
          col = mix(col, topColor, t2);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      skyMaterial.dispose();
    };
  }, [skyMaterial]);

  return (
    <mesh material={skyMaterial} scale={[180, 180, 180]}>
      <sphereGeometry args={[1, 32, 24]} />
    </mesh>
  );
}

export function PowerPlantArea() {
  return (
    <group>
      <SunsetSky />
      <fog attach="fog" args={["#5c4769", 30, 115]} />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        position={[0, -0.02, 0]}
      >
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial
          color="#1f293d"
          roughness={0.85}
          metalness={0.1}
        />
      </mesh>

      <gridHelper
        args={[100, 50, "#5c7699", "#2b3952"]}
        position={[0, 0.01, 0]}
      />

      <mesh
        position={[0, 0.03, -4]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[28, 18]} />
        <meshStandardMaterial
          color="#2c3a4f"
          roughness={0.9}
          metalness={0.05}
        />
      </mesh>

      <group position={[0, 0, -16]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[21.2, 0.5, 11.2]} />
          <meshStandardMaterial
            color="#3b4656"
            roughness={0.8}
            metalness={0.2}
          />
        </mesh>

        <mesh position={[0, 2.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[20, 3.5, 10]} />
          <meshStandardMaterial
            color="#8d99ae"
            roughness={0.55}
            metalness={0.25}
          />
        </mesh>

        <mesh position={[0, 4.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[20.6, 0.3, 10.6]} />
          <meshStandardMaterial
            color="#4a5568"
            roughness={0.6}
            metalness={0.35}
          />
        </mesh>

        <mesh position={[-4, 4.9, -1]} castShadow receiveShadow>
          <boxGeometry args={[5.5, 1.2, 4]} />
          <meshStandardMaterial
            color="#6c7a89"
            roughness={0.6}
            metalness={0.3}
          />
        </mesh>

        <mesh position={[0, 2.6, 5.02]}>
          <boxGeometry args={[14, 0.7, 0.06]} />
          <meshStandardMaterial
            color="#1d3557"
            roughness={0.15}
            metalness={0.8}
          />
        </mesh>
      </group>
    </group>
  );
}
