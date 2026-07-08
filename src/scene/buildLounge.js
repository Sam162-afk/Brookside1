import * as THREE from 'three';
import {
  FACILITY_WIDTH,
  LOUNGE_DEPTH,
  BAY_WIDTH,
  BAY_COUNT,
  CEILING_HEIGHT,
} from '../utils/constants.js';
import { rubberFloorMaterial, chairMaterial, fixtureMaterial } from './materials.js';
import { addLoungeFixtures } from './lighting.js';
import { makeTextSprite } from './labels.js';
import { buildFoamPanelWall } from './foamWall.js';

function buildChairGeometry() {
  const seat = new THREE.BoxGeometry(0.55, 0.06, 0.55);
  const back = new THREE.BoxGeometry(0.55, 0.6, 0.06);
  back.translate(0, 0.33, -0.245);
  const legGeo = new THREE.BoxGeometry(0.05, 0.45, 0.05);
  const legOffsets = [
    [0.23, -0.225, 0.23],
    [-0.23, -0.225, 0.23],
    [0.23, -0.225, -0.23],
    [-0.23, -0.225, -0.23],
  ];

  const geometries = [seat, back];
  legOffsets.forEach(([x, y, z]) => {
    const leg = legGeo.clone();
    leg.translate(x, y, z);
    geometries.push(leg);
  });

  // Simple manual merge: combine via a Group is easier than BufferGeometryUtils here,
  // but InstancedMesh needs a single geometry, so we merge positions manually.
  const merged = mergeGeometries(geometries);
  merged.translate(0, 0.45, 0);
  return merged;
}

// Minimal manual attribute-concat merge (avoids pulling in BufferGeometryUtils just for this).
function mergeGeometries(geometries) {
  const positions = [];
  const normals = [];
  geometries.forEach((geo) => {
    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    for (let i = 0; i < posAttr.count; i++) {
      positions.push(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
      normals.push(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i));
    }
  });
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return merged;
}

function chairClusterOffsets() {
  // Deterministic hand-placed offsets (not Math.random) so layout is stable across runs.
  return [
    // Cluster A
    { x: 10, z: 3, rotY: 0.3 },
    { x: 11.4, z: 4.6, rotY: -2.4 },
    { x: 13.2, z: 3.2, rotY: 1.1 },
    { x: 14.6, z: 4.8, rotY: -0.6 },
    { x: 16.2, z: 3.4, rotY: 2.0 },
    { x: 17.6, z: 4.9, rotY: -1.3 },
    // Cluster B
    { x: 29, z: 3.1, rotY: 0.5 },
    { x: 30.5, z: 4.7, rotY: -1.8 },
    { x: 32.3, z: 3.3, rotY: 1.4 },
    { x: 33.8, z: 4.9, rotY: -0.4 },
    { x: 35.4, z: 3.5, rotY: 2.3 },
    { x: 36.9, z: 4.8, rotY: -1.0 },
  ];
}

function buildFrontWall(scene) {
  const doorWidth = 4;

  for (let i = 0; i < BAY_COUNT; i++) {
    const bayX0 = i * BAY_WIDTH;
    const bayX1 = (i + 1) * BAY_WIDTH;
    const doorCenter = (bayX0 + bayX1) / 2;
    const doorX0 = doorCenter - doorWidth / 2;
    const doorX1 = doorCenter + doorWidth / 2;

    const leftSegWidth = doorX0 - bayX0;
    if (leftSegWidth > 0.05) {
      scene.add(
        buildFoamPanelWall({
          width: leftSegWidth,
          height: CEILING_HEIGHT,
          position: new THREE.Vector3(bayX0 + leftSegWidth / 2, CEILING_HEIGHT / 2, LOUNGE_DEPTH),
          hotspotId: 'bay-wall',
        })
      );
    }
    const rightSegWidth = bayX1 - doorX1;
    if (rightSegWidth > 0.05) {
      scene.add(
        buildFoamPanelWall({
          width: rightSegWidth,
          height: CEILING_HEIGHT,
          position: new THREE.Vector3(bayX1 - rightSegWidth / 2, CEILING_HEIGHT / 2, LOUNGE_DEPTH),
          hotspotId: 'bay-wall',
        })
      );
    }
  }
}

export function buildLounge(scene) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(FACILITY_WIDTH, LOUNGE_DEPTH), rubberFloorMaterial());
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(FACILITY_WIDTH / 2, 0, LOUNGE_DEPTH / 2);
  floor.receiveShadow = true;
  floor.userData.hotspotId = 'lounge-floor';
  scene.add(floor);

  buildFrontWall(scene);

  // Chairs via InstancedMesh
  const chairGeo = buildChairGeometry();
  const offsets = chairClusterOffsets();
  const instanced = new THREE.InstancedMesh(chairGeo, chairMaterial(), offsets.length);
  instanced.castShadow = true;
  instanced.receiveShadow = true;
  const dummy = new THREE.Object3D();
  offsets.forEach((o, i) => {
    dummy.position.set(o.x, 0, o.z);
    dummy.rotation.set(0, o.rotY, 0);
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
  });
  instanced.instanceMatrix.needsUpdate = true;
  instanced.userData.hotspotId = 'chairs';
  scene.add(instanced);

  // Track lighting fixtures
  const fixtureMat = fixtureMaterial();
  const fixturePositions = [];
  const fixtureCount = 7;
  for (let i = 0; i < fixtureCount; i++) {
    const x = (FACILITY_WIDTH / (fixtureCount + 1)) * (i + 1);
    const pos = { x, y: CEILING_HEIGHT - 0.15, z: 4 };
    fixturePositions.push(pos);

    const fixture = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.15), fixtureMat);
    fixture.position.set(pos.x, pos.y, pos.z);
    fixture.userData.hotspotId = 'track-lighting';
    scene.add(fixture);
  }
  addLoungeFixtures(scene, fixturePositions);

  const label = makeTextSprite('Lounge');
  label.position.set(FACILITY_WIDTH / 2, CEILING_HEIGHT - 2, 2);
  scene.add(label);
}
