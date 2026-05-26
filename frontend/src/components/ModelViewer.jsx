import { Suspense, useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Html, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

function SofaModel({ modelUrl, colorCode = '#b7b8bf' }) {
  const gltf = useGLTF(modelUrl);
  const clonedScene = useMemo(() => {
    const sourceScene = gltf?.scene || gltf?.scenes?.[0];
    if (!sourceScene) {
      throw new Error('3D model scene not found.');
    }
    const scene = sourceScene.clone(true);
    scene.traverse((child) => {
      if (!child.isMesh) return;
      const baseMaterial = child.material?.clone?.() || new THREE.MeshStandardMaterial();
      baseMaterial.color = new THREE.Color(colorCode);
      baseMaterial.roughness = 0.9;
      baseMaterial.metalness = 0.08;
      child.material = baseMaterial;
      child.castShadow = true;
      child.receiveShadow = true;
    });                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
    const box = new THREE.Box3().setFromObject(scene);
    const center = box.getCenter(new THREE.Vector3());
    scene.position.sub(center);
    scene.position.y -= box.min.y;
    const size = box.getSize(new THREE.Vector3());
    const maxAxis = Math.max(size.x, size.y, size.z) || 1;
    scene.scale.setScalar(3 / maxAxis);
    return scene;
  }, [gltf, colorCode]);

  return <primitive object={clonedScene} position={[0, 0, 0]} />;
}

function ViewerCanvas({ modelUrl, colorCode }) {
  return (
    <Canvas shadows camera={{ position: [4.5, 2.8, 5.5], fov: 36 }}>
      <color attach="background" args={['#091224']} />
      <fog attach="fog" args={['#091224', 8, 18]} />
      <ambientLight intensity={1.2} />
      <directionalLight castShadow position={[6, 8, 4]} intensity={2.2} shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
      <directionalLight position={[-5, 6, -4]} intensity={1.1} />
      <Suspense fallback={<Html center>Loading 3D model...</Html>}>
        <SofaModel modelUrl={modelUrl} colorCode={colorCode} />
        <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={10} blur={2.5} far={4.5} />
        <Environment preset="city" />
      </Suspense>
      <OrbitControls enablePan={false} enableZoom enableRotate minDistance={2.5} maxDistance={9} target={[0, 0.8, 0]} />
    </Canvas>
  );
}

export default function ModelViewer({ modelUrl, colorCode, fallback = null }) {
  const [canLoad, setCanLoad] = useState(Boolean(modelUrl));
  const [error, setError] = useState('');   
  useEffect(() => {
    let cancelled = false;
    async function verify() {
      if (!modelUrl) {
        setCanLoad(false);
        return;
      }
      try {
        const response = await fetch(modelUrl, { method: 'GET' });
        if (!response.ok) throw new Error(`Model request failed: ${response.status}`);
        const blob = await response.blob();
        if (blob.size < 1000) {
          throw new Error('Model file looks invalid or empty.');
        }
        if (!cancelled) {
          setCanLoad(true);
          setError('');
        }
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          setCanLoad(false);
          setError(err.message || 'Unable to load 3D model.');
        }
      }
    }
    verify();
    return () => {
      cancelled = true;
    };
  }, [modelUrl]);

  if (!canLoad) {
    return (
      <div className="scene-shell scene-shell--fallback">
        <div className="scene-fallback-message">
          <strong>3D model unavailable</strong>
          <span>{error || 'Showing fallback view instead.'}</span>
        </div>
        {fallback}
      </div>
    );
  }

  return (
    <div className="scene-shell">
      <ViewerCanvas modelUrl={modelUrl} colorCode={colorCode} />
    </div>
  );
}