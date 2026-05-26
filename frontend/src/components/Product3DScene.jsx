// import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
// import { Canvas, useThree } from '@react-three/fiber';
// import {
//   Html,
//   OrbitControls,
//   ContactShadows,
//   Environment,
// } from '@react-three/drei';
// import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
// import * as THREE from 'three';

// const API_BASE =
//   (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');

// const DEBUG = true;
 

// function dlog(...args) {
//   if (DEBUG) console.log(...args);
// }

// function dwarn(...args) {
//   if (DEBUG) console.warn(...args);
// }

// function LoaderText({ text }) {
//   return <Html center style={{ color: '#fff' }}>{text}</Html>;
// }

// function normalizeText(value) {
//   return String(value || '').toLowerCase().trim();
// }

// function isLegPart(part) {
//   const name = normalizeText(part?.name);
//   const category = normalizeText(part?.categoryTitle);
//   return (
//     category === 'legs' ||
//     category.startsWith('leg') ||
//     name === 'legs' ||
//     name.startsWith('leg')
//   );
// }

// function isArmPart(part) {
//   const name = normalizeText(part?.name);
//   const category = normalizeText(part?.categoryTitle);
//   return (
//     category === 'arms' ||
//     category.startsWith('arm') ||
//     name === 'arms' ||
//     name.startsWith('arm') ||
//     name.includes('arm left') ||
//     name.includes('arm right')
//   );
// }

// function inferArmSide(part) {
//   const text = `${normalizeText(part?.categoryTitle)} ${normalizeText(part?.name)}`;

//   if (text.includes('left') || text.includes('arm left') || text.includes('lh')) {
//     return 'left';
//   }

//   if (text.includes('right') || text.includes('arm right') || text.includes('rh')) {
//     return 'right';
//   }

//   return 'unknown';
// }

// function isMeshALeg(obj) {
//   const name = normalizeText(obj?.name);
//   return (
//     name === 'legs' ||
//     name.startsWith('leg') ||
//     name.includes('_leg') ||
//     name.includes('leg_')
//   );
// }

// function loadGlb(url) {
//   dlog('[loadGlb] start =>', url);

//   return new Promise((resolve, reject) => {
//     const loader = new GLTFLoader();
//     loader.load(
//       url,
//       (gltf) => {
//         dlog('[loadGlb] success =>', url, gltf);
//         resolve(gltf);
//       },
//       undefined,
//       (error) => {
//         console.error('[loadGlb] failed =>', url, error);
//         reject(error);
//       }
//     );
//   });
// }

// function cloneScene(scene) {
//   const cloned = scene.clone(true);
//   cloned.traverse((obj) => {
//     if (!obj.isMesh) return;
//     obj.castShadow = true;
//     obj.receiveShadow = true;
//     if (!obj.material) return;
//     if (Array.isArray(obj.material)) {
//       obj.material = obj.material.map((m) => {
//         const mm = m.clone();
//         mm.side = THREE.DoubleSide;
//         mm.needsUpdate = true;
//         return mm;
//       });
//     } else {
//       obj.material = obj.material.clone();
//       obj.material.side = THREE.DoubleSide;
//       obj.material.needsUpdate = true;
//     }
//   });
//   return cloned;
// }

// function getBox(object) {
//   object.updateMatrixWorld(true);
//   const box = new THREE.Box3().setFromObject(object);
//   return box.isEmpty() ? null : box;
// }

// function centerObject(object) {
//   const box = getBox(object);
//   if (!box) return;
//   const center = box.getCenter(new THREE.Vector3());
//   object.position.x -= center.x;
//   object.position.y -= center.y;
//   object.position.z -= center.z;
//   object.updateMatrixWorld(true);
// }

// function scaleObjectToTarget(object, targetSize) {
//   const box = getBox(object);
//   if (!box) return;
//   const size = box.getSize(new THREE.Vector3());
//   const maxDim = Math.max(size.x, size.y, size.z) || 1;
//   object.scale.multiplyScalar(targetSize / maxDim);
//   object.updateMatrixWorld(true);
// }

// function centerGroupToView(group, targetSize = 6.4) {
//   const box = getBox(group);
//   if (!box) return;
//   const size = box.getSize(new THREE.Vector3());
//   const maxDim = Math.max(size.x, size.y, size.z) || 1;
//   group.scale.setScalar(targetSize / maxDim);
//   group.updateMatrixWorld(true);
//   const scaledBox = getBox(group);
//   if (!scaledBox) return;
//   const center = scaledBox.getCenter(new THREE.Vector3());
//   group.position.x -= center.x;
//   group.position.y -= center.y;
//   group.position.z -= center.z;
//   group.updateMatrixWorld(true);
// }

// function fitObjectIntoTargetBox(object, targetBox, mirrorX = false) {
//   if (!object || !targetBox) return;

//   centerObject(object);

//   const sourceBox = getBox(object);
//   if (!sourceBox) return;

//   const sourceSize = sourceBox.getSize(new THREE.Vector3());
//   const targetSize = targetBox.getSize(new THREE.Vector3());

//   const scaleX = targetSize.x / Math.max(sourceSize.x, 0.0001);
//   const scaleY = targetSize.y / Math.max(sourceSize.y, 0.0001);
//   const scaleZ = targetSize.z / Math.max(sourceSize.z, 0.0001);

//   const uniformScale = Math.min(scaleX, scaleY, scaleZ);

//   object.scale.setScalar(uniformScale);
//   if (mirrorX) object.scale.x *= -1;

//   object.updateMatrixWorld(true);

//   const center = targetBox.getCenter(new THREE.Vector3());
//   object.position.copy(center);
//   object.updateMatrixWorld(true);

//   dlog('[fitObjectIntoTargetBox]', {
//     mirrorX,
//     sourceSize,
//     targetSize,
//     uniformScale,
//     center,
//   });
// }

// function CameraController({ objectRef, controlsRef, fitKey, viewCommand }) {
//   const { camera } = useThree();
//   const lastFitKey = useRef('');

//   const moveCameraTo = useCallback(
//     (preset) => {
//       if (!objectRef.current) return;
//       const box = new THREE.Box3().setFromObject(objectRef.current);
//       if (box.isEmpty()) return;
//       const center = box.getCenter(new THREE.Vector3());
//       const size = box.getSize(new THREE.Vector3());
//       const maxDim = Math.max(size.x, size.y, size.z) || 1;
//       const fov = THREE.MathUtils.degToRad(camera.fov);
//       const dist = (maxDim / (2 * Math.tan(fov / 2))) * 1.45;

//       camera.near = 0.01;
//       camera.far = 2000;

