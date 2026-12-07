import * as THREE from 'three';
import { BUS_COLORS } from './busLayout';

export interface EnvMaterialSet {
  asphalt: THREE.MeshStandardMaterial;
  concrete: THREE.MeshStandardMaterial;
  curb: THREE.MeshStandardMaterial;
  zincRoof: THREE.MeshStandardMaterial;
  plasterWarm: THREE.MeshStandardMaterial;
  plasterBlue: THREE.MeshStandardMaterial;
  plasterGreen: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  steelPole: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  laneMark: THREE.MeshBasicMaterial;
  signs: {
    eleme: THREE.MeshStandardMaterial;
    eliozu: THREE.MeshStandardMaterial;
    rumokoro: THREE.MeshStandardMaterial;
    choba: THREE.MeshStandardMaterial;
  };
}

let cachedEnvMaterials: EnvMaterialSet | null = null;

function createAsphaltTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1b1a18';
  ctx.fillRect(0, 0, size, size);

  // Subtle aggregate speckles & worn tyre tracks
  for (let i = 0; i < 180; i += 1) {
    const x = (i * 79) % size;
    const y = (i * 113) % size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.16)';
    ctx.fillRect(x, y, 3 + (i % 4), 2 + (i % 3));
  }

  ctx.fillStyle = 'rgba(10, 9, 8, 0.25)';
  ctx.fillRect(110, 0, 56, size);
  ctx.fillRect(340, 0, 56, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 14);
  return tex;
}

function createCorrugatedTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6f7478';
  ctx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 16) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, 0, 6, size);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x + 6, 0, 4, size);
  }
  // Rust patches
  ctx.fillStyle = 'rgba(110, 58, 30, 0.28)';
  ctx.fillRect(20, 40, 90, 60);
  ctx.fillRect(140, 140, 80, 75);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createSignMaterial(label: string, bgColor: string): THREE.MeshStandardMaterial {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = BUS_COLORS.ticketCream;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = BUS_COLORS.ticketCream;
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 98);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({
    map,
    roughness: 0.55,
    metalness: 0.1,
  });
}

export function getEnvMaterials(): EnvMaterialSet {
  if (cachedEnvMaterials) return cachedEnvMaterials;

  cachedEnvMaterials = {
    asphalt: new THREE.MeshStandardMaterial({
      map: createAsphaltTexture(),
      roughness: 0.94,
      metalness: 0.04,
    }),
    concrete: new THREE.MeshStandardMaterial({
      color: '#34383d',
      roughness: 0.9,
      metalness: 0.05,
    }),
    curb: new THREE.MeshStandardMaterial({
      color: '#46494d',
      roughness: 0.88,
    }),
    zincRoof: new THREE.MeshStandardMaterial({
      map: createCorrugatedTexture(),
      roughness: 0.68,
      metalness: 0.42,
    }),
    plasterWarm: new THREE.MeshStandardMaterial({
      color: '#8e7a5f',
      roughness: 0.88,
    }),
    plasterBlue: new THREE.MeshStandardMaterial({
      color: '#2e5d7d',
      roughness: 0.85,
    }),
    plasterGreen: new THREE.MeshStandardMaterial({
      color: '#245945',
      roughness: 0.85,
    }),
    terracotta: new THREE.MeshStandardMaterial({
      color: '#8f4432',
      roughness: 0.84,
    }),
    wood: new THREE.MeshStandardMaterial({
      color: '#6b5139',
      roughness: 0.86,
    }),
    steelPole: new THREE.MeshStandardMaterial({
      color: '#737c84',
      roughness: 0.45,
      metalness: 0.65,
    }),
    lampGlow: new THREE.MeshStandardMaterial({
      color: '#ffd996',
      emissive: '#ffb85c',
      emissiveIntensity: 0.85,
      roughness: 0.25,
    }),
    foliage: new THREE.MeshStandardMaterial({
      color: '#244d32',
      roughness: 0.85,
    }),
    laneMark: new THREE.MeshBasicMaterial({
      color: BUS_COLORS.ticketCream,
      transparent: true,
      opacity: 0.38,
    }),
    signs: {
      eleme: createSignMaterial('ELEME / OIL MILL', '#1F7A5A'),
      eliozu: createSignMaterial('ELIOZU', '#2c77ad'),
      rumokoro: createSignMaterial('RUMOKORO', '#1F7A5A'),
      choba: createSignMaterial('CHOBA', '#E8412C'),
    },
  };

  return cachedEnvMaterials;
}
