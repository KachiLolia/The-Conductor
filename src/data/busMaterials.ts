import * as THREE from 'three';
import { BUS_COLORS } from './busLayout';

export interface BusMaterialSet {
  paint: THREE.MeshStandardMaterial;
  paintTrim: THREE.MeshStandardMaterial;
  rustMetal: THREE.MeshStandardMaterial;
  rubberTrim: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  headlight: THREE.MeshStandardMaterial;
  indicator: THREE.MeshStandardMaterial;
  brakeLight: THREE.MeshStandardMaterial;
  tyre: THREE.MeshStandardMaterial;
  rim: THREE.MeshStandardMaterial;
  floor: THREE.MeshStandardMaterial;
  seatVinyl: THREE.MeshStandardMaterial;
  interiorWall: THREE.MeshStandardMaterial;
  ceiling: THREE.MeshStandardMaterial;
  dash: THREE.MeshStandardMaterial;
  plate: THREE.MeshStandardMaterial;
}

let cachedMaterials: BusMaterialSet | null = null;

function createWeatheredPaintTexture(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  // Base #49A3E3 bus blue with subtle sun-fade gradient
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#59aee8');
  grad.addColorStop(0.5, BUS_COLORS.busBlue);
  grad.addColorStop(1, '#398bc7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Subtle panel seam lines
  ctx.strokeStyle = 'rgba(11, 9, 7, 0.28)';
  ctx.lineWidth = 2;
  bctx.strokeStyle = '#303030';
  bctx.lineWidth = 3;
  [128, 256, 384].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
    bctx.beginPath();
    bctx.moveTo(x, 0);
    bctx.lineTo(x, size);
    bctx.stroke();
  });

  // Horizontal scratches & chipped paint patches
  for (let i = 0; i < 42; i += 1) {
    const x = (i * 73) % size;
    const y = (i * 137) % size;
    const w = 14 + (i % 5) * 12;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(112, 62, 36, 0.42)' : 'rgba(220, 232, 240, 0.32)';
    ctx.fillRect(x, y, w, 2 + (i % 3));
    bctx.fillStyle = '#555555';
    bctx.fillRect(x, y, w, 2);
  }

  // Lower-edge road grime & rust speckles
  const rustGrad = ctx.createLinearGradient(0, size * 0.72, 0, size);
  rustGrad.addColorStop(0, 'rgba(92, 48, 28, 0)');
  rustGrad.addColorStop(1, 'rgba(72, 38, 22, 0.48)');
  ctx.fillStyle = rustGrad;
  ctx.fillRect(0, size * 0.72, size, size * 0.28);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

function createWornFloorTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b1917';
  ctx.fillRect(0, 0, size, size);

  // Ribbed rubber mat lines
  ctx.fillStyle = '#262320';
  for (let y = 0; y < size; y += 12) {
    ctx.fillRect(0, y, size, 4);
  }

  // Foot-traffic dust scuffs
  for (let i = 0; i < 65; i += 1) {
    const x = (i * 89) % size;
    const y = (i * 53) % size;
    ctx.fillStyle = 'rgba(130, 118, 102, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, 8 + (i % 14), 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  return tex;
}

function createWornVinylTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#253b4a';
  ctx.fillRect(0, 0, size, size);

  // Subtle crease & worn sheen patches
  for (let i = 0; i < 30; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 246, 220, 0.06)' : 'rgba(11, 9, 7, 0.14)';
    ctx.fillRect((i * 41) % size, (i * 67) % size, 32, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function getBusMaterials(): BusMaterialSet {
  if (cachedMaterials) return cachedMaterials;

  const { map: paintMap, bumpMap: paintBump } = createWeatheredPaintTexture();
  const floorMap = createWornFloorTexture();
  const vinylMap = createWornVinylTexture();

  cachedMaterials = {
    paint: new THREE.MeshStandardMaterial({
      map: paintMap,
      bumpMap: paintBump,
      bumpScale: 0.015,
      roughness: 0.62,
      metalness: 0.18,
    }),
    paintTrim: new THREE.MeshStandardMaterial({
      color: BUS_COLORS.busBlueDark,
      roughness: 0.65,
      metalness: 0.22,
    }),
    rustMetal: new THREE.MeshStandardMaterial({
      color: '#5c3926',
      roughness: 0.88,
      metalness: 0.35,
    }),
    rubberTrim: new THREE.MeshStandardMaterial({
      color: BUS_COLORS.tyreBlack,
      roughness: 0.88,
      metalness: 0.05,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: '#aeb7bf',
      roughness: 0.28,
      metalness: 0.82,
    }),
    roof: new THREE.MeshStandardMaterial({
      color: '#ebe2c9',
      roughness: 0.78,
      metalness: 0.08,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: '#1b3040',
      roughness: 0.14,
      metalness: 0.38,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    }),
    headlight: new THREE.MeshStandardMaterial({
      color: BUS_COLORS.ticketCream,
      emissive: BUS_COLORS.ticketCream,
      emissiveIntensity: 0.75,
      roughness: 0.18,
    }),
    indicator: new THREE.MeshStandardMaterial({
      color: '#e88c2c',
      emissive: '#e88c2c',
      emissiveIntensity: 0.35,
      roughness: 0.25,
    }),
    brakeLight: new THREE.MeshStandardMaterial({
      color: BUS_COLORS.hornRed,
      emissive: BUS_COLORS.hornRed,
      emissiveIntensity: 0.7,
      roughness: 0.25,
    }),
    tyre: new THREE.MeshStandardMaterial({
      color: '#12100e',
      roughness: 0.92,
      metalness: 0.04,
    }),
    rim: new THREE.MeshStandardMaterial({
      color: '#8c969e',
      roughness: 0.42,
      metalness: 0.72,
    }),
    floor: new THREE.MeshStandardMaterial({
      map: floorMap,
      roughness: 0.9,
      metalness: 0.08,
    }),
    seatVinyl: new THREE.MeshStandardMaterial({
      map: vinylMap,
      roughness: 0.72,
      metalness: 0.06,
    }),
    interiorWall: new THREE.MeshStandardMaterial({
      color: '#2a3d4d',
      roughness: 0.76,
      metalness: 0.12,
    }),
    ceiling: new THREE.MeshStandardMaterial({
      color: '#cfc8b6',
      roughness: 0.82,
    }),
    dash: new THREE.MeshStandardMaterial({
      color: '#18191b',
      roughness: 0.8,
      metalness: 0.12,
    }),
    plate: new THREE.MeshStandardMaterial({
      color: BUS_COLORS.ticketCream,
      roughness: 0.55,
      metalness: 0.1,
    }),
  };

  return cachedMaterials;
}