//       let x = center.x;
//       let y = center.y + dist * 0.08;
//       let z = center.z + dist;

//       switch (preset) {
//         case 'front':
//           break;
//         case 'back':
//           z = center.z - dist;
//           break;
//         case 'left':
//           x = center.x - dist;
//           z = center.z;
//           break;
//         case 'right':
//           x = center.x + dist;
//           z = center.z;
//           break;
//         case 'top':
//           x = center.x;
//           y = center.y + dist * 1.5;
//           z = center.z + 0.001;
//           break;
//         default:
//           break;
//       }

//       const controls = controlsRef.current;
//       if (controls) controls.enabled = false;

//       camera.position.set(x, y, z);
//       camera.up.set(0, 1, 0);
//       camera.lookAt(center);
//       camera.updateProjectionMatrix();

//       requestAnimationFrame(() => {
//         requestAnimationFrame(() => {
//           if (!controls) return;
//           controls.target.copy(center);
//           if (controls.target0) controls.target0.copy(center);
//           if (controls.position0) controls.position0.set(x, y, z);
//           controls.update();
//           controls.enabled = true;
//         });
//       });
//     },
//     [camera, objectRef, controlsRef]
//   );

//   useEffect(() => {
//     if (!objectRef.current) return;
//     if (lastFitKey.current === fitKey) return;

//     const id = requestAnimationFrame(() => {
//       moveCameraTo('front');
//       lastFitKey.current = fitKey;
//     });

//     return () => cancelAnimationFrame(id);
//   }, [fitKey, moveCameraTo, objectRef]);

//   useEffect(() => {
//     if (!viewCommand) return;
//     const raf = requestAnimationFrame(() => {
//       moveCameraTo(viewCommand.preset);
//     });
//     return () => cancelAnimationFrame(raf);
//   }, [viewCommand, moveCameraTo]);

//   return null;
// }

// function FullModel({
//   parts,
//   armGlbUrl,
//   legGlbUrl,
//   legColorHex,
//   fabricImageUrl,
//   onBuilt,
// }) {
//   const [node, setNode] = useState(null);

//   const legMeshSetRef = useRef(new Set());
//   const sofaMeshSetRef = useRef(new Set());

//   const legColorHexRef = useRef(legColorHex);
//   const fabricImageUrlRef = useRef(fabricImageUrl);

//   legColorHexRef.current = legColorHex;
//   fabricImageUrlRef.current = fabricImageUrl;

//   function applyLegColor(meshSet, colorHex) {
//     if (!colorHex || !meshSet.size) return;

//     const paint = (m) => {
//       const mm = m.clone();
//       mm.map = null;
//       mm.color = new THREE.Color(colorHex);
//       mm.side = THREE.DoubleSide;
//       mm.needsUpdate = true;
//       return mm;
//     };

//     meshSet.forEach((obj) => {
//       if (!obj.isMesh || !obj.material) return;
//       obj.material = Array.isArray(obj.material)
//         ? obj.material.map(paint)
//         : paint(obj.material);
//     });
//   }

//   function applySofaWhite(meshSet) {
//     if (!meshSet.size) return;

//     const setWhite = (m) => {
//       const mm = m.clone();
//       mm.map = null;
//       mm.color = new THREE.Color('#ffffff');
//       mm.side = THREE.DoubleSide;
//       mm.needsUpdate = true;
//       return mm;
//     };

//     meshSet.forEach((obj) => {
//       if (!obj.isMesh || !obj.material) return;
//       obj.material = Array.isArray(obj.material)
//         ? obj.material.map(setWhite)
//         : setWhite(obj.material);
//     });
//   }

//   function loadAndApplyFabric(sofaMeshSet, imageUrl, legMeshSet, colorHex) {
//     if (!imageUrl) return () => {};
//     let cancelled = false;

//     dlog('[fabric] loading =>', imageUrl);

//     new THREE.TextureLoader().load(
//       imageUrl,
//       (texture) => {
//         if (cancelled) return;

//         dlog('[fabric] loaded =>', imageUrl);

//         texture.wrapS = THREE.RepeatWrapping;
//         texture.wrapT = THREE.RepeatWrapping;
//         texture.repeat.set(3, 3);
//         texture.colorSpace = THREE.SRGBColorSpace;
//         texture.needsUpdate = true;

//         const applyFabric = (m) => {
//           const mm = m.clone();
//           mm.map = texture;
//           mm.color = new THREE.Color('#ffffff');
//           mm.side = THREE.DoubleSide;
//           mm.needsUpdate = true;
//           return mm;
//         };

//         sofaMeshSet.forEach((obj) => {
//           if (!obj.isMesh || !obj.material) return;
//           obj.material = Array.isArray(obj.material)
//             ? obj.material.map(applyFabric)
//             : applyFabric(obj.material);
//         });

//         applyLegColor(legMeshSet, colorHex);
//       },
//       undefined,
//       (err) => console.error('[fabric] load failed =>', imageUrl, err)
//     );

//     return () => {
//       cancelled = true;
//     };
//   }

//   useEffect(() => {
//     let cancelled = false;
//     let cancelFabric = () => {};

//     async function build() {
//       dlog('[FullModel] build start =>', {
//         armGlbUrl,
//         legGlbUrl,
//         legColorHex,
//         fabricImageUrl,
//         parts,
//       });

//       legMeshSetRef.current = new Set();
//       sofaMeshSetRef.current = new Set();

//       const root = new THREE.Group();
//       const legMeshes = new Set();
//       const sofaMeshes = new Set();

//       const armAnchors = {
//         left: null,
//         right: null,
//       };

//       for (const part of parts) {
//         if (!part?.glbUrl) continue;

//         dlog('[FullModel] processing part =>', {
//           id: part.id,
//           name: part.name,
//           categoryTitle: part.categoryTitle,
//           glbUrl: part.glbUrl,
//           isArm: isArmPart(part),
//           isLeg: isLegPart(part),
//         });

//         try {
//           const gltf = await loadGlb(`${API_BASE}${part.glbUrl}`);
//           if (cancelled) return;

//           const scene = cloneScene(gltf.scene);

//           if (isLegPart(part)) {
//             if (!legGlbUrl) {
//               dlog('[FullModel] using built-in leg part =>', part.name);
//               scene.traverse((obj) => {
//                 if (obj.isMesh) legMeshes.add(obj);
//               });
//               root.add(scene);
//             } else {
//               dlog('[FullModel] skipping built-in leg because replacement leg selected =>', part.name);
//             }
//             continue;
//           }

