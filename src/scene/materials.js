import * as THREE from 'three';
import {
  generatePyramidNormalMap,
  getPyramidNormalMap,
  generateOSBTexture,
  generateTurfTexture,
  generateRubberFloorTexture,
  generateScreenImageTexture,
} from './textures.js';

export function pyramidWallMaterial() {
  const normalMap = generatePyramidNormalMap(8, 256);
  normalMap.repeat.set(20, 6);
  return new THREE.MeshStandardMaterial({
    color: 0x0a0a0a,
    roughness: 0.9,
    metalness: 0,
    normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
  });
}

// One acoustic foam tile (~2x2ft real panel). Shares the cached normal map
// singleton across every instance since InstancedMesh requires one material
// for all instances anyway, and it's the same pattern either way.
export function foamTileMaterial() {
  const normalMap = getPyramidNormalMap();
  return new THREE.MeshStandardMaterial({
    color: 0x0a0a0a,
    roughness: 0.9,
    metalness: 0,
    normalMap,
    normalScale: new THREE.Vector2(0.8, 0.8),
  });
}

export function osbMaterial() {
  const map = generateOSBTexture(256);
  map.repeat.set(2, 2);
  return new THREE.MeshStandardMaterial({ map, roughness: 0.85, metalness: 0 });
}

export function studMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0xc9a86a, roughness: 0.8, metalness: 0 });
}

export function bungeeCordMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.4, metalness: 0.1 });
}

export function bumperSegmentMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x0c0c0c, roughness: 0.95, metalness: 0 });
}

export function launchMonitorMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.35, metalness: 0.4 });
}

export function launchMonitorAccentMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0xff5a3c, emissive: 0xff5a3c, emissiveIntensity: 0.6, roughness: 0.4 });
}

export function turfMaterial() {
  const map = generateTurfTexture(256);
  map.repeat.set(10, 14);
  return new THREE.MeshStandardMaterial({
    map,
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
  });
}

export function rubberFloorMaterial() {
  const map = generateRubberFloorTexture(256);
  map.repeat.set(12, 3);
  return new THREE.MeshStandardMaterial({
    map,
    roughness: 0.85,
    metalness: 0,
  });
}

export function screenMaterial() {
  const tex = generateScreenImageTexture(512);
  return new THREE.MeshStandardMaterial({
    map: tex,
    emissive: 0xffffff,
    emissiveMap: tex,
    emissiveIntensity: 0.5,
    roughness: 0.6,
    metalness: 0,
    side: THREE.DoubleSide,
  });
}

export function blackFoamMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0x090909,
    roughness: 0.95,
    metalness: 0,
  });
}

export function matBorderMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.8 });
}

export function matSurfaceMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x3a7a3f, roughness: 0.9 });
}

export function chairMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.6, metalness: 0.2 });
}

export function stationPlasticMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x1e1e1e, roughness: 0.5, metalness: 0.3 });
}

export function monitorScreenMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0x0a1a2a,
    emissive: 0x1c4d7a,
    emissiveIntensity: 0.8,
    roughness: 0.4,
  });
}

export function curtainMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 1.0, side: THREE.DoubleSide });
}

export function fixtureMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.4, metalness: 0.4 });
}
