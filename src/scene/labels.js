import * as THREE from 'three';

export function makeTextSprite(text, { fontSize = 64, color = '#f2f2f2', bg = 'rgba(10,10,10,0.55)' } = {}) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const padding = 24;

  ctx.font = `600 ${fontSize}px sans-serif`;
  const width = Math.ceil(ctx.measureText(text).width) + padding * 2;
  const height = fontSize + padding * 2;
  canvas.width = width;
  canvas.height = height;

  ctx.font = `600 ${fontSize}px sans-serif`;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(text, width / 2, height / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true });
  const sprite = new THREE.Sprite(material);

  const scale = 0.014;
  sprite.scale.set(width * scale, height * scale, 1);
  sprite.renderOrder = 999;
  return sprite;
}