//           if (isArmPart(part)) {
//             const side = inferArmSide(part);
//             const box = getBox(scene);

//             dlog('[FullModel] arm part detected =>', {
//               partName: part.name,
//               side,
//               box,
//               armGlbUrl,
//             });

//             if (armGlbUrl) {
//               if (box && side !== 'unknown') {
//                 armAnchors[side] = box.clone();
//                 dlog('[FullModel] stored arm anchor =>', { side, box });
//               } else {
//                 dwarn('[FullModel] arm anchor not usable =>', { part: part.name, side, box });
//               }
//               continue;
//             }

//             scene.traverse((obj) => {
//               if (!obj.isMesh) return;
//               sofaMeshes.add(obj);
//             });
//             root.add(scene);
//             continue;
//           }

//           scene.traverse((obj) => {
//             if (!obj.isMesh) return;
//             if (isMeshALeg(obj)) {
//               legMeshes.add(obj);
//             } else {
//               sofaMeshes.add(obj);
//             }
//           });

//           root.add(scene);
//         } catch (err) {
//           console.error('[FullModel] part load failed =>', part?.name, err);
//         }
//       }

//       if (legGlbUrl) {
//         try {
//           dlog('[FullModel] loading replacement leg =>', legGlbUrl);
//           const legGltf = await loadGlb(legGlbUrl);
//           if (cancelled) return;

//           const legScene = cloneScene(legGltf.scene);
//           legScene.traverse((obj) => {
//             if (obj.isMesh) legMeshes.add(obj);
//           });
//           root.add(legScene);
//         } catch (err) {
//           console.error('[FullModel] replacement leg failed =>', legGlbUrl, err);
//         }
//       }

//       if (armGlbUrl) {
//         try {
//           dlog('[FullModel] loading replacement arm =>', armGlbUrl);
//           dlog('[FullModel] arm anchors =>', armAnchors);

//           const armGltf = await loadGlb(armGlbUrl);
//           if (cancelled) return;

//           if (armAnchors.left) {
//             const leftArm = cloneScene(armGltf.scene);
//             fitObjectIntoTargetBox(leftArm, armAnchors.left, false);
//             leftArm.traverse((obj) => {
//               if (obj.isMesh) sofaMeshes.add(obj);
//             });
//             root.add(leftArm);
//             dlog('[FullModel] left replacement arm added');
//           } else {
//             dwarn('[FullModel] left arm anchor missing');
//           }

//           if (armAnchors.right) {
//             const rightArm = cloneScene(armGltf.scene);
//             fitObjectIntoTargetBox(rightArm, armAnchors.right, true);
//             rightArm.traverse((obj) => {
//               if (obj.isMesh) sofaMeshes.add(obj);
//             });
//             root.add(rightArm);
//             dlog('[FullModel] right replacement arm added');
//           } else {
//             dwarn('[FullModel] right arm anchor missing');
//           }
//         } catch (err) {
//           console.error('[FullModel] replacement arm failed =>', armGlbUrl, err);
//         }
//       }

//       if (cancelled) return;

//       centerGroupToView(root, 6.4);

//       legMeshSetRef.current = legMeshes;
//       sofaMeshSetRef.current = sofaMeshes;

//       dlog('[FullModel] mesh summary =>', {
//         sofaMeshCount: sofaMeshes.size,
//         legMeshCount: legMeshes.size,
//       });

//       applySofaWhite(sofaMeshes);

//       const fabric = fabricImageUrlRef.current;
//       const legColor = legColorHexRef.current;

//       if (fabric) {
//         cancelFabric = loadAndApplyFabric(sofaMeshes, fabric, legMeshes, legColor);
//       } else {
//         applyLegColor(legMeshes, legColor);
//       }

//       setNode(root);
//       onBuilt?.();
//       dlog('[FullModel] build complete');
//     }

//     build();

//     return () => {
//       cancelled = true;
//       cancelFabric();
//     };
//   }, [parts, armGlbUrl, legGlbUrl, legColorHex, fabricImageUrl, onBuilt]);

//   useEffect(() => {
//     if (!legMeshSetRef.current.size) return;
//     dlog('[FullModel] reapply leg color =>', legColorHex);
//     applyLegColor(legMeshSetRef.current, legColorHex);
//   }, [legColorHex, node]);

//   useEffect(() => {
//     if (!sofaMeshSetRef.current.size) return;
//     dlog('[FullModel] reapply fabric =>', fabricImageUrl);
//     applySofaWhite(sofaMeshSetRef.current);
//     const cancel = loadAndApplyFabric(
//       sofaMeshSetRef.current,
//       fabricImageUrl,
//       legMeshSetRef.current,
//       legColorHex
//     );
//     return cancel;
//   }, [fabricImageUrl, node, legColorHex]);

//   return node ? <primitive object={node} /> : null;
// }

// function SingleModel({ url, colorHex, onBuilt }) {
//   const [node, setNode] = useState(null);

//   useEffect(() => {
//     let cancelled = false;

//     async function build() {
//       if (!url) {
//         dlog('[SingleModel] no url');
//         setNode(null);
//         return;
//       }

//       try {
//         dlog('[SingleModel] loading =>', url);
//         const gltf = await loadGlb(url);
//         if (cancelled) return;

//         const scene = cloneScene(gltf.scene);

//         if (colorHex) {
//           scene.traverse((obj) => {
//             if (!obj.isMesh || !obj.material) return;

//             if (Array.isArray(obj.material)) {
//               obj.material = obj.material.map((m) => {
//                 const mm = m.clone();
//                 mm.map = null;
//                 mm.color = new THREE.Color(colorHex);
//                 mm.side = THREE.DoubleSide;
//                 mm.needsUpdate = true;
//                 return mm;
//               });
//             } else {
//               const mm = obj.material.clone();
//               mm.map = null;
//               mm.color = new THREE.Color(colorHex);
//               mm.side = THREE.DoubleSide;
//               mm.needsUpdate = true;
//               obj.material = mm;
//             }
//           });
//         }

//         centerObject(scene);
//         scaleObjectToTarget(scene, 5.0);

//         if (!cancelled) {
//           setNode(scene);
//           onBuilt?.();
//           dlog('[SingleModel] built =>', url);
//         }
//       } catch (err) {
//         console.error('[SingleModel] load failed =>', url, err);
//         if (!cancelled) setNode(null);
//       }
//     }

//     build();
//     return () => {
//       cancelled = true;
//     };
//   }, [url, colorHex, onBuilt]);

//   return node ? <primitive object={node} /> : null;
// }

