import { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Html } from '@react-three/drei';
import { getPartGeometry } from '../lib/sofaParts';

function SofaMesh({ part, material, isSelected, viewMode }) {
  const geometry = getPartGeometry(part.partKey);
  const visible = viewMode === 'full' || part.id === isSelected || viewMode === 'focus';
  const dimmed = viewMode === 'focus' && part.id !== isSelected;
  const opacity = viewMode === 'part' ? (part.id === isSelected ? 1 : 0) : dimmed ? 0.18 : 1;
  if (!visible && viewMode !== 'part') return null;
  if (opacity === 0) return null;
  const color = material?.colorCode || '#d8d8dc';
  return (
    <mesh position={geometry.position} castShadow receiveShadow>
      <boxGeometry args={geometry.size} />
      <meshStandardMaterial
        color={color}
        roughness={geometry.group === 'wood' ? 0.5 : 0.95}
        metalness={geometry.group === 'wood' && /gold|metal/i.test(material?.materialCode || '') ? 0.55 : 0.05}
        transparent
        opacity={opacity}
      />
      {part.id === isSelected && (
        <lineSegments>
          <edgesGeometry args={[undefined]} />
          <lineBasicMaterial color="#7ce0ff" />
        </lineSegments>
      )}
    </mesh>
  );
}

function SceneContent({ parts, selectedPartId, selectedMaterials, viewMode }) {
  const filteredParts = useMemo(() => {
    if (viewMode === 'part') return parts.filter((part) => part.id === selectedPartId);
    return parts;
  }, [parts, selectedPartId, viewMode]);

  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[6, 8, 4]} intensity={2} castShadow />
      <directionalLight position={[-4, 5, -6]} intensity={1.2} />
      <Suspense fallback={<Html center>Loading 3D scene...</Html>}>
        {filteredParts.map((part) => (
          <SofaMesh
            key={part.id}
            part={part}
            material={selectedMaterials[part.id]}
            isSelected={selectedPartId}
            viewMode={viewMode}
          />
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <shadowMaterial opacity={0.18} />
        </mesh>
        <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={12} blur={2.5} far={4.5} />
        <Environment preset="city" />
      </Suspense>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom
        enableRotate
        minDistance={3.5}
        maxDistance={13}
        minPolarAngle={0}
        maxPolarAngle={Math.PI}
        target={[0, 0.9, 0.25]}
      />
    </>
  );
}

export default function SofaScene({ parts, selectedPartId, selectedMaterials, viewMode }) {
  return (
    <div className="scene-shell">
      <Canvas shadows camera={{ position: [5.8, 3.2, 6.5], fov: 42 }}>
        <color attach="background" args={["#091224"]} />
        <fog attach="fog" args={["#091224", 10, 20]} />
        <SceneContent
          parts={parts}
          selectedPartId={selectedPartId}
          selectedMaterials={selectedMaterials}
          viewMode={viewMode}
        />
      </Canvas>
    </div>
  );
}
