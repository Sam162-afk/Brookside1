import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildPavilion } from './scene/buildPavilion.js';
import { buildBay } from './scene/buildBay.js';
import { buildLounge } from './scene/buildLounge.js';
import { setupGlobalLighting } from './scene/lighting.js';
import { createViewTransition, VIEWS } from './scene/cameraRigs.js';
import { BAY_COUNT } from './utils/constants.js';
import { initHotspotInteraction } from './interaction/hotspots.js';
import { initInfoPopup, showInfoPopup, hideInfoPopup } from './ui/infoPopup.js';
import { initCostPanel, toggleCostPanel, highlightCostRow } from './ui/costPanel.js';
import { getBundle, assertCatalogCoverage } from './data/hotspots.js';
import { COST_ITEMS } from './data/costCatalog.js';
import { setupPostProcessing } from './scene/postprocessing.js';

// Shows any failure directly on the page instead of only in the devtools
// console, since some viewers (locked-down/managed browsers) can't open
// devtools at all.
function showFatalError(err) {
  const box = document.createElement('div');
  box.id = 'fatal-error';
  box.innerHTML = `
    <div class="fatal-error-title">This 3D scene hit an error and couldn't load</div>
    <div class="fatal-error-message">${(err && (err.stack || err.message)) || String(err)}</div>
  `;
  document.body.appendChild(box);
}

window.addEventListener('error', (e) => showFatalError(e.error || e.message));
window.addEventListener('unhandledrejection', (e) => showFatalError(e.reason));

try {
  const canvas = document.getElementById('scene-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  assertCatalogCoverage(COST_ITEMS);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030303);
  scene.fog = new THREE.Fog(0x030303, 40, 90);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.copy(VIEWS.overview.position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(VIEWS.overview.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;
  controls.minPolarAngle = 0.2; // avoid gimbal-lock jitter when orbiting near straight-down
  controls.minDistance = 3;
  controls.maxDistance = 70;
  controls.update();

  setupGlobalLighting(scene);
  buildPavilion(scene);
  buildLounge(scene);
  for (let i = 0; i < BAY_COUNT; i++) {
    buildBay(scene, i);
  }

  const { composer, setSize: setComposerSize } = setupPostProcessing({ renderer, scene, camera });

  const { goToView, update: updateViewTransition } = createViewTransition(camera, controls);

  const buttons = document.querySelectorAll('#view-buttons button');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      goToView(btn.dataset.view);
    });
  });

  initInfoPopup();
  initCostPanel();
  document.getElementById('cost-toggle').addEventListener('click', toggleCostPanel);

  initHotspotInteraction({
    scene,
    camera,
    renderer,
    onSelect: (hotspotId) => {
      if (!hotspotId) {
        hideInfoPopup();
        return;
      }
      showInfoPopup(hotspotId);
      highlightCostRow(hotspotId, getBundle(hotspotId)?.itemIds);
    },
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    setComposerSize(window.innerWidth, window.innerHeight);
  });

  let frameCount = 0;
  function animate() {
    requestAnimationFrame(animate);
    updateViewTransition();
    controls.update();
    composer.render();
    frameCount++;
    if (frameCount === 3) {
      window.__sceneReady = true;
    }
  }
  animate();
} catch (err) {
  showFatalError(err);
}