// const VIEW_BUTTONS = [
//   { key: 'front', label: '⊡', title: 'Front View (Reset)' },
//   { key: 'back', label: '↓', title: 'Back View' },
//   { key: 'left', label: '←', title: 'Left View' },
//   { key: 'right', label: '→', title: 'Right View' },
//   { key: 'top', label: '⊙', title: 'Top View' },
// ];

// function ViewControls({ activePreset, onSelect }) {
//   return (
//     <div
//       style={{
//         position: 'absolute',
//         top: 12,
//         right: 12,
//         display: 'flex',
//         flexDirection: 'column',
//         gap: 6,
//         zIndex: 10,
//       }}
//     >
//       {VIEW_BUTTONS.map((btn) => (
//         <button
//           key={btn.key}
//           title={btn.title}
//           onClick={() => onSelect(btn.key)}
//           style={{
//             width: 36,
//             height: 36,
//             borderRadius: 8,
//             border:
//               activePreset === btn.key
//                 ? '1.5px solid #7eb8f7'
//                 : '1.5px solid rgba(255,255,255,0.15)',
//             background:
//               activePreset === btn.key
//                 ? 'rgba(126,184,247,0.18)'
//                 : 'rgba(255,255,255,0.06)',
//             color: activePreset === btn.key ? '#7eb8f7' : 'rgba(255,255,255,0.7)',
//             fontSize: 16,
//             cursor: 'pointer',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             backdropFilter: 'blur(6px)',
//             transition: 'all 0.15s ease',
//           }}
//         >
//           {btn.label}
//         </button>
//       ))}
//     </div>
//   );
// }

// export default function Product3DScene({
//   parts = [],
//   selectedPartId,
//   viewMode,
//   armGlbUrl = null,
//   legGlbUrl = null,
//   legColorHex = null,
//   fabricImageUrl = null,
// }) {
//   const objectRef = useRef(null);
//   const controlsRef = useRef(null);

//   const [fitTick, setFitTick] = useState(0);
//   const [activePreset, setActivePreset] = useState('front');

//   const cmdCounter = useRef(0);
//   const [viewCommand, setViewCommand] = useState(null);

//   const uploadedParts = useMemo(() => parts.filter((p) => p?.glbUrl), [parts]);

//   const selectedPart = useMemo(
//     () => parts.find((p) => String(p.id) === String(selectedPartId)),
//     [parts, selectedPartId]
//   );

//   const selectedIsLeg = isLegPart(selectedPart);
//   const selectedIsArm = isArmPart(selectedPart);
//   const selectedUrl = selectedPart?.glbUrl ? `${API_BASE}${selectedPart.glbUrl}` : null;

//   useEffect(() => {
//     dlog('[Product3DScene] props =>', {
//       selectedPartId,
//       viewMode,
//       armGlbUrl,
//       legGlbUrl,
//       legColorHex,
//       fabricImageUrl,
//       selectedPart,
//       uploadedPartsCount: uploadedParts.length,
//     });
//   }, [
//     selectedPartId,
//     viewMode,
//     armGlbUrl,
//     legGlbUrl,
//     legColorHex,
//     fabricImageUrl,
//     selectedPart,
//     uploadedParts.length,
//   ]);

//   const showFull = viewMode === 'full';
//   const showPart = viewMode === 'part-only' || viewMode === 'focus';

//   const handleBuilt = useCallback(() => {
//     setFitTick((v) => v + 1);
//     setActivePreset('front');
//   }, []);

//   const fitKey = showFull
//     ? `full-${uploadedParts.map((p) => p.id).join('-')}-${armGlbUrl || 'no-arm'}-${legGlbUrl || 'no-leg'}-${fitTick}`
//     : `part-${selectedPart?.id || 'none'}-${viewMode}-${fitTick}`;

//   const handleViewSelect = useCallback((preset) => {
//     setActivePreset(preset);
//     cmdCounter.current += 1;
//     setViewCommand({ preset, id: cmdCounter.current });
//   }, []);

//   return (
//     <div style={{ position: 'relative', width: '100%', height: '100%' }}>
//       <ViewControls activePreset={activePreset} onSelect={handleViewSelect} />

//       <Canvas
//         camera={{ position: [6, 3, 6], fov: 35 }}
//         shadows
//         dpr={[1, 1]}
//         gl={{ antialias: true, powerPreference: 'high-performance' }}
//         onCreated={({ gl }) => {
//           gl.setClearColor('#091224');
//         }}
//         style={{ width: '100%', height: '100%' }}
//       >
//         <ambientLight intensity={1.15} />
//         <directionalLight position={[8, 10, 8]} intensity={1.45} castShadow />
//         <Environment preset="studio" />

//         <group ref={objectRef}>
//           {showFull && uploadedParts.length > 0 && (
//             <FullModel
//               parts={uploadedParts}
//               armGlbUrl={armGlbUrl}
//               legGlbUrl={legGlbUrl}
//               legColorHex={legColorHex}
//               fabricImageUrl={fabricImageUrl}
//               onBuilt={handleBuilt}
//             />
//           )}

//           {showPart && selectedIsLeg && (legGlbUrl || selectedUrl) && (
//             <SingleModel
//               url={legGlbUrl || selectedUrl}
//               colorHex={legColorHex}
//               onBuilt={handleBuilt}
//             />
//           )}

//           {showPart && selectedIsArm && (armGlbUrl || selectedUrl) && (
//             <SingleModel
//               url={armGlbUrl || selectedUrl}
//               onBuilt={handleBuilt}
//             />
//           )}

//           {showPart && !selectedIsLeg && !selectedIsArm && selectedUrl && (
//             <SingleModel url={selectedUrl} onBuilt={handleBuilt} />
//           )}
//         </group>

//         <ContactShadows
//           position={[0, -2.2, 0]}
//           opacity={0.35}
//           scale={12}
//           blur={2.5}
//           far={6}
//         />

//         <CameraController
//           objectRef={objectRef}
//           controlsRef={controlsRef}
//           fitKey={fitKey}
//           viewCommand={viewCommand}
//         />

//         <OrbitControls
//           ref={controlsRef}
//           enablePan
//           enableZoom
//           enableRotate
//           rotateSpeed={0.9}
//           zoomSpeed={1.1}
//           panSpeed={0.8}
//           target={[0, 0, 0]}
//           minDistance={2}
//           maxDistance={30}
//           minPolarAngle={0}
//           maxPolarAngle={Math.PI}
//         />

//         {showPart && selectedIsLeg && !legGlbUrl && !selectedUrl && (
//           <LoaderText text="Please select a leg design" />
//         )}

