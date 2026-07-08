import * as THREE from 'three';
import { foamTileMaterial } from './materials.js';

const TILE_SIZE = 2; // ft — real acoustic foam panel module
const TILE_THICKNESS = 0.15;
const TILE_GAP = 0.03;

const geometryCache = new Map();
function tileGeometry(tileW, tileH) {
  const key = `${tileW.toFixed(3)}x${tileH.toFixed(3)}`;
  if (!geometryCache.has(key)) {
    geometryCache.set(key, new THREE.BoxGeometry(tileW - TILE_GAP, tileH - TILE_GAP, TILE_THICKNESS));
  }
  return geometryCache.get(key);
}

let sharedMaterial = null;
function sharedFoamMaterial() {
  if (!sharedMaterial) sharedMaterial = foamTileMaterial();
  return sharedMaterial;
}

// Builds a wall as a grid of individually-placed acoustic foam panels
// (~2x2ft real panel module, via one InstancedMesh so tile count doesn't
// add draw calls) instead of a single continuous plane — panel seams read
// as real construction rather than an implied repeating texture.
// `width`/`height` are the wall's footprint, `position` its center, and
// `rotationY` matches how an equivalent PlaneGeometry wall would be rotated
// (local Z is the outward-facing normal, same convention as the old walls).
export function buildFoamPanelWall({ width, height, position, rotationY = 0, hotspotId }) {
  const cols = Math.max(1, Math.round(width / TILE_SIZE));
  const rows = Math.max(1, Math.round(height / TILE_SIZE));
  const tileW = width / cols;
  const tileH = height / rows;

  const mesh = new THREE.InstancedMesh(tileGeometry(tileW, tileH), sharedFoamMaterial(), cols * rows);
  mesh.receiveShadow = true;
  mesh.position.copy(position);
  mesh.rotation.y = rotationY;
  if (hotspotId) mesh.userData.hotspotId = hotspotId;

  const dummy = new THREE.Object3D();
  let i = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      dummy.position.set(-width / 2 + tileW * (col + 0.5), -height / 2 + tileH * (row + 0.5), 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      i++;
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}
