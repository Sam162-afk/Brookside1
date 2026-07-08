import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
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
import { buildFoamPanelWall, buildCornerPost } from './foamWall.js';

function buildChairGeometry() {
  // A folding-chair silhouette: seat, angled backrest, and 4 legs, merged
  // into one geometry so InstancedMesh can draw all 12 chairs in one call.
  // (Previously merged by hand-concatenating position/normal arrays, which
  // silently dropped each part's index buffer — BoxGeometry's 4-vertex-per-face
  // layout then got reinterpreted as raw triangle triples, producing the
  // garbled/spiky look. BufferGeometryUtils.mergeGeometries handles indices
  // correctly.)
  const seat = new THREE.BoxGeometry(0.52, 0.05, 0.52);
  seat.translate(0, 0, 0);

  const back = new THREE.BoxGeometry(0.52, 0.58, 0.05);
  back.rotateX(THREE.MathUtils.degToRad(-8));
  back.translate(0, 0.31, -0.24);

  const legGeo = () => new THREE.BoxGeometry(0.045, 0.45, 0.045);
  const legOffsets = [
    [0.22, -0.225, 0.22],
    [-0.22, -0.225, 0.22],
    [0.22, -0.225, -0.22],
    [-0.22, -0.225, -0.22],
  ];
  const legs = legOffsets.map(([x, y, z]) => {
    const leg = legGeo();
    leg.translate(x, y, z);
    return leg;
  });

  // Cross-brace between the front legs, a real folding-chair detail
  const brace = new THREE.BoxGeometry(0.4, 0.03, 0.03);
  brace.translate(0, -0.05, 0.22);

  const merged = mergeGeometries([seat, back, ...legs, brace], false);
  merged.translate(0, 0.45, 0);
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

    // Door jambs cap the exposed ends of each wall segment at the opening
    scene.add(buildCornerPost({ position: { x: doorX0, z: LOUNGE_DEPTH }, height: CEILING_HEIGHT, hotspotId: 'bay-wall' }));
    scene.add(buildCornerPost({ position: { x: doorX1, z: LOUNGE_DEPTH }, height: CEILING_HEIGHT, hotspotId: 'bay-wall' }));
  }

  // Outer corners where the front wall meets the facility's exterior side walls
  scene.add(buildCornerPost({ position: { x: 0, z: LOUNGE_DEPTH }, height: CEILING_HEIGHT, hotspotId: 'bay-wall' }));
  scene.add(buildCornerPost({ position: { x: FACILITY_WIDTH, z: LOUNGE_DEPTH }, height: CEILING_HEIGHT, hotspotId: 'bay-wall' }));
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