//         {showPart && selectedIsArm && !armGlbUrl && !selectedUrl && (
//           <LoaderText text="Please select an arm design" />
//         )}

//         {showPart && !selectedIsLeg && !selectedIsArm && !selectedUrl && (
//           <LoaderText text="This part is not uploaded yet" />
//         )}

//         {showFull && uploadedParts.length === 0 && (
//           <LoaderText text="No uploaded GLB parts found" />
//         )}
//       </Canvas>
//     </div>
//   );
// }





import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import {
  Html,
  OrbitControls,
  ContactShadows,
  Environment,
} from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import * as THREE from 'three';

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '');

const DEBUG = true;

function dlog(...args) {
  if (DEBUG) console.log(...args);
}

function dwarn(...args) {
  if (DEBUG) console.warn(...args);
}

function LoaderText({ text }) {
  return <Html center style={{ color: '#fff' }}>{text}</Html>;
}

function normalizeText(value) {
  return String(value || '').toLowerCase().trim();
}

function isLegPart(part) {
  const name = normalizeText(part?.name);
  const category = normalizeText(part?.categoryTitle);

  return (
    category === 'legs' ||
    category.startsWith('leg') ||
    name === 'legs' ||
    name.startsWith('leg')
  );
}

function isArmPart(part) {
  const name = normalizeText(part?.name);
  const category = normalizeText(part?.categoryTitle);
  const text = `${category} ${name}`;

  return (
    category === 'arms' ||
    category.startsWith('arm') ||
    name === 'arms' ||
    name.startsWith('arm') ||
    text.includes('arm left') ||
    text.includes('arm right') ||
    text.includes('left arm') ||
    text.includes('right arm')
  );
}

function inferArmSide(part) {
  const text = `${normalizeText(part?.categoryTitle)} ${normalizeText(part?.name)}`;

  if (
    text.includes('left') ||
    text.includes('arm left') ||
    text.includes('left arm') ||
    text.includes('lh') ||
    text.includes('l/h')
  ) {
    return 'left';
  }

  if (
    text.includes('right') ||
    text.includes('arm right') ||
    text.includes('right arm') ||
    text.includes('rh') ||
    text.includes('r/h')
  ) {
    return 'right';
  }

  return 'unknown';
}

function isMeshALeg(obj) {
  const name = normalizeText(obj?.name);

  return (
    name === 'legs' ||
    name.startsWith('leg') ||
    name.includes('_leg') ||
    name.includes('leg_')
  );
}

function loadGlb(url) {
  dlog('[loadGlb] start =>', url);

  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();

    loader.load(
      url,
      (gltf) => {
        dlog('[loadGlb] success =>', url);
        resolve(gltf);
      },
      undefined,
      (error) => {
        console.error('[loadGlb] failed =>', url, error);
        reject(error);
      }
    );
  });
}

function cloneScene(scene) {
  const cloned = scene.clone(true);

  cloned.traverse((obj) => {
    if (!obj.isMesh) return;

    obj.castShadow = true;
    obj.receiveShadow = true;

    if (!obj.material) return;

    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map((m) => {
        const mm = m.clone();
        mm.side = THREE.DoubleSide;
        mm.needsUpdate = true;
        return mm;
      });
    } else {
      obj.material = obj.material.clone();
      obj.material.side = THREE.DoubleSide;
      obj.material.needsUpdate = true;
    }
  });

  return cloned;
}

function getBox(object) {
  object.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object);
  return box.isEmpty() ? null : box;
}

function centerObject(object) {
  const box = getBox(object);
  if (!box) return;

  const center = box.getCenter(new THREE.Vector3());
  object.position.x -= center.x;
  object.position.y -= center.y;
  object.position.z -= center.z;
  object.updateMatrixWorld(true);
}

function scaleObjectToTarget(object, targetSize) {
  const box = getBox(object);
  if (!box) return;

  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  object.scale.multiplyScalar(targetSize / maxDim);
  object.updateMatrixWorld(true);
}

function centerGroupToView(group, targetSize = 6.4) {
  const box = getBox(group);
  if (!box) return;

  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;

  group.scale.setScalar(targetSize / maxDim);
  group.updateMatrixWorld(true);

  const scaledBox = getBox(group);
  if (!scaledBox) return;

  const center = scaledBox.getCenter(new THREE.Vector3());
  group.position.x -= center.x;
  group.position.y -= center.y;
  group.position.z -= center.z;
  group.updateMatrixWorld(true);
}

function fitArmToAnchor(object, anchorBox, mirrorX = false) {
  if (!object || !anchorBox) return;

  centerObject(object);

  const sourceBox = getBox(object);
  if (!sourceBox) return;

  const sourceSize = sourceBox.getSize(new THREE.Vector3());
  const targetSize = anchorBox.getSize(new THREE.Vector3());

  const scaleX = targetSize.x / Math.max(sourceSize.x, 0.0001);
  const scaleY = targetSize.y / Math.max(sourceSize.y, 0.0001);
  const scaleZ = targetSize.z / Math.max(sourceSize.z, 0.0001);

  // Slightly bigger helps arm match sofa side better
  const uniformScale = Math.min(scaleX, scaleY, scaleZ) * 1.02;

  object.scale.setScalar(uniformScale);

  if (mirrorX) {
    object.scale.x *= -1;
  }

  object.updateMatrixWorld(true);

  const anchorCenter = anchorBox.getCenter(new THREE.Vector3());
  object.position.copy(anchorCenter);
  object.updateMatrixWorld(true);

  dlog('[fitArmToAnchor] =>', {
    mirrorX,
    uniformScale,
    anchorCenter,
    targetSize,
    sourceSize,
  });
}

function createEstimatedArmAnchor(sofaBox, side) {
  if (!sofaBox) return null;

  const min = sofaBox.min.clone();
  const max = sofaBox.max.clone();
  const size = sofaBox.getSize(new THREE.Vector3());

  const armWidth = size.x * 0.16;
  const armHeight = size.y * 0.72;
  const armDepth = size.z * 0.92;

  const centerY = min.y + size.y * 0.50;
  const centerZ = min.z + size.z * 0.02;

  const centerX =
    side === 'left'
      ? min.x + armWidth * 0.55
      : max.x - armWidth * 0.55;

  const anchorMin = new THREE.Vector3(
    centerX - armWidth / 2,
    centerY - armHeight / 2,
    centerZ - armDepth / 2
  );

  const anchorMax = new THREE.Vector3(
    centerX + armWidth / 2,
    centerY + armHeight / 2,
    centerZ + armDepth / 2
  );

  const box = new THREE.Box3(anchorMin, anchorMax);

  dlog(`[createEstimatedArmAnchor] ${side} =>`, {
    armWidth,
    armHeight,
    armDepth,
    centerX,
    centerY,
    centerZ,
    box,
  });

  return box;
}

