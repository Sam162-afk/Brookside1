import * as THREE from 'three';

export function setupGlobalLighting(scene) {
  const hemi = new THREE.HemisphereLight(0x9fb8c9, 0x3a3a3a, 1.7);
  scene.add(hemi);

  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambient);

  // Soft overhead fill so bay walls/floor/mats read clearly even outside the
  // spotlight pools, while the lounge (brighter track fixtures) still reads lighter.
  const fill = new THREE.DirectionalLight(0xf5f0e6, 0.8);
  fill.position.set(15, 30, 10);
  scene.add(fill);

  return { hemi, ambient, fill };
}

export function addBaySpotlight(scene, matCenter) {
  const spot = new THREE.SpotLight(0xffdca8, 18, 22, THREE.MathUtils.degToRad(32), 0.5, 1.2);
  spot.position.set(matCenter.x, matCenter.y + 8.5, matCenter.z);
  spot.target.position.set(matCenter.x, 0, matCenter.z);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.camera.near = 1;
  spot.shadow.camera.far = 20;
  scene.add(spot);
  scene.add(spot.target);
  return spot;
}

export function addLoungeFixtures(scene, positions) {
  const lights = [];
  positions.forEach((pos) => {
    const spot = new THREE.SpotLight(0xfff4e0, 6, 16, THREE.MathUtils.degToRad(45), 0.6, 1.5);
    spot.position.set(pos.x, pos.y, pos.z);
    spot.target.position.set(pos.x, 0, pos.z);
    scene.add(spot);
    scene.add(spot.target);
    lights.push(spot);
  });
  return lights;
}
