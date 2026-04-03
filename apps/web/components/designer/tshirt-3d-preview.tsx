"use client";

import { Suspense, useEffect, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Decal, OrbitControls, PerspectiveCamera, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { DesignSurfacePlacements, DesignSurfaces, PrintArea } from "@fulfillment/types";

type PreviewProps = {
  shirtColor: string;
  activeArea: PrintArea;
  surfaces: DesignSurfaces;
  placements: DesignSurfacePlacements;
  areaTextureUrls: Record<PrintArea, string>;
};

type ShirtMesh = THREE.Mesh<THREE.BufferGeometry, THREE.Material | THREE.Material[]>;

const transparentDataUrl =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4////fwAJ+wP9KobjigAAAABJRU5ErkJggg==";

const areaConfigs: Record<
  PrintArea,
  {
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
    horizontalAxis: [number, number, number];
    verticalAxis: [number, number, number];
  }
> = {
  front: {
    position: [0, 0.14, 0.14],
    rotation: [0, 0, 0],
    scale: [0.4, 0.4, 0.42],
    horizontalAxis: [1, 0, 0],
    verticalAxis: [0, 1, 0]
  },
  back: {
    position: [0, 0.14, -0.14],
    rotation: [0, Math.PI, 0],
    scale: [0.4, 0.4, 0.42],
    horizontalAxis: [-1, 0, 0],
    verticalAxis: [0, 1, 0]
  },
  leftSleeve: {
    position: [-0.34, 0.13, 0.02],
    rotation: [0, Math.PI / 2.1, 0],
    scale: [0.18, 0.18, 0.2],
    horizontalAxis: [0, 0, 1],
    verticalAxis: [0, 1, 0]
  },
  rightSleeve: {
    position: [0.34, 0.13, 0.02],
    rotation: [0, -Math.PI / 2.1, 0],
    scale: [0.18, 0.18, 0.2],
    horizontalAxis: [0, 0, -1],
    verticalAxis: [0, 1, 0]
  }
};

function ShirtModel({ shirtColor, surfaces, placements, areaTextureUrls, activeArea }: PreviewProps) {
  const gltf = useGLTF("/models/tshirt.glb") as { scene: THREE.Group };

  const baseMesh = useMemo<ShirtMesh | null>(() => {
    let found: ShirtMesh | null = null;

    gltf.scene.traverse((child) => {
      if (!found && (child as THREE.Object3D).type === "Mesh") {
        found = child as ShirtMesh;
      }
    });

    return found;
  }, [gltf.scene]);

  const centeredGeometry = useMemo<THREE.BufferGeometry | null>(() => {
    if (!baseMesh) return null;
    const geometry = baseMesh.geometry.clone();
    geometry.center();
    geometry.computeVertexNormals();
    return geometry;
  }, [baseMesh]);

  const material = useMemo<THREE.MeshStandardMaterial | null>(() => {
    if (!baseMesh) return null;

    const sourceMaterial = Array.isArray(baseMesh.material)
      ? baseMesh.material[0]
      : baseMesh.material;

    const standardMaterial =
      sourceMaterial instanceof THREE.MeshStandardMaterial
        ? sourceMaterial
        : new THREE.MeshStandardMaterial({ color: "#ffffff" });

    const nextMaterial = standardMaterial.clone();
    nextMaterial.side = THREE.DoubleSide;
    return nextMaterial;
  }, [baseMesh]);

  const textures = useTexture({
    front: areaTextureUrls.front || transparentDataUrl,
    back: areaTextureUrls.back || transparentDataUrl,
    leftSleeve: areaTextureUrls.leftSleeve || transparentDataUrl,
    rightSleeve: areaTextureUrls.rightSleeve || transparentDataUrl
  });

  useEffect(() => {
    (Object.keys(textures) as PrintArea[]).forEach((area) => {
      const texture = textures[area];
      const placement = placements[area];
      texture.flipY = false;
      texture.wrapS = THREE.RepeatWrapping;
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.repeat.x = placement.mirrorX ? 1 : -1;
      texture.repeat.y = 1;
      texture.offset.x = placement.mirrorX ? 0 : 1;
      texture.offset.y = 0;
      texture.needsUpdate = true;
    });
  }, [placements, textures]);

  useEffect(() => {
    if (!material) return;
    material.color = new THREE.Color(shirtColor);
    material.needsUpdate = true;
  }, [material, shirtColor]);

  if (!baseMesh || !material || !centeredGeometry) {
    return null;
  }

  return (
    <group position={[0, -0.1, 0]} rotation={[0, 0, 0]}>
      <mesh
        geometry={centeredGeometry}
        material={material}
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
        scale={[2.05, 2.05, 2.05]}
        castShadow
        receiveShadow
      >
        {(Object.entries(areaConfigs) as Array<[PrintArea, (typeof areaConfigs)[PrintArea]]>).map(([area, config]) => {
          const hasArtwork = (surfaces[area] ?? []).length > 0;
          if (!hasArtwork) return null;

          const placement = placements[area];
          const offsetStrength = area === "front" || area === "back" ? 0.0034 : 0.0025;
          const finalPosition: [number, number, number] = [
            config.position[0] + config.horizontalAxis[0] * placement.offsetX * offsetStrength + config.verticalAxis[0] * placement.offsetY * offsetStrength,
            config.position[1] + config.horizontalAxis[1] * placement.offsetX * offsetStrength + config.verticalAxis[1] * placement.offsetY * offsetStrength,
            config.position[2] + config.horizontalAxis[2] * placement.offsetX * offsetStrength + config.verticalAxis[2] * placement.offsetY * offsetStrength
          ];
          const finalRotation: [number, number, number] = [
            config.rotation[0],
            config.rotation[1],
            config.rotation[2] + THREE.MathUtils.degToRad(placement.rotate)
          ];
          const finalScale: [number, number, number] = [
            config.scale[0] * placement.scale,
            config.scale[1] * placement.scale,
            config.scale[2] * placement.scale
          ];

          return (
            <Decal
              key={area}
              position={finalPosition}
              rotation={finalRotation}
              scale={finalScale}
              renderOrder={area === activeArea ? 12 : 8}
            >
              <meshStandardMaterial
                map={textures[area]}
                transparent
                polygonOffset
                polygonOffsetFactor={-2}
                roughness={0.72}
                metalness={0}
              />
            </Decal>
          );
        })}
      </mesh>
    </group>
  );
}

export function Tshirt3DPreview(props: PreviewProps) {
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.12),transparent_35%),linear-gradient(180deg,#0f172a_0%,#020617_100%)]">
      <div className="border-b border-white/10 px-4 py-3 text-xs uppercase tracking-[0.18em] text-slate-300">
        Rotate to inspect front, back, and both sleeves
      </div>
      <div className="h-[32rem] w-full">
        <Canvas shadows dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}>
          <color attach="background" args={["#f8fafc"]} />
          <PerspectiveCamera makeDefault position={[0, 0.1, 2.35]} fov={36} />
          <ambientLight intensity={1.45} />
          <directionalLight position={[3, 4, 3]} intensity={2.2} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
          <directionalLight position={[-2, 2, -3]} intensity={1.1} />
          <Suspense fallback={null}>
            <ShirtModel {...props} />
            <ContactShadows position={[0, -1.2, 0]} opacity={0.45} blur={2.2} scale={4} far={1.8} />
          </Suspense>
          <OrbitControls
            enablePan={false}
            minDistance={1.8}
            maxDistance={3.6}
            minPolarAngle={Math.PI / 3.2}
            maxPolarAngle={Math.PI / 1.9}
          />
        </Canvas>
      </div>
    </div>
  );
}

useGLTF.preload("/models/tshirt.glb");
