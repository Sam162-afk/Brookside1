import * as THREE from 'three';

function resolveHotspot(object) {
  let o = object;
  while (o) {
    if (o.userData?.hotspotId) return o;
    o = o.parent;
  }
  return null;
}

function collectEmissiveMaterials(root) {
  const mats = [];
  root.traverse((child) => {
    const mat = child.material;
    if (!mat) return;
    const list = Array.isArray(mat) ? mat : [mat];
    list.forEach((m) => {
      if (m.emissive) mats.push(m);
    });
  });
  return mats;
}

const HOVER_TINT = new THREE.Color(0x2a4a6a);

// Raycast-driven click/hover on tagged scene objects. Any Object3D whose
// userData.hotspotId is set (or whose nearest tagged ancestor is set)
// becomes clickable; walking up .parent lets a whole assembly (e.g. one
// screen's rigging) share a single hotspot id without tagging every mesh.
export function initHotspotInteraction({ scene, camera, renderer, onSelect, onHover }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hoveredRoot = null;
  let hoveredOriginals = null;
  let downX = 0;
  let downY = 0;
  let downT = 0;

  function castAt(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(scene.children, true);
    for (const hit of hits) {
      const root = resolveHotspot(hit.object);
      if (root) return root;
    }
    return null;
  }

  function setHover(root) {
    if (root === hoveredRoot) return;
    if (hoveredRoot && hoveredOriginals) {
      hoveredOriginals.forEach(({ mat, color }) => mat.emissive.copy(color));
    }
    hoveredRoot = root;
    hoveredOriginals = null;
    if (hoveredRoot) {
      const mats = collectEmissiveMaterials(hoveredRoot);
      hoveredOriginals = mats.map((mat) => ({ mat, color: mat.emissive.clone() }));
      mats.forEach((mat) => mat.emissive.lerp(HOVER_TINT, 0.55));
    }
    renderer.domElement.style.cursor = hoveredRoot ? 'pointer' : 'default';
    onHover?.(hoveredRoot?.userData.hotspotId ?? null);
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
    downT = performance.now();
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    const elapsed = performance.now() - downT;
    if (moved > 6 || elapsed > 350) return; // was an orbit drag, not a click
    const root = castAt(e.clientX, e.clientY);
    onSelect(root?.userData.hotspotId ?? null);
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    setHover(castAt(e.clientX, e.clientY));
  });

  renderer.domElement.addEventListener('pointerleave', () => setHover(null));
}
