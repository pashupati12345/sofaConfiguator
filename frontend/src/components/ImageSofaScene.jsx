import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useLoader, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, TrackballControls } from '@react-three/drei';
import * as THREE from 'three';

const PART_LAYOUT = {
  backrest: { z: -0.14 },
  left_arm: { z: -0.06 },
  right_arm: { z: -0.06 },
  seat: { z: 0.02 },
  chaise: { z: 0.01 },
  left_pillow: { z: 0.06 },
  right_pillow: { z: 0.06 },
  corner_pillow: { z: 0.07 },
  chaise_pillow: { z: 0.06 },
  front_left_leg: { z: 0.09 },
  front_middle_leg: { z: 0.09 },
  front_right_leg: { z: 0.09 },
  back_left_leg: { z: -0.08 },
  back_right_leg: { z: -0.08 },
};

const DEFAULT_FRAME = { width: 8.7, height: 5.8 };

function resolveDimensions(part) {
  const width = Number(part.canvasWidth) || DEFAULT_FRAME.width;
  const height = Number(part.canvasHeight) || DEFAULT_FRAME.height;
  return { width, height };
}

function buildLayers(parts, selectedPartId, selectedMaterials, viewMode) {
  const visibleRows = parts
    .map((part) => {
      const imageUrl = part.imageUrl || part.defaultImageUrl;
      if (!imageUrl) return null;
      const material = selectedMaterials[part.id];
      const layout = PART_LAYOUT[part.partKey] || { z: 0 };
      return {
        ...part,
        imageUrl,
        color: material?.colorCode || '#ffffff',
        roughness: material?.roughness ?? 1,
        metalness: material?.metalness ?? 0,
        z: layout.z,
      };
    })
    .filter(Boolean);

  if (viewMode === 'part-only') {
    return visibleRows.filter((part) => part.id === selectedPartId).sort((a, b) => a.z - b.z);
  }

  return visibleRows.sort((a, b) => a.z - b.z);
}

function CursorManager() {
  const { gl } = useThree();
  useEffect(() => {
    gl.domElement.style.cursor = 'grab';
    return () => {
      gl.domElement.style.cursor = 'default';
    };
  }, [gl]);
  return null;
}

function LayerPlane({ part, selected, onSelect, dimmed }) {
  const texture = useLoader(THREE.TextureLoader, part.imageUrl);
  const { width, height } = resolveDimensions(part);

  useMemo(() => {
    texture.flipY = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
  }, [texture]);

  return (
    <mesh
      position={[0, 0, part.z]}
      renderOrder={100 + Math.round(part.z * 1000)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(part.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (e?.object?.parent?.parent?.parent?.userData?.domElement) {
          e.object.parent.parent.parent.userData.domElement.style.cursor = 'pointer';
        }
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        map={texture}
        transparent
        alphaTest={0.04}
        color={part.color}
        metalness={part.metalness}
        roughness={part.roughness}
        emissive={selected ? new THREE.Color('#18334f') : new THREE.Color('#000000')}
        emissiveIntensity={selected ? 0.18 : 0}
        opacity={dimmed ? 0.28 : 1}
        toneMapped={false}
      />
    </mesh>
  );
}

function LayeredSofa({ layers, selectedPartId, viewMode, onSelect }) {
  return (
    <group rotation={[-0.16, 0, 0]} position={[0, 0.1, 0]}>
      {layers.map((layer) => {
        const dimmed = viewMode === 'focus' && selectedPartId && layer.id !== selectedPartId;
        return (
          <LayerPlane
            key={layer.id}
            part={layer}
            selected={layer.id === selectedPartId}
            dimmed={dimmed}
            onSelect={onSelect}
          />
        );
      })}
    </group>
  );
}

function SelectedHalo({ enabled }) {
  if (!enabled) return null;
  return (
    <mesh position={[0, 0, -0.22]} renderOrder={1}>
      <planeGeometry args={[9.2, 6.2]} />
      <meshBasicMaterial color="#0d2a46" transparent opacity={0.18} />
    </mesh>
  );
}

export default function ImageSofaScene({ parts, selectedPartId, selectedMaterials, viewMode = 'full', onSelectPart }) {
  const controlsRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const layers = useMemo(
    () => buildLayers(parts, selectedPartId, selectedMaterials, viewMode),
    [parts, selectedPartId, selectedMaterials, viewMode]
  );

  return (
    <div className={`scene-shell image-scene-shell ${dragging ? 'is-dragging' : ''}`}>
      <Canvas shadows camera={{ position: [0, 0.3, 7.8], fov: 34 }} onPointerMissed={() => document.body.style.cursor = 'default'}>
        <color attach="background" args={['#081224']} />
        <fog attach="fog" args={['#081224', 7, 15]} />
        <ambientLight intensity={1.1} />
        <directionalLight intensity={1.8} position={[3.2, 4.5, 5]} />
        <directionalLight intensity={0.8} position={[-4, 2, -2]} />
        <CursorManager />
        <Suspense fallback={null}>
          <Environment preset="city" />
          <SelectedHalo enabled={viewMode !== 'full'} />
          <LayeredSofa
            layers={layers}
            selectedPartId={selectedPartId}
            viewMode={viewMode}
            onSelect={onSelectPart}
          />
        </Suspense>

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.55, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <shadowMaterial opacity={0.14} />
        </mesh>
        <ContactShadows position={[0, -2.45, 0]} opacity={0.35} scale={11} blur={2.4} far={5} />

        <TrackballControls
          ref={controlsRef}
          noPan={false}
          noZoom={false}
          noRotate={false}
          rotateSpeed={4}
          zoomSpeed={1.2}
          panSpeed={0.8}
          staticMoving
          minDistance={4.8}
          maxDistance={11.5}
          onStart={() => setDragging(true)}
          onEnd={() => setDragging(false)}
        />
      </Canvas>
    </div>
  );
}