function CameraController({ objectRef, controlsRef, fitKey, viewCommand }) {
  const { camera } = useThree();
  const lastFitKey = useRef('');

  const moveCameraTo = useCallback(
    (preset) => {
      if (!objectRef.current) return;

      const box = new THREE.Box3().setFromObject(objectRef.current);
      if (box.isEmpty()) return;

      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const fov = THREE.MathUtils.degToRad(camera.fov);
      const dist = (maxDim / (2 * Math.tan(fov / 2))) * 1.45;

      camera.near = 0.01;
      camera.far = 2000;

      let x = center.x;
      let y = center.y + dist * 0.08;
      let z = center.z + dist;

      switch (preset) {
        case 'front':
          break;
        case 'back':
          z = center.z - dist;
          break;
        case 'left':
          x = center.x - dist;
          z = center.z;
          break;
        case 'right':
          x = center.x + dist;
          z = center.z;
          break;
        case 'top':
          x = center.x;
          y = center.y + dist * 1.5;
          z = center.z + 0.001;
          break;
        default:
          break;
      }

      const controls = controlsRef.current;
      if (controls) controls.enabled = false;

      camera.position.set(x, y, z);
      camera.up.set(0, 1, 0);
      camera.lookAt(center);
      camera.updateProjectionMatrix();

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!controls) return;
          controls.target.copy(center);
          if (controls.target0) controls.target0.copy(center);
          if (controls.position0) controls.position0.set(x, y, z);
          controls.update();
          controls.enabled = true;
        });
      });
    },
    [camera, objectRef, controlsRef]
  );

  useEffect(() => {
    if (!objectRef.current) return;
    if (lastFitKey.current === fitKey) return;

    const id = requestAnimationFrame(() => {
      moveCameraTo('front');
      lastFitKey.current = fitKey;
    });

    return () => cancelAnimationFrame(id);
  }, [fitKey, moveCameraTo, objectRef]);

  useEffect(() => {
    if (!viewCommand) return;

    const raf = requestAnimationFrame(() => {
      moveCameraTo(viewCommand.preset);
    });

    return () => cancelAnimationFrame(raf);
  }, [viewCommand, moveCameraTo]);

  return null;
}

