import * as THREE from 'three';
import {
  BAY_WIDTH,
  BAY_DEPTH,
  LOUNGE_DEPTH,
  FACILITY_DEPTH,
  CEILING_HEIGHT,
  SCREEN_WIDTH,
  SCREEN_BOTTOM,
  SCREEN_TOP,
  SCREEN_Z,
  MAT_WIDTH,
  MAT_DEPTH,
  MAT_CENTER_Z,
  MAT_HEIGHT,
  PROJECTOR_Z,
  PROJECTOR_Y,
  STATION_Z,
  STATION_Y,
  bayCenterX,
  bayXRange,
} from '../utils/constants.js';
import {
  pyramidWallMaterial,
  turfMaterial,
  screenMaterial,
  blackFoamMaterial,
  matBorderMaterial,
  matSurfaceMaterial,
  stationPlasticMaterial,
  monitorScreenMaterial,
  curtainMaterial,
} from './materials.js';
import { addBaySpotlight } from './lighting.js';
import { makeTextSprite } from './labels.js';

function buildScreen(group, centerX) {
  const segments = 24;
  const geo = new THREE.PlaneGeometry(SCREEN_WIDTH, SCREEN_TOP - SCREEN_BOTTOM, segments, 1);
  const pos = geo.attributes.position;
  const bow = 0.4; // ft, bungee-cord curve at center tapering to 0 at edges
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = x / (SCREEN_WIDTH / 2); // -1..1
    const z = -bow * (1 - t * t);
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, screenMaterial());
  mesh.position.set(centerX, (SCREEN_TOP + SCREEN_BOTTOM) / 2, SCREEN_Z);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  group.add(mesh);

  // Black foam bumper border (top/bottom/left/right strips), a few inches proud of the screen
  const foamMat = blackFoamMaterial();
  const borderZ = SCREEN_Z + 0.15;
  const stripThickness = 0.6;

  const top = new THREE.Mesh(new THREE.BoxGeometry(SCREEN_WIDTH + stripThickness * 2, stripThickness, 0.3), foamMat);
  top.position.set(centerX, SCREEN_TOP + stripThickness / 2, borderZ);
  group.add(top);

  const bottom = new THREE.Mesh(new THREE.BoxGeometry(SCREEN_WIDTH + stripThickness * 2, stripThickness, 0.3), foamMat);
  bottom.position.set(centerX, SCREEN_BOTTOM - stripThickness / 2, borderZ);
  group.add(bottom);

  const left = new THREE.Mesh(new THREE.BoxGeometry(stripThickness, SCREEN_TOP - SCREEN_BOTTOM, 0.3), foamMat);
  left.position.set(centerX - SCREEN_WIDTH / 2 - stripThickness / 2, (SCREEN_TOP + SCREEN_BOTTOM) / 2, borderZ);
  group.add(left);

  const right = new THREE.Mesh(new THREE.BoxGeometry(stripThickness, SCREEN_TOP - SCREEN_BOTTOM, 0.3), foamMat);
  right.position.set(centerX + SCREEN_WIDTH / 2 + stripThickness / 2, (SCREEN_TOP + SCREEN_BOTTOM) / 2, borderZ);
  group.add(right);

  // Top curtain fabric filling the gap to the ceiling
  const curtain = new THREE.Mesh(
    new THREE.PlaneGeometry(SCREEN_WIDTH + stripThickness * 2, CEILING_HEIGHT - SCREEN_TOP),
    curtainMaterial()
  );
  curtain.position.set(centerX, (CEILING_HEIGHT + SCREEN_TOP) / 2, SCREEN_Z + 0.2);
  group.add(curtain);
}

