import * as THREE from 'three';
import { FACILITY_WIDTH, FACILITY_DEPTH, CEILING_HEIGHT, LOUNGE_DEPTH, bayCenterX } from '../utils/constants.js';

export const VIEWS = {
  overview: {
    // High, steep bird's-eye angle approaching from the open front (no wall there,
    // unlike the back/sides) so all 3 bays + lounge are visible at once, unobstructed.
    position: new THREE.Vector3(FACILITY_WIDTH / 2, CEILING_HEIGHT * 3.5, -12),
    target: new THREE.Vector3(FACILITY_WIDTH / 2, 0, FACILITY_DEPTH / 2),
  },
  bay1: {
    position: new THREE.Vector3(bayCenterX(0), 4.2, LOUNGE_DEPTH + 3),
    target: new THREE.Vector3(bayCenterX(0), 5, FACILITY_DEPTH - 1),
  },
  bay2: {
    position: new THREE.Vector3(bayCenterX(1), 4.2, LOUNGE_DEPTH + 3),
    target: new THREE.Vector3(bayCenterX(1), 5, FACILITY_DEPTH - 1),
  },
  bay3: {
    position: new THREE.Vector3(bayCenterX(2), 4.2, LOUNGE_DEPTH + 3),
    target: new THREE.Vector3(bayCenterX(2), 5, FACILITY_DEPTH - 1),
  },
  lounge: {
    // Offset away from bay 2's door gap (which sits at x=23.5, dead center) so this
    // reads as a sweep across the lounge itself rather than a tunnel-view into a bay.
    position: new THREE.Vector3(4, 6.5, 1.5),
    target: new THREE.Vector3(43, 1.2, 5.5),
  },
};

export function createViewTransition(camera, controls) {
  let animating = false;
  let startPos = new THREE.Vector3();
  let startTarget = new THREE.Vector3();
  let endPos = new THREE.Vector3();
  let endTarget = new THREE.Vector3();
  let startTime = 0;
  const durationMs = 800;

  function goToView(name) {
    const view = VIEWS[name];
    if (!view) return;
    startPos.copy(camera.position);
    startTarget.copy(controls.target);
    endPos.copy(view.position);
    endTarget.copy(view.target);
    startTime = performance.now();
    animating = true;
  }

  // Time-based (not frame-counted) so it completes correctly even when
  // requestAnimationFrame is throttled (e.g. backgrounded/headless tabs).
  function update() {
    if (!animating) return;
    const elapsed = performance.now() - startTime;
    const s = Math.min(elapsed / durationMs, 1);
    const eased = s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2;
    camera.position.lerpVectors(startPos, endPos, eased);
    controls.target.lerpVectors(startTarget, endTarget, eased);
    if (s >= 1) animating = false;
  }

  return { goToView, update };
}