function FullModel({
  parts,
  armGlbUrl,
  legGlbUrl,
  legColorHex,
  fabricImageUrl,
  onBuilt,
}) {
  const [node, setNode] = useState(null);

  const legMeshSetRef = useRef(new Set());
  const sofaMeshSetRef = useRef(new Set());

  const legColorHexRef = useRef(legColorHex);
  const fabricImageUrlRef = useRef(fabricImageUrl);

  legColorHexRef.current = legColorHex;
  fabricImageUrlRef.current = fabricImageUrl;

  function applyLegColor(meshSet, colorHex) {
    if (!colorHex || !meshSet.size) return;

    const paint = (m) => {
      const mm = m.clone();
      mm.map = null;
      mm.color = new THREE.Color(colorHex);
      mm.side = THREE.DoubleSide;
      mm.needsUpdate = true;
      return mm;
    };

    meshSet.forEach((obj) => {
      if (!obj.isMesh || !obj.material) return;

      obj.material = Array.isArray(obj.material)
        ? obj.material.map(paint)
        : paint(obj.material);
    });
  }

  function applySofaWhite(meshSet) {
    if (!meshSet.size) return;

    const setWhite = (m) => {
      const mm = m.clone();
      mm.map = null;
      mm.color = new THREE.Color('#ffffff');
      mm.side = THREE.DoubleSide;
      mm.needsUpdate = true;
      return mm;
    };

    meshSet.forEach((obj) => {
      if (!obj.isMesh || !obj.material) return;

      obj.material = Array.isArray(obj.material)
        ? obj.material.map(setWhite)
        : setWhite(obj.material);
    });
  }

  function loadAndApplyFabric(sofaMeshSet, imageUrl, legMeshSet, colorHex) {
    if (!imageUrl) return () => {};
    let cancelled = false;

    dlog('[fabric] loading =>', imageUrl);

    new THREE.TextureLoader().load(
      imageUrl,
      (texture) => {
        if (cancelled) return;

        dlog('[fabric] loaded =>', imageUrl);

        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(3, 3);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.needsUpdate = true;

        const applyFabric = (m) => {
          const mm = m.clone();
          mm.map = texture;
          mm.color = new THREE.Color('#ffffff');
          mm.side = THREE.DoubleSide;
          mm.needsUpdate = true;
          return mm;
        };

        sofaMeshSet.forEach((obj) => {
          if (!obj.isMesh || !obj.material) return;

          obj.material = Array.isArray(obj.material)
            ? obj.material.map(applyFabric)
            : applyFabric(obj.material);
        });

        applyLegColor(legMeshSet, colorHex);
      },
      undefined,
      (err) => console.error('[fabric] load failed =>', imageUrl, err)
    );

    return () => {
      cancelled = true;
    };
  }

  useEffect(() => {
    let cancelled = false;
    let cancelFabric = () => {};

    async function build() {
      dlog('[FullModel] build start =>', {
        armGlbUrl,
        legGlbUrl,
        fabricImageUrl,
        partsCount: parts.length,
      });

      legMeshSetRef.current = new Set();
      sofaMeshSetRef.current = new Set();

      const root = new THREE.Group();
      const legMeshes = new Set();
      const sofaMeshes = new Set();

      const armCandidates = [];
      let bodyRootBox = null;

      for (const part of parts) {
        // Skip arm parts with null glb if custom arm selected
        if (isArmPart(part) && armGlbUrl && !part?.glbUrl) {
          dlog('[FullModel] skipping null-glb arm part =>', part.name);
          continue;
        }

        if (!part?.glbUrl) continue;

        try {
          dlog('[FullModel] processing part =>', {
            id: part.id,
            name: part.name,
            categoryTitle: part.categoryTitle,
            glbUrl: part.glbUrl,
            isLeg: isLegPart(part),
            isArm: isArmPart(part),
          });

          const gltf = await loadGlb(`${API_BASE}${part.glbUrl}`);
          if (cancelled) return;

          const scene = cloneScene(gltf.scene);

          if (isLegPart(part)) {
            if (!legGlbUrl) {
              dlog('[FullModel] using built-in leg =>', part.name);
              scene.traverse((obj) => {
                if (obj.isMesh) legMeshes.add(obj);
              });
              root.add(scene);
            } else {
              dlog('[FullModel] skipping built-in leg =>', part.name);
            }
            continue;
          }

          if (isArmPart(part)) {
            const box = getBox(scene);
            const center = box?.getCenter(new THREE.Vector3()) || null;
            const side = inferArmSide(part);

            dlog('[FullModel] arm part detected =>', {
              name: part.name,
              side,
              hasBox: !!box,
              centerX: center?.x ?? null,
              armGlbUrl,
            });

            if (armGlbUrl) {
              if (box && center) {
                armCandidates.push({
                  partName: part.name,
                  side,
                  centerX: center.x,
                  box: box.clone(),
                });
              }
              continue;
            }

            scene.traverse((obj) => {
              if (!obj.isMesh) return;
              sofaMeshes.add(obj);
            });
            root.add(scene);
            continue;
          }

          scene.traverse((obj) => {
            if (!obj.isMesh) return;

            if (isMeshALeg(obj)) legMeshes.add(obj);
            else sofaMeshes.add(obj);
          });

          root.add(scene);
        } catch (err) {
          console.error('[FullModel] part load failed =>', part?.name, err);
        }
      }

      // build body box from current root, without custom arms
      bodyRootBox = getBox(root);

      let leftAnchor = null;
      let rightAnchor = null;

      if (armCandidates.length > 0) {
        const explicitLeft = armCandidates.find((a) => a.side === 'left');
        const explicitRight = armCandidates.find((a) => a.side === 'right');

        if (explicitLeft) leftAnchor = explicitLeft.box;
        if (explicitRight) rightAnchor = explicitRight.box;

        if (!leftAnchor || !rightAnchor) {
          const sortedByX = [...armCandidates].sort((a, b) => a.centerX - b.centerX);

          if (!leftAnchor && sortedByX[0]) leftAnchor = sortedByX[0].box;
          if (!rightAnchor && sortedByX[sortedByX.length - 1]) {
            rightAnchor = sortedByX[sortedByX.length - 1].box;
          }
        }
      }

      // FALLBACK: no original arm GLBs, estimate from sofa body
      if ((!leftAnchor || !rightAnchor) && bodyRootBox) {
        dlog('[FullModel] using estimated arm anchors from sofa body');

        if (!leftAnchor) {
          leftAnchor = createEstimatedArmAnchor(bodyRootBox, 'left');
        }

        if (!rightAnchor) {
          rightAnchor = createEstimatedArmAnchor(bodyRootBox, 'right');
        }
      }

      dlog('[FullModel] resolved arm anchors =>', {
        candidateCount: armCandidates.length,
        leftAnchor: !!leftAnchor,
        rightAnchor: !!rightAnchor,
        candidates: armCandidates.map((a) => ({
          partName: a.partName,
          side: a.side,
          centerX: a.centerX,
        })),
      });

      if (armGlbUrl) {
        try {
          dlog('[FullModel] loading replacement arm =>', armGlbUrl);

          const armGltf = await loadGlb(armGlbUrl);
          if (cancelled) return;

          if (leftAnchor) {
            const leftArm = cloneScene(armGltf.scene);
            fitArmToAnchor(leftArm, leftAnchor, false);
            leftArm.traverse((obj) => {
              if (obj.isMesh) sofaMeshes.add(obj);
            });
            root.add(leftArm);
            dlog('[FullModel] left replacement arm added');
          } else {
            dwarn('[FullModel] left arm anchor missing');
          }

          if (rightAnchor) {
            const rightArm = cloneScene(armGltf.scene);
            fitArmToAnchor(rightArm, rightAnchor, true);
            rightArm.traverse((obj) => {
              if (obj.isMesh) sofaMeshes.add(obj);
            });
            root.add(rightArm);
            dlog('[FullModel] right replacement arm added');
          } else {
            dwarn('[FullModel] right arm anchor missing');
          }
        } catch (err) {
          console.error('[FullModel] replacement arm failed =>', armGlbUrl, err);
        }
      }

      if (legGlbUrl) {
        try {
          dlog('[FullModel] loading replacement leg =>', legGlbUrl);

          const legGltf = await loadGlb(legGlbUrl);
          if (cancelled) return;

          const legScene = cloneScene(legGltf.scene);
          legScene.traverse((obj) => {
            if (obj.isMesh) legMeshes.add(obj);
          });
          root.add(legScene);
        } catch (err) {
          console.error('[FullModel] replacement leg failed =>', legGlbUrl, err);
        }
      }

      if (cancelled) return;

      centerGroupToView(root, 6.4);

      legMeshSetRef.current = legMeshes;
      sofaMeshSetRef.current = sofaMeshes;

      dlog('[FullModel] mesh summary =>', {
        sofaMeshCount: sofaMeshes.size,
        legMeshCount: legMeshes.size,
      });

      applySofaWhite(sofaMeshes);

      const fabric = fabricImageUrlRef.current;
      const legColor = legColorHexRef.current;

      if (fabric) {
        cancelFabric = loadAndApplyFabric(sofaMeshes, fabric, legMeshes, legColor);
      } else {
        applyLegColor(legMeshes, legColor);
      }

      setNode(root);
      onBuilt?.();
      dlog('[FullModel] build complete');
    }

    build();

    return () => {
      cancelled = true;
      cancelFabric();
    };
  }, [parts, armGlbUrl, legGlbUrl, fabricImageUrl, legColorHex, onBuilt]);

  useEffect(() => {
    if (!legMeshSetRef.current.size) return;
    dlog('[FullModel] reapply leg color =>', legColorHex);
    applyLegColor(legMeshSetRef.current, legColorHex);
  }, [legColorHex, node]);

  useEffect(() => {
    if (!sofaMeshSetRef.current.size) return;
    dlog('[FullModel] reapply fabric =>', fabricImageUrl);

    applySofaWhite(sofaMeshSetRef.current);

    const cancel = loadAndApplyFabric(
      sofaMeshSetRef.current,
      fabricImageUrl,
      legMeshSetRef.current,
      legColorHex
    );

    return cancel;
  }, [fabricImageUrl, node, legColorHex]);

  return node ? <primitive object={node} /> : null;
}

