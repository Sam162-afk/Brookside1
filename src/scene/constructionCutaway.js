import * as THREE from 'three';
import { studMaterial, osbMaterial, foamTileMaterial } from './materials.js';
import { makeTextSprite } from './labels.js';

const STUD_WIDTH = 0.15; // 2x4 actual width (1.5in) in feet, rounded for visibility
const STUD_DEPTH = 0.29; // 2x4 actual depth (3.5in) in feet
const STUD_SPACING = 1.33; // 16" on-center, standard framing spacing

// A small exploded-view "how this wall is built" detail: exposed 2x4 studs,
// then the OSB sheathing, then a foam tile, staggered outward in cross-section
// so all three construction layers are visible at once. Purely illustrative —
// grounds the framing/OSB/screw line items in something concrete without
// modeling full stud framing behind every finished (and therefore invisible)
// wall surface.
export function buildConstructionCutaway({ position, rotationY = 0, hotspotId }) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = rotationY;
  if (hotspotId) group.userData.hotspotId = hotspotId;

  const width = 2.2;
  const height = 3;
  const studMat = studMaterial();

  for (let i = 0; i < 3; i++) {
    const stud = new THREE.Mesh(new THREE.BoxGeometry(STUD_WIDTH, height, STUD_DEPTH), studMat);
    stud.position.set(-width / 2 + i * STUD_SPACING * 0.75, height / 2, 0);
    stud.castShadow = true;
    group.add(stud);
  }

  const osb = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.06), osbMaterial());
  osb.position.set(0, height / 2, STUD_DEPTH / 2 + 0.05);
  osb.castShadow = true;
  group.add(osb);

  const foam = new THREE.Mesh(new THREE.BoxGeometry(width * 0.62, height * 0.62, 0.15), foamTileMaterial());
  foam.position.set(-width * 0.15, height * 0.55, STUD_DEPTH / 2 + 0.15);
  foam.castShadow = true;
  group.add(foam);

  const label = makeTextSprite('Wall Construction', { fontSize: 40 });
  label.position.set(0, height + 0.5, 0.3);
  group.add(label);

  return group;
}
