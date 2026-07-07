import * as THREE from 'three';
import { FACILITY_WIDTH, FACILITY_DEPTH, CEILING_HEIGHT } from '../utils/constants.js';

export function buildPavilion(scene) {
  // No roof/ceiling plane is rendered by design: this is a cutaway-style visualization
  // so the interior stays visible from any camera angle, including bird's-eye overview shots.

  // Thin exterior perimeter box for context (low walls, mostly implied by interior surfaces)
  const perimeterMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 1 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(FACILITY_WIDTH, CEILING_HEIGHT), perimeterMat);
  backWall.position.set(FACILITY_WIDTH / 2, CEILING_HEIGHT / 2, FACILITY_DEPTH + 0.05);
  backWall.rotation.y = Math.PI;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(FACILITY_DEPTH, CEILING_HEIGHT), perimeterMat);
  leftWall.position.set(-0.05, CEILING_HEIGHT / 2, FACILITY_DEPTH / 2);
  leftWall.rotation.y = Math.PI / 2;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(FACILITY_DEPTH, CEILING_HEIGHT), perimeterMat);
  rightWall.position.set(FACILITY_WIDTH + 0.05, CEILING_HEIGHT / 2, FACILITY_DEPTH / 2);
  rightWall.rotation.y = -Math.PI / 2;
  scene.add(rightWall);
}
