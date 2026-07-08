import * as THREE from 'three';

function makeCanvas(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

// Analytic 4-sided-pyramid normal map: for each cell, figure out which of the
// 4 triangular faces a pixel falls in (relative to the cell's diagonals) and
// encode that face's constant normal as RGB.
export function generatePyramidNormalMap(cellsPerTile = 8, size = 256) {
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const cell = size / cellsPerTile;

  // Face normals for a pyramid with apex pointing toward +Z (out of the wall)
  const slope = 0.85;
  const faces = {
    top: new THREE.Vector3(0, slope, 1).normalize(),
    bottom: new THREE.Vector3(0, -slope, 1).normalize(),
    left: new THREE.Vector3(-slope, 0, 1).normalize(),
    right: new THREE.Vector3(slope, 0, 1).normalize(),
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const cx = x % cell;
      const cy = y % cell;
      const half = cell / 2;
      const dx = cx - half;
      const dy = cy - half;

      let n;
      if (Math.abs(dx) > Math.abs(dy)) {
        n = dx > 0 ? faces.right : faces.left;
      } else {
        n = dy > 0 ? faces.bottom : faces.top;
      }

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.floor((n.x * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.floor((n.y * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.floor((n.z * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Cached singleton: the pyramid normal map is identical every time it's
// generated, so share one texture across every foam tile/wall instead of
// re-rendering the canvas per material call.
let _pyramidNormalMap = null;
export function getPyramidNormalMap() {
  if (!_pyramidNormalMap) {
    _pyramidNormalMap = generatePyramidNormalMap(6, 128);
  }
  return _pyramidNormalMap;
}

export function generateOSBTexture(size = 256) {
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c9a877';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 4 + Math.random() * 14;
    const h = 2 + Math.random() * 5;
    const shade = Math.random() * 60 - 30;
    const c = Math.max(0, Math.min(255, 170 + shade));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.random() * Math.PI);
    ctx.fillStyle = `rgba(${c},${c * 0.8},${c * 0.5},0.5)`;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function generateTurfTexture(size = 256) {
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2e6b34';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const shade = 20 + Math.random() * 40;
    const g = 90 + Math.floor(Math.random() * 40);
    ctx.fillStyle = `rgba(${20 + shade * 0.3},${g},${40},0.35)`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function generateRubberFloorTexture(size = 256) {
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2b2b2c';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = Math.random() * 20 - 10;
    const c = 43 + v;
    ctx.fillStyle = `rgba(${c},${c},${c + 1},0.4)`;
    ctx.fillRect(x, y, 1, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Stand-in "projected course" image: sky gradient into fairway green with a
// simple flag/target shape, used as both map + emissiveMap on the screen.
export function generateScreenImageTexture(size = 512) {
  const canvas = makeCanvas(size);
  const ctx = canvas.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, size * 0.55);
  sky.addColorStop(0, '#bfe3f5');
  sky.addColorStop(1, '#e8f3e0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, size, size * 0.55);

  const fairway = ctx.createLinearGradient(0, size * 0.5, 0, size);
  fairway.addColorStop(0, '#6fae52');
  fairway.addColorStop(1, '#3f7d3a');
  ctx.fillStyle = fairway;
  ctx.fillRect(0, size * 0.5, size, size * 0.5);

  // fairway perspective lines
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(size * 0.42, size * 0.5);
  ctx.lineTo(size * 0.15, size);
  ctx.moveTo(size * 0.58, size * 0.5);
  ctx.lineTo(size * 0.85, size);
  ctx.stroke();

  // flag
  const flagX = size * 0.68;
  const flagY = size * 0.62;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(flagX, flagY);
  ctx.lineTo(flagX, flagY - 40);
  ctx.stroke();
  ctx.fillStyle = '#d64b4b';
  ctx.beginPath();
  ctx.moveTo(flagX, flagY - 40);
  ctx.lineTo(flagX + 22, flagY - 33);
  ctx.lineTo(flagX, flagY - 26);
  ctx.closePath();
  ctx.fill();

  // sun glow
  const sun = ctx.createRadialGradient(size * 0.2, size * 0.15, 0, size * 0.2, size * 0.15, size * 0.25);
  sun.addColorStop(0, 'rgba(255,250,220,0.9)');
  sun.addColorStop(1, 'rgba(255,250,220,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, size, size * 0.55);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
