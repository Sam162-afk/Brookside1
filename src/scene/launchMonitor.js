import * as THREE from 'three';
import { launchMonitorMaterial, launchMonitorAccentMaterial } from './materials.js';

// Bushnell Launch Pro: a radar unit that sits on the floor a few feet BEHIND
// the golfer (opposite the target), not overhead — placed here a few feet
// behind the mat's near edge, in line with the hitting position.
export function buildLaunchMonitor({ centerX, z }) {
  const group = new THREE.Group();
  group.userData.hotspotId = 'launch-monitor';

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.9), launchMonitorMaterial());
  base.position.set(0, 0.06, 0);
  base.castShadow = true;
  group.add(base);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.55), launchMonitorMaterial());
  head.position.set(0, 0.26, -0.1);
  head.rotation.x = THREE.MathUtils.degToRad(-12);
  head.castShadow = true;
  group.add(head);

  const accent = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.03), launchMonitorAccentMaterial());
  accent.position.set(0, 0.26, 0.18);
  group.add(accent);

  group.position.set(centerX, 0, z);
  return group;
}
