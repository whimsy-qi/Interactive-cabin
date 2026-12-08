import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

/**
 * Loads a .glb model, normalizes its max dimension to `targetSize`,
 * aligns its bottom center to local (0, 0, 0), enables shadows,
 * and tags all child meshes for raycasting interactivity.
 */
export function loadNormalizedGLB({
  url,
  targetSize = 1.0,
  position = [0, 0, 0],
  rotationY = 0,
  interactiveId = null,
  label = null,
  parent,
  interactables = null,
  onLoaded = null
}) {
  const wrapper = new THREE.Group();
  wrapper.position.set(...position);
  wrapper.rotation.y = rotationY;
  parent.add(wrapper);

  if (interactiveId) {
    wrapper.userData.interactiveId = interactiveId;
    wrapper.userData.label = label;
    if (interactables) interactables.push(wrapper);
  }

  loader.load(
    url,
    (gltf) => {
      const root = gltf.scene;
      // Compute bounding box before scaling
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = targetSize / maxDim;
      root.scale.setScalar(scale);

      // Center X/Z and rest bottom cleanly on local Y = 0
      root.position.set(
        -center.x * scale,
        -box.min.y * scale,
        -center.z * scale
      );

      root.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          if (child.material) {
            child.material.envMapIntensity = 0.85;
          }
          if (interactiveId) {
            child.userData.interactiveId = interactiveId;
            child.userData.label = label;
          }
        }
      });

      wrapper.add(root);
      if (onLoaded) onLoaded(wrapper, root);
    },
    undefined,
    (err) => {
      console.warn(`Failed to load GLB ${url}:`, err);
    }
  );

  return wrapper;
}