function buildHittingMat(group, centerX) {
  const border = new THREE.Mesh(
    new THREE.BoxGeometry(MAT_WIDTH + 0.6, MAT_HEIGHT, MAT_DEPTH + 0.6),
    matBorderMaterial()
  );
  border.position.set(centerX, MAT_HEIGHT / 2, MAT_CENTER_Z);
  border.receiveShadow = true;
  group.add(border);

  const surface = new THREE.Mesh(
    new THREE.BoxGeometry(MAT_WIDTH, MAT_HEIGHT * 0.6, MAT_DEPTH),
    matSurfaceMaterial()
  );
  surface.position.set(centerX, MAT_HEIGHT * 0.8, MAT_CENTER_Z);
  surface.receiveShadow = true;
  group.add(surface);
}

function buildProjector(group, centerX) {
  const standoff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, CEILING_HEIGHT - PROJECTOR_Y, 8),
    new THREE.MeshStandardMaterial({ color: 0x111111 })
  );
  standoff.position.set(centerX, (CEILING_HEIGHT + PROJECTOR_Y) / 2, PROJECTOR_Z);
  group.add(standoff);

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.35, 0.6),
    new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.5 })
  );
  box.position.set(centerX, PROJECTOR_Y, PROJECTOR_Z);
  box.lookAt(centerX, SCREEN_TOP * 0.6, SCREEN_Z);
  group.add(box);
}

function buildStation(group, index, bayX0, bayX1) {
  // Station sits on the right-side bay wall near the hitting position, angled toward the mat.
  const wallX = bayX1 - 0.15;

  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 2.2), stationPlasticMaterial());
  shelf.position.set(wallX, STATION_Y, STATION_Z);
  shelf.rotation.y = THREE.MathUtils.degToRad(-25);
  group.add(shelf);

  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.9, 0.4), stationPlasticMaterial());
  tower.position.set(wallX - 0.15, STATION_Y + 0.5, STATION_Z - 0.6);
  group.add(tower);

  const monitorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.04), stationPlasticMaterial());
  const monitorScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.3), monitorScreenMaterial());
  monitorScreen.position.z = 0.025;
  const monitorGroup = new THREE.Group();
  monitorGroup.add(monitorFrame, monitorScreen);
  monitorGroup.position.set(wallX - 0.2, STATION_Y + 0.3, STATION_Z + 0.5);
  monitorGroup.rotation.y = THREE.MathUtils.degToRad(-160);
  group.add(monitorGroup);
}

export function buildBay(scene, index) {
  const group = new THREE.Group();
  const centerX = bayCenterX(index);
  const [x0, x1] = bayXRange(index);
  const wallMat = pyramidWallMaterial();

  // Turf floor
  const turf = new THREE.Mesh(new THREE.PlaneGeometry(BAY_WIDTH, BAY_DEPTH), turfMaterial());
  turf.rotation.x = -Math.PI / 2;
  turf.position.set(centerX, 0, LOUNGE_DEPTH + BAY_DEPTH / 2);
  turf.receiveShadow = true;
  group.add(turf);

  // Left divider wall (shared boundary — last bay also gets a closing right wall)
  const dividerHeight = CEILING_HEIGHT;
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(BAY_DEPTH, dividerHeight), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(x0, dividerHeight / 2, LOUNGE_DEPTH + BAY_DEPTH / 2);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  if (index === 2) {
    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(BAY_DEPTH, dividerHeight), wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(x1, dividerHeight / 2, LOUNGE_DEPTH + BAY_DEPTH / 2);
    rightWall.receiveShadow = true;
    group.add(rightWall);
  }

  buildScreen(group, centerX);
  buildHittingMat(group, centerX);
  buildProjector(group, centerX);
  buildStation(group, index, x0, x1);

  const spot = addBaySpotlight(scene, new THREE.Vector3(centerX, 0, MAT_CENTER_Z));

  const label = makeTextSprite(`Bay ${index + 1}`);
  label.position.set(centerX, CEILING_HEIGHT - 1.2, LOUNGE_DEPTH + 1);
  group.add(label);

  scene.add(group);
  return { group, spot };
}