function SingleModel({ url, colorHex, onBuilt }) {
  const [node, setNode] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function build() {
      if (!url) {
        setNode(null);
        return;
      }

      try {
        dlog('[SingleModel] loading =>', url);

        const gltf = await loadGlb(url);
        if (cancelled) return;

        const scene = cloneScene(gltf.scene);

        if (colorHex) {
          scene.traverse((obj) => {
            if (!obj.isMesh || !obj.material) return;

            if (Array.isArray(obj.material)) {
              obj.material = obj.material.map((m) => {
                const mm = m.clone();
                mm.map = null;
                mm.color = new THREE.Color(colorHex);
                mm.side = THREE.DoubleSide;
                mm.needsUpdate = true;
                return mm;
              });
            } else {
              const mm = obj.material.clone();
              mm.map = null;
              mm.color = new THREE.Color(colorHex);
              mm.side = THREE.DoubleSide;
              mm.needsUpdate = true;
              obj.material = mm;
            }
          });
        }

        centerObject(scene);
        scaleObjectToTarget(scene, 5.0);

        if (!cancelled) {
          setNode(scene);
          onBuilt?.();
          dlog('[SingleModel] built =>', url);
        }
      } catch (err) {
        console.error('[SingleModel] load failed =>', url, err);
        if (!cancelled) setNode(null);
      }
    }

    build();

    return () => {
      cancelled = true;
    };
  }, [url, colorHex, onBuilt]);

  return node ? <primitive object={node} /> : null;
}

const VIEW_BUTTONS = [
  { key: 'front', label: '⊡', title: 'Front View (Reset)' },
  { key: 'back', label: '↓', title: 'Back View' },
  { key: 'left', label: '←', title: 'Left View' },
  { key: 'right', label: '→', title: 'Right View' },
  { key: 'top', label: '⊙', title: 'Top View' },
];

function ViewControls({ activePreset, onSelect }) {
  return (
    <div
      style={{
        position: 'absolute',
        top: 12,
        right: 12,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        zIndex: 10,
      }}
    >
      {VIEW_BUTTONS.map((btn) => (
        <button
          key={btn.key}
          title={btn.title}
          onClick={() => onSelect(btn.key)}
          style={{
            width: 36,
            height: 36,
            borderRadius: 8,
            border:
              activePreset === btn.key
                ? '1.5px solid #7eb8f7'
                : '1.5px solid rgba(255,255,255,0.15)',
            background:
              activePreset === btn.key
                ? 'rgba(126,184,247,0.18)'
                : 'rgba(255,255,255,0.06)',
            color: activePreset === btn.key ? '#7eb8f7' : 'rgba(255,255,255,0.7)',
            fontSize: 16,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(6px)',
            transition: 'all 0.15s ease',
          }}
        >
          {btn.label}
        </button>
      ))}
    </div>
  );
}

export default function Product3DScene({
  parts = [],
  selectedPartId,
  viewMode,
  armGlbUrl = null,
  legGlbUrl = null,
  legColorHex = null,
  fabricImageUrl = null,
}) {
  const objectRef = useRef(null);
  const controlsRef = useRef(null);

  const [fitTick, setFitTick] = useState(0);
  const [activePreset, setActivePreset] = useState('front');

  const cmdCounter = useRef(0);
  const [viewCommand, setViewCommand] = useState(null);

  const uploadedParts = useMemo(() => parts.filter((p) => p?.glbUrl || isArmPart(p)), [parts]);

  const selectedPart = useMemo(
    () => parts.find((p) => String(p.id) === String(selectedPartId)),
    [parts, selectedPartId]
  );

  const selectedIsLeg = isLegPart(selectedPart);
  const selectedIsArm = isArmPart(selectedPart);
  const selectedUrl = selectedPart?.glbUrl ? `${API_BASE}${selectedPart.glbUrl}` : null;

  const showFull = viewMode === 'full';
  const showPart = viewMode === 'part-only' || viewMode === 'focus';

  const handleBuilt = useCallback(() => {
    setFitTick((v) => v + 1);
    setActivePreset('front');
  }, []);

  const fitKey = showFull
    ? `full-${uploadedParts.map((p) => p.id).join('-')}-${armGlbUrl || 'no-arm'}-${legGlbUrl || 'no-leg'}-${fitTick}`
    : `part-${selectedPart?.id || 'none'}-${viewMode}-${fitTick}`;

  const handleViewSelect = useCallback((preset) => {
    setActivePreset(preset);
    cmdCounter.current += 1;
    setViewCommand({ preset, id: cmdCounter.current });
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <ViewControls activePreset={activePreset} onSelect={handleViewSelect} />

      <Canvas
        camera={{ position: [6, 3, 6], fov: 35 }}
        shadows
        dpr={[1, 1]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.setClearColor('#091224');
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[8, 10, 8]} intensity={1.45} castShadow />
        <Environment preset="studio" />

        <group ref={objectRef}>
          {showFull && uploadedParts.length > 0 && (
            <FullModel
              parts={parts}
              armGlbUrl={armGlbUrl}
              legGlbUrl={legGlbUrl}
              legColorHex={legColorHex}
              fabricImageUrl={fabricImageUrl}
              onBuilt={handleBuilt}
            />
          )}

          {showPart && selectedIsLeg && (legGlbUrl || selectedUrl) && (
            <SingleModel
              url={legGlbUrl || selectedUrl}
              colorHex={legColorHex}
              onBuilt={handleBuilt}
            />
          )}

          {showPart && selectedIsArm && armGlbUrl && (
            <SingleModel
              url={armGlbUrl}
              onBuilt={handleBuilt}
            />
          )}

          {showPart && !selectedIsLeg && !selectedIsArm && selectedUrl && (
            <SingleModel url={selectedUrl} onBuilt={handleBuilt} />
          )}
        </group>

        <ContactShadows
          position={[0, -2.2, 0]}
          opacity={0.35}
          scale={12}
          blur={2.5}
          far={6}
        />

        <CameraController
          objectRef={objectRef}
          controlsRef={controlsRef}
          fitKey={fitKey}
          viewCommand={viewCommand}
        />

        <OrbitControls
          ref={controlsRef}
          enablePan
          enableZoom
          enableRotate
          rotateSpeed={0.9}
          zoomSpeed={1.1}
          panSpeed={0.8}
          target={[0, 0, 0]}
          minDistance={2}
          maxDistance={30}
          minPolarAngle={0}
          maxPolarAngle={Math.PI}
        />

        {showPart && selectedIsLeg && !legGlbUrl && !selectedUrl && (
          <LoaderText text="Please select a leg design" />
        )}

        {showPart && selectedIsArm && !armGlbUrl && (
          <LoaderText text="Please select an arm design" />
        )}

        {showPart && !selectedIsLeg && !selectedIsArm && !selectedUrl && (
          <LoaderText text="This part is not uploaded yet" />
        )}

        {showFull && uploadedParts.length === 0 && (
          <LoaderText text="No uploaded GLB parts found" />
        )}
      </Canvas>
    </div>
  );
}