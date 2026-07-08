import * as THREE from 'three';
import { foamTileMaterial, osbMaterial, studMaterial } from './materials.js';

const TILE_SIZE = 2; // ft — real acoustic foam panel module
const TILE_THICKNESS = 0.15;
const TILE_GAP = 0.03;
const OSB_THICKNESS = 0.06;
const STUD_DEPTH = 0.29; // 2x4 actual depth (3.5in)
const WALL_GAP = 0.02; // small air gap between foam face and OSB backing

const geometryCache = new Map();
function tileGeometry(tileW, tileH) {
  const key = `${tileW.toFixed(3)}x${tileH.toFixed(3)}`;
  if (!geometryCache.has(key)) {
    geometryCache.set(key, new THREE.BoxGeometry(tileW - TILE_GAP, tileH - TILE_GAP, TILE_THICKNESS));
  }
  return geometryCache.get(key);
}

let sharedFoamMat = null;
function sharedFoamMaterial() {
  if (!sharedFoamMat) sharedFoamMat = foamTileMaterial();
  return sharedFoamMat;
}

let sharedOSBMat = null;
function sharedOSBMaterial() {
  if (!sharedOSBMat) sharedOSBMat = osbMaterial();
  return sharedOSBMat;
}

let sharedStudMat = null;
function sharedStudMaterial() {
  if (!sharedStudMat) sharedStudMat = studMaterial();
  return sharedStudMat;
}

// Builds a real assembled wall: an OSB-sheathed stud-depth backing box behind
// a grid of individually-placed acoustic foam panels (~2x2ft real panel
// module, via one InstancedMesh so tile count doesn't add draw calls) —
// giving the wall true thickness and a visible layered edge, instead of a
// single paper-thin plane. `width`/`height` are the wall's footprint,
// `position` its center, and `rotationY` matches how an equivalent
// PlaneGeometry wall would be rotated (local Z is the outward normal).
export function buildFoamPanelWall({ width, height, position, rotationY = 0, hotspotId }) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;
  if (hotspotId) group.userData.hotspotId = hotspotId;

  // OSB + stud backing, set back behind the foam face so the assembly has
  // real depth (stud depth + OSB + air gap + foam)
  const backing = new THREE.Mesh(new THREE.BoxGeometry(width, height, OSB_THICKNESS), sharedOSBMaterial());
  backing.position.z = -STUD_DEPTH - WALL_GAP;
  backing.castShadow = true;
  backing.receiveShadow = true;
  group.add(backing);

  // Studs run slightly taller than the finished wall and poke up past the top
  // edge — since no roof/ceiling is rendered, this makes real individual
  // framing boards visible from above on every wall, not just one cutaway.
  const studSpacing = 1.33; // 16" on-center
  const studProtrusion = 0.25;
  const studCount = Math.max(2, Math.round(width / studSpacing));
  for (let i = 0; i <= studCount; i++) {
    const stud = new THREE.Mesh(new THREE.BoxGeometry(0.15, height + studProtrusion, STUD_DEPTH), sharedStudMaterial());
    stud.position.set(-width / 2 + (width / studCount) * i, studProtrusion / 2, -STUD_DEPTH / 2 - WALL_GAP);
    stud.castShadow = true;
    group.add(stud);
  }

  const cols = Math.max(1, Math.round(width / TILE_SIZE));
  const rows = Math.max(1, Math.round(height / TILE_SIZE));
  const tileW = width / cols;
  const tileH = height / rows;

  const mesh = new THREE.InstancedMesh(tileGeometry(tileW, tileH), sharedFoamMaterial(), cols * rows);
  mesh.receiveShadow = true;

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
  group.add(mesh);

  return group;
}

// A vertical trim post covering an exposed wall edge/corner (e.g. where a
// bay divider meets the front wall or back wall) — reads as a finished,
// capped corner instead of a raw open edge.
export function buildCornerPost({ position, height, hotspotId }) {
  const post = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, height, STUD_DEPTH + 0.1),
    sharedOSBMaterial()
  );
  post.position.set(position.x, height / 2, position.z);
  post.castShadow = true;
  post.receiveShadow = true;
  if (hotspotId) post.userData.hotspotId = hotspotId;
  return post;
}
