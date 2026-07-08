import * as THREE from 'three';
import { bumperSegmentMaterial, bungeeCordMaterial } from './materials.js';

const BUMPER_RADIUS = 0.28;
const BUMPER_GAP = 0.08;
const CORD_SPACING = 2.4; // ft between bungee attachment points
const CORD_RADIUS = 0.11;

function bumperRow(length, material) {
  const group = new THREE.Group();
  const segCount = Math.max(2, Math.round(length / 1.4));
  const segLength = length / segCount - BUMPER_GAP;
  const geo = new THREE.CylinderGeometry(BUMPER_RADIUS, BUMPER_RADIUS, Math.max(segLength, 0.1), 10);
  for (let i = 0; i < segCount; i++) {
    const seg = new THREE.Mesh(geo, material);
    seg.position.set(-length / 2 + (length / segCount) * (i + 0.5), 0, 0);
    seg.castShadow = true;
    group.add(seg);
  }
  return group;
}

function bungeeLoop(material) {
  const geo = new THREE.TorusGeometry(0.13, CORD_RADIUS * 0.4, 6, 12, Math.PI * 1.4);
  const loop = new THREE.Mesh(geo, material);
  loop.rotation.z = Math.PI * 0.2;
  return loop;
}

// Replaces a flat foam-strip screen border with individually segmented
// "Better Bumper" foam logs around all four edges, plus small bungee-cord
// loops at the tensioning points along the perimeter — the actual hardware
// Carl's Place screens use, rather than a single implied box.
export function buildScreenRigging({ centerX, screenWidth, screenTop, screenBottom, screenZ, hotspotId }) {
  const group = new THREE.Group();
  if (hotspotId) group.userData.hotspotId = hotspotId;

  const bumperMat = bumperSegmentMaterial();
  const cordMat = bungeeCordMaterial();
  const screenHeight = screenTop - screenBottom;
  const midY = (screenTop + screenBottom) / 2;
  const z = screenZ + 0.18;
  const outset = screenWidth / 2 + BUMPER_RADIUS;

  const top = bumperRow(screenWidth + BUMPER_RADIUS * 2, bumperMat);
  top.position.set(centerX, screenTop + BUMPER_RADIUS, z);
  group.add(top);

  const bottom = bumperRow(screenWidth + BUMPER_RADIUS * 2, bumperMat);
  bottom.position.set(centerX, screenBottom - BUMPER_RADIUS, z);
  group.add(bottom);

  const left = bumperRow(screenHeight + BUMPER_RADIUS * 2, bumperMat);
  left.rotation.z = Math.PI / 2;
  left.position.set(centerX - outset, midY, z);
  group.add(left);

  const right = bumperRow(screenHeight + BUMPER_RADIUS * 2, bumperMat);
  right.rotation.z = Math.PI / 2;
  right.position.set(centerX + outset, midY, z);
  group.add(right);

  // Bungee loops along top and bottom edges
  const cordCount = Math.max(3, Math.round(screenWidth / CORD_SPACING));
  for (let i = 0; i <= cordCount; i++) {
    const x = centerX - screenWidth / 2 + (screenWidth / cordCount) * i;
    const loopTop = bungeeLoop(cordMat);
    loopTop.position.set(x, screenTop + BUMPER_RADIUS * 0.3, z + 0.1);
    group.add(loopTop);

    const loopBottom = bungeeLoop(cordMat);
    loopBottom.position.set(x, screenBottom - BUMPER_RADIUS * 0.3, z + 0.1);
    loopBottom.rotation.z += Math.PI;
    group.add(loopBottom);
  }

  // Bungee loops along the side edges
  const sideCordCount = Math.max(2, Math.round(screenHeight / CORD_SPACING));
  for (let i = 0; i <= sideCordCount; i++) {
    const y = screenBottom + (screenHeight / sideCordCount) * i;
    const loopLeft = bungeeLoop(cordMat);
    loopLeft.position.set(centerX - outset * 0.94, y, z + 0.1);
    loopLeft.rotation.z += Math.PI / 2;
    group.add(loopLeft);

    const loopRight = bungeeLoop(cordMat);
    loopRight.position.set(centerX + outset * 0.94, y, z + 0.1);
    loopRight.rotation.z += -Math.PI / 2;
    group.add(loopRight);
  }

  return group;
}
