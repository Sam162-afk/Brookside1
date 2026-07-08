import * as THREE from 'three';
import {
  BAY_WIDTH,
  BAY_DEPTH,
  LOUNGE_DEPTH,
  CEILING_HEIGHT,
  SCREEN_WIDTH,
  SCREEN_BOTTOM,
  SCREEN_TOP,
  SCREEN_Z,
  MAT_WIDTH,
  MAT_DEPTH,
  MAT_NEAR_Z,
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
  turfMaterial,
  screenMaterial,
  matBorderMaterial,
  matSurfaceMaterial,
  stationPlasticMaterial,
  monitorScreenMaterial,
  curtainMaterial,
} from './materials.js';
import { addBaySpotlight } from './lighting.js';
import { makeTextSprite } from './labels.js';
import { buildFoamPanelWall, buildCornerPost } from './foamWall.js';
import { buildScreenRigging } from './screenRigging.js';
import { buildLaunchMonitor } from './launchMonitor.js';
import { buildConstructionCutaway } from './constructionCutaway.js';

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
  mesh.userData.hotspotId = 'screen-assembly';
  group.add(mesh);

  const rigging = buildScreenRigging({
    centerX,
    screenWidth: SCREEN_WIDTH,
    screenTop: SCREEN_TOP,
    screenBottom: SCREEN_BOTTOM,
    screenZ: SCREEN_Z,
    hotspotId: 'screen-assembly',
  });
  group.add(rigging);

  // Top curtain fabric filling the gap to the ceiling
  const curtain = new THREE.Mesh(
    new THREE.PlaneGeometry(SCREEN_WIDTH + 1.2, CEILING_HEIGHT - SCREEN_TOP),
    curtainMaterial()
  );
  curtain.position.set(centerX, (CEILING_HEIGHT + SCREEN_TOP) / 2, SCREEN_Z + 0.2);
  curtain.userData.hotspotId = 'screen-assembly';
  group.add(curtain);
}

function buildHittingMat(group, centerX) {
  const border = new THREE.Mesh(
    new THREE.BoxGeometry(MAT_WIDTH + 0.6, MAT_HEIGHT, MAT_DEPTH + 0.6),
    matBorderMaterial()
  );
  border.position.set(centerX, MAT_HEIGHT / 2, MAT_CENTER_Z);
  border.receiveShadow = true;
  border.userData.hotspotId = 'hitting-mat';
  group.add(border);

  const surface = new THREE.Mesh(
    new THREE.BoxGeometry(MAT_WIDTH, MAT_HEIGHT * 0.6, MAT_DEPTH),
    matSurfaceMaterial()
  );
  surface.position.set(centerX, MAT_HEIGHT * 0.8, MAT_CENTER_Z);
  surface.receiveShadow = true;
  surface.userData.hotspotId = 'hitting-mat';
  group.add(surface);
}

function buildProjector(group, centerX) {
  const projGroup = new THREE.Group();
  projGroup.userData.hotspotId = 'projector';

  const standoff = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, CEILING_HEIGHT - PROJECTOR_Y, 8),
    new THREE.MeshStandardMaterial({ color: 0x111111 })
  );
  standoff.position.set(centerX, (CEILING_HEIGHT + PROJECTOR_Y) / 2, PROJECTOR_Z);
  projGroup.add(standoff);

  const mountPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.05, 12),
    new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.4, metalness: 0.5 })
  );
  mountPlate.position.set(centerX, PROJECTOR_Y + 0.18, PROJECTOR_Z);
  projGroup.add(mountPlate);

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.35, 0.6),
    new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.5 })
  );
  box.position.set(centerX, PROJECTOR_Y, PROJECTOR_Z);
  box.lookAt(centerX, SCREEN_TOP * 0.6, SCREEN_Z);
  projGroup.add(box);

  const lens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.08, 12),
    new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.2, metalness: 0.6 })
  );
  lens.position.copy(box.position);
  lens.rotation.copy(box.rotation);
  lens.translateZ(0.32);
  lens.rotateX(Math.PI / 2);
  projGroup.add(lens);

  group.add(projGroup);
}

