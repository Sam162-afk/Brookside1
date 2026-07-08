import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Pushes real-time fidelity as far as it reasonably goes for an interactive
// scene: an environment map for believable PBR reflections/highlights (cheap,
// computed once), ambient occlusion so objects visually sit on the floor
// instead of floating, and bloom so the glowing screens/spotlights read as
// actual light sources. Kept moderate (half-res AO, small render scale) so it
// stays smooth on integrated/laptop GPUs, not just discrete ones.
export function setupPostProcessing({ renderer, scene, camera }) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const width = window.innerWidth;
  const height = window.innerHeight;

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const ssaoPass = new SSAOPass(scene, camera, width, height);
  ssaoPass.kernelRadius = 1.2; // feet — small-radius contact AO, not a global darkening
  ssaoPass.minDistance = 0.0005;
  ssaoPass.maxDistance = 0.05;
  ssaoPass.output = SSAOPass.OUTPUT.Default;
  composer.addPass(ssaoPass);

  const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.22, 0.35, 0.92);
  composer.addPass(bloomPass);

  composer.addPass(new OutputPass());

  function setSize(w, h) {
    composer.setSize(w, h);
    ssaoPass.setSize(w, h);
  }

  return { composer, setSize };
}