function buildStation(group, index, bayX0, bayX1) {
  const stationGroup = new THREE.Group();
  stationGroup.userData.hotspotId = 'pc-station';

  // Station sits on the right-side bay wall near the hitting position, angled toward the mat.
  const wallX = bayX1 - 0.15;

  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 2.2), stationPlasticMaterial());
  shelf.position.set(wallX, STATION_Y, STATION_Z);
  shelf.rotation.y = THREE.MathUtils.degToRad(-25);
  stationGroup.add(shelf);

  const towerMat = stationPlasticMaterial();
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.9, 0.4), towerMat);
  tower.position.set(wallX - 0.15, STATION_Y + 0.5, STATION_Z - 0.6);
  stationGroup.add(tower);

  // Front accent strip, a nod to the gaming-PC RGB front panel
  const accent = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.75, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x2a8cff, emissive: 0x2a8cff, emissiveIntensity: 0.9 })
  );
  accent.position.set(wallX - 0.15 + 0.16, STATION_Y + 0.5, STATION_Z - 0.6 + 0.19);
  stationGroup.add(accent);

  // Vent lines on the tower side
  for (let i = 0; i < 4; i++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.01), towerMat);
    vent.position.set(wallX - 0.15, STATION_Y + 0.25 + i * 0.12, STATION_Z - 0.6 + 0.21);
    stationGroup.add(vent);
  }

  const monitorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.04), stationPlasticMaterial());
  const monitorScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.3), monitorScreenMaterial());
  monitorScreen.position.z = 0.025;
  const monitorGroup = new THREE.Group();
  monitorGroup.add(monitorFrame, monitorScreen);
  monitorGroup.position.set(wallX - 0.2, STATION_Y + 0.3, STATION_Z + 0.5);
  monitorGroup.rotation.y = THREE.MathUtils.degToRad(-160);
  stationGroup.add(monitorGroup);

  // Monitor stand
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.15, 8), stationPlasticMaterial());
  stand.position.set(wallX - 0.2, STATION_Y + 0.12, STATION_Z + 0.5);
  stationGroup.add(stand);

  group.add(stationGroup);
}

export function buildBay(scene, index) {
  const group = new THREE.Group();
  const centerX = bayCenterX(index);
  const [x0, x1] = bayXRange(index);
  const dividerHeight = CEILING_HEIGHT;
  const wallCenterZ = LOUNGE_DEPTH + BAY_DEPTH / 2;

  // Turf floor
  const turf = new THREE.Mesh(new THREE.PlaneGeometry(BAY_WIDTH, BAY_DEPTH), turfMaterial());
  turf.rotation.x = -Math.PI / 2;
  turf.position.set(centerX, 0, wallCenterZ);
  turf.receiveShadow = true;
  turf.userData.hotspotId = 'turf';
  group.add(turf);

  // Left divider wall, tiled as individual acoustic foam panels (shared boundary —
  // last bay also gets a closing right wall)
  const leftWall = buildFoamPanelWall({
    width: BAY_DEPTH,
    height: dividerHeight,
    position: new THREE.Vector3(x0, dividerHeight / 2, wallCenterZ),
    rotationY: Math.PI / 2,
    hotspotId: 'bay-wall',
  });
  group.add(leftWall);

  // Trim posts cap the wall's exposed front (lounge-facing) and back edges
  // so the divider reads as a finished, enclosed partition rather than a
  // flat sheet with a raw open end.
  const backZ = LOUNGE_DEPTH + BAY_DEPTH;
  group.add(buildCornerPost({ position: { x: x0, z: LOUNGE_DEPTH }, height: dividerHeight, hotspotId: 'bay-wall' }));
  group.add(buildCornerPost({ position: { x: x0, z: backZ }, height: dividerHeight, hotspotId: 'bay-wall' }));

  if (index === 2) {
    const rightWall = buildFoamPanelWall({
      width: BAY_DEPTH,
      height: dividerHeight,
      position: new THREE.Vector3(x1, dividerHeight / 2, wallCenterZ),
      rotationY: -Math.PI / 2,
      hotspotId: 'bay-wall',
    });
    group.add(rightWall);
    group.add(buildCornerPost({ position: { x: x1, z: LOUNGE_DEPTH }, height: dividerHeight, hotspotId: 'bay-wall' }));
    group.add(buildCornerPost({ position: { x: x1, z: backZ }, height: dividerHeight, hotspotId: 'bay-wall' }));
  }

  buildScreen(group, centerX);
  buildHittingMat(group, centerX);
  buildProjector(group, centerX);
  buildStation(group, index, x0, x1);

  const launchMonitor = buildLaunchMonitor({ centerX, z: MAT_NEAR_Z - 3.5 });
  group.add(launchMonitor);

  // One instructive construction cutaway, shown only in bay 1, low on the
  // entrance-side corner of the left divider wall.
  if (index === 0) {
    const cutaway = buildConstructionCutaway({
      position: new THREE.Vector3(x0 + 0.25, 0, LOUNGE_DEPTH + 1.8),
      rotationY: Math.PI / 2,
      hotspotId: 'bay-wall',
    });
    group.add(cutaway);
  }

  const spot = addBaySpotlight(scene, new THREE.Vector3(centerX, 0, MAT_CENTER_Z));

  // SpotLight has no geometry of its own to raycast against — give it a
  // visible housing fixture (also the thing a real spotlight would be
  // clicking on) positioned at the same point.
  const fixture = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.16, 0.3, 12),
    new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.4, metalness: 0.5 })
  );
  fixture.position.copy(spot.position);
  fixture.userData.hotspotId = 'bay-spotlight';
  group.add(fixture);

  const label = makeTextSprite(`Bay ${index + 1}`);
  label.position.set(centerX, CEILING_HEIGHT - 1.2, LOUNGE_DEPTH + 1);
  group.add(label);

  scene.add(group);
  return { group, spot };
}
