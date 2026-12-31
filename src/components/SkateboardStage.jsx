import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, lerp, smoothstep, segProgress, segRange } from '../utils/scrollTimeline';
import { createRubiksCube } from '../utils/rubiksCube';

/* ---------------------------------------------------------------------
   TRICK LIBRARY — matched to konrad.design physics parameters
   --------------------------------------------------------------------- */
export const TRICKS = [
  { key: 'ollie',    name: 'Ollie',           H: 0.42, flip: 0,           shove: 0,           hard: 0,    dur: 0.68 },
  { key: 'kickflip', name: 'Kickflip',        H: 0.48, flip: Math.PI * 2, shove: 0,           hard: 0,    dur: 0.74 },
  { key: 'tre',      name: '360 flip',        H: 0.56, flip: Math.PI * 2, shove: Math.PI * 2, hard: 0,    dur: 0.86 },
  { key: 'shove',    name: 'Shove-it',        H: 0.44, flip: 0,           shove: Math.PI,     hard: 0,    dur: 0.72 },
  { key: 'varial',   name: 'Varial kickflip', H: 0.50, flip: Math.PI * 2, shove: Math.PI,     hard: 0,    dur: 0.78 },
  { key: 'hard',     name: 'Hardflip',        H: 0.58, flip: Math.PI * 2, shove: -Math.PI,    hard: 0.95, dur: 0.82 },
  { key: 'casper',   name: 'Casper flip',     H: 0.50, flip: Math.PI * 2, shove: Math.PI * 1.5, hard: 0.4, dur: 0.84 },
  { key: 'double',   name: 'Double kickflip', H: 0.56, flip: Math.PI * 4, shove: 0,           hard: 0,    dur: 0.88 },
  { key: 'manual',   name: 'Manual',          H: 0.08, flip: 0,           shove: 0,           hard: 0,    dur: 0.90, manual: -0.22 },
  { key: 'nose',     name: 'Nose manual',     H: 0.08, flip: 0,           shove: 0,           hard: 0,    dur: 0.90, manual: 0.22 },
];

/* ---------------------------------------------------------------------
   PROCEDURAL CANVAS TEXTURES (Grip tape, maple bottom, wood ply edge, shadow)
   --------------------------------------------------------------------- */
function createGripTextures() {
  const size = 512;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  cCtx.fillStyle = '#191816';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  let s = 42069;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  for (let i = 0; i < 46000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = 14 + Math.floor(rand() * 34);
    const speck = rand() > 0.95 ? 82 + Math.floor(rand() * 44) : v;
    cCtx.fillStyle = `rgb(${speck},${speck - 1},${speck - 2})`;
    cCtx.fillRect(x, y, 1.4, 1.4);
    const bv = Math.floor(rand() * 255);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 1.4, 1.4);
  }

  // Subtle foot-scuff dust around center bolts
  const scuff = cCtx.createRadialGradient(size * 0.5, size * 0.5, 30, size * 0.5, size * 0.5, size * 0.42);
  scuff.addColorStop(0, 'rgba(130, 122, 108, 0.14)');
  scuff.addColorStop(1, 'rgba(0, 0, 0, 0)');
  cCtx.fillStyle = scuff;
  cCtx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(colCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1);

  return { map, bumpMap };
}

function createMapleBottomTexture() {
  const w = 1024;
  const h = 384;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');

  // Warm raw birch/maple wood grain (matches photorealistic dark-studio tone)
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#a79170');
  grad.addColorStop(0.5, '#b6a07f');
  grad.addColorStop(1, '#8f7a5b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Fine longitudinal grain lines
  let s = 1337;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 240; i++) {
    const y = rand() * h;
    ctx.strokeStyle = `rgba(110, 88, 60, ${0.03 + rand() * 0.08})`;
    ctx.lineWidth = 0.8 + rand() * 2.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= w; x += 128) {
      ctx.lineTo(x, y + Math.sin(x * 0.008 + i) * 3.5);
    }
    ctx.stroke();
  }

  // Subtle skate scuffs near nose/tail and center rails
  for (let i = 0; i < 28; i++) {
    const x = i < 14 ? rand() * 220 : w - rand() * 220;
    const y = 30 + rand() * (h - 60);
    ctx.fillStyle = `rgba(75, 62, 48, ${0.04 + rand() * 0.09})`;
    ctx.fillRect(x, y, 18 + rand() * 48, 3 + rand() * 9);
  }

  // Minimal dark editorial wordmark printed subtly on the blank deck
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.fillStyle = 'rgba(12, 12, 11, 0.14)';
  ctx.font = '500 22px "DM Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AMANXAI · 7-PLY MAPLE', 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createPlyEdgeTexture() {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  const plies = ['#d4c2a2', '#8f6b47', '#d8c7a8', '#5e4530', '#d4c2a2', '#8f6b47', '#d8c7a8'];
  const ph = cv.height / plies.length;
  plies.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, i * ph, cv.width, ph + 0.5);
  });
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createShadowTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(128, 64, 10, 128, 64, 118);
  g.addColorStop(0, 'rgba(0,0,0,0.88)');
  g.addColorStop(0.48, 'rgba(0,0,0,0.45)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  return new THREE.CanvasTexture(cv);
}

/* ---------------------------------------------------------------------
   PROCEDURAL 7-PLY SKATEBOARD GEOMETRY BUILDER
   --------------------------------------------------------------------- */
function buildSkateboardModel() {
  const root = new THREE.Group();
  const wheels = [];
  const ledMats = [];

  const grip = createGripTextures();
  const mapleTex = createMapleBottomTexture();
  const plyTex = createPlyEdgeTexture();

  // Deck dimensions in world units (x = length, z = width, y = up)
  const halfLen = 1.62;
  const halfWid = 0.415;
  const thickness = 0.046;
  const segX = 76;
  const segZ = 24;

  // Outline width multiplier for silky-smooth rounded popsicle nose & tail
  const outlineHalfZ = (u) => {
    const absU = Math.abs(u);
    const flatEnd = 0.66;
    if (absU <= flatEnd) return halfWid;
    const t = clamp((absU - flatEnd) / (1 - flatEnd), 0, 1);
    return halfWid * Math.pow(Math.max(0, 1 - t * t), 0.42);
  };

  // Vertical camber: flat center, concave across Z, upward kick at nose/tail
  const deckY = (u, v) => {
    const absU = Math.abs(u);
    const kickStart = 0.56;
    let kick = 0;
    if (absU > kickStart) {
      const k = (absU - kickStart) / (1 - kickStart);
      kick = 0.175 * Math.pow(k, 1.55);
    }
    const concave = 0.042 * (v * v) * (1 - 0.35 * Math.pow(absU, 4));
    return kick + concave;
  };

  // Build top (grip), bottom (maple), and perimeter ply band using custom indexed BufferGeometries
  const buildDeckFace = (yOffset, flipWinding) => {
    const positions = [];
    const uvs = [];
    const indices = [];
    for (let ix = 0; ix <= segX; ix++) {
      const u = -1 + (2 * ix) / segX;
      const x = u * halfLen;
      const hz = outlineHalfZ(u);
      for (let iz = 0; iz <= segZ; iz++) {
        const v = -1 + (2 * iz) / segZ;
        const z = v * hz;
        const y = deckY(u, v) + yOffset;
        positions.push(x, y, z);
        uvs.push((u + 1) * 0.5, (v + 1) * 0.5);
      }
    }
    const row = segZ + 1;
    for (let ix = 0; ix < segX; ix++) {
      for (let iz = 0; iz < segZ; iz++) {
        const a = ix * row + iz;
        const b = (ix + 1) * row + iz;
        const c = (ix + 1) * row + iz + 1;
        const d = ix * row + iz + 1;
        if (!flipWinding) {
          indices.push(a, d, b, b, d, c);
        } else {
          indices.push(a, b, d, b, c, d);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  };

  const gripMat = new THREE.MeshStandardMaterial({
    map: grip.map,
    bumpMap: grip.bumpMap,
    bumpScale: 0.012,
    roughness: 0.92,
    metalness: 0.06,
  });

  const mapleMat = new THREE.MeshStandardMaterial({
    map: mapleTex,
    roughness: 0.52,
    metalness: 0.04,
  });

  const plyMat = new THREE.MeshStandardMaterial({
    map: plyTex,
    roughness: 0.62,
    metalness: 0.02,
  });

  const topDeck = new THREE.Mesh(buildDeckFace(thickness * 0.5, false), gripMat);
  const botDeck = new THREE.Mesh(buildDeckFace(-thickness * 0.5, true), mapleMat);
  root.add(topDeck, botDeck);

  // Side 7-ply rim around the entire deck perimeter
  const rimPts = [];
  for (let ix = 0; ix <= segX; ix++) {
    const u = -1 + (2 * ix) / segX;
    rimPts.push({ u, v: 1 });
  }
  for (let ix = segX - 1; ix >= 0; ix--) {
    const u = -1 + (2 * ix) / segX;
    rimPts.push({ u, v: -1 });
  }
  const rPos = [];
  const rUv = [];
  const rIdx = [];
  for (let i = 0; i < rimPts.length; i++) {
    const { u, v } = rimPts[i];
    const x = u * halfLen;
    const z = v * outlineHalfZ(u);
    const y = deckY(u, v);
    rPos.push(x, y + thickness * 0.5, z);
    rPos.push(x, y - thickness * 0.5, z);
    const tu = i / rimPts.length;
    rUv.push(tu * 6, 0, tu * 6, 1);
  }
  for (let i = 0; i < rimPts.length; i++) {
    const next = (i + 1) % rimPts.length;
    const a = i * 2;
    const b = i * 2 + 1;
    const c = next * 2 + 1;
    const d = next * 2;
    rIdx.push(a, b, d, b, c, d);
  }
  const rimGeo = new THREE.BufferGeometry();
  rimGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
  rimGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2));
  rimGeo.setIndex(rIdx);
  rimGeo.computeVertexNormals();
  root.add(new THREE.Mesh(rimGeo, plyMat));

  // Shared hardware materials
  const aluMat = new THREE.MeshStandardMaterial({
    color: 0xd0d0cc,
    roughness: 0.28,
    metalness: 0.92,
  });
  const boltMat = new THREE.MeshStandardMaterial({
    color: 0x3b3a36,
    roughness: 0.42,
    metalness: 0.85,
  });
  const bushingMat = new THREE.MeshStandardMaterial({
    color: 0xd96e26,
    roughness: 0.45,
    metalness: 0.05,
  });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0x2a2825,
    roughness: 0.34,
    metalness: 0.18,
  });
  const bearingMat = new THREE.MeshStandardMaterial({
    color: 0x2a2926,
    roughness: 0.3,
    metalness: 0.9,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x7c7970,
    roughness: 0.4,
    metalness: 0.75,
  });

  // Mounting bolts visible on the grip tape top
  const boltGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.008, 8);
  const truckXs = [-0.88, 0.88];
  truckXs.forEach((tx) => {
    [-0.105, 0.105].forEach((bx) => {
      [-0.088, 0.088].forEach((bz) => {
        const bolt = new THREE.Mesh(boltGeo, boltMat);
        const u = (tx + bx) / halfLen;
        const v = bz / outlineHalfZ(u);
        bolt.position.set(tx + bx, deckY(u, v) + thickness * 0.5 + 0.002, bz);
        root.add(bolt);
      });
    });
  });

    // Rounded urethane wheel lathe profile (realistic proportions)
  const wPts = [
    new THREE.Vector2(0.032, -0.062),
    new THREE.Vector2(0.086, -0.062),
    new THREE.Vector2(0.106, -0.048),
    new THREE.Vector2(0.111, -0.022),
    new THREE.Vector2(0.111, 0.022),
    new THREE.Vector2(0.106, 0.048),
    new THREE.Vector2(0.086, 0.062),
    new THREE.Vector2(0.032, 0.062),
  ];
  const wheelGeo = new THREE.LatheGeometry(wPts, 24);
  wheelGeo.rotateX(Math.PI / 2);

  // Build front & rear truck assemblies
  truckXs.forEach((tx) => {
    const dir = tx < 0 ? 1 : -1;
    const truck = new THREE.Group();
    const mountY = deckY(tx / halfLen, 0) - thickness * 0.5;
    truck.position.set(tx, mountY, 0);

    // Baseplate
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.24), aluMat);
    base.position.y = -0.013;
    truck.add(base);

    // Kingpin & orange urethane bushings
    const kp = new THREE.Group();
    kp.position.set(dir * 0.04, -0.09, 0);
    kp.rotation.z = dir * 0.34;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.19, 12), boltMat);
    const bush1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.046, 16), bushingMat);
    bush1.position.y = 0.032;
    const bush2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.054, 0.044, 16), bushingMat);
    bush2.position.y = -0.036;
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.028, 6), aluMat);
    nut.position.y = -0.078;
    kp.add(pin, bush1, bush2, nut);
    truck.add(kp);

    // Pivot post
    const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.14, 12), aluMat);
    pivot.position.set(-dir * 0.075, -0.068, 0);
    pivot.rotation.z = -dir * 0.55;
    truck.add(pivot);

    // Hanger + axle
    const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.54, 14), aluMat);
    hanger.rotation.x = Math.PI / 2;
    hanger.position.set(0, -0.145, 0);
    truck.add(hanger);

    const hangerCenter = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.095, 0.16), aluMat);
    hangerCenter.position.set(dir * 0.015, -0.125, 0);
    truck.add(hangerCenter);

    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.78, 12), coreMat);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(0, -0.145, 0);
    truck.add(axle);

    // Wheels (left & right) with vivid smoked-urethane LED light rings that blaze while scrolling
    const ledGeo = new THREE.TorusGeometry(0.072, 0.017, 12, 28);
    const ledRimGeo = new THREE.TorusGeometry(0.106, 0.0085, 8, 28);
    const ledSpokeGeo = new THREE.BoxGeometry(0.015, 0.098, 0.014);
    [-0.315, 0.315].forEach((wz) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(0, -0.145, wz);
      const wMesh = new THREE.Mesh(wheelGeo, wheelMat);
      const bearing = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.115, 16), bearingMat);
      bearing.rotation.x = Math.PI / 2;
      const axNut = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.026, 6), aluMat);
      axNut.rotation.x = Math.PI / 2;
      axNut.position.z = wz > 0 ? 0.066 : -0.066;

      // Vivid glowing LED wheel hub material (shared per wheel so pulse is crisp)
      const ledMat = new THREE.MeshStandardMaterial({
        color: 0xffd058,
        emissive: 0xff9f00,
        emissiveIntensity: 1.05,
        roughness: 0.15,
        metalness: 0.08,
        toneMapped: false,
      });

      // Outer & inner LED rings + subtle edge rim ring embedded in smoked urethane
      const ledOuter = new THREE.Mesh(ledGeo, ledMat);
      ledOuter.position.z = 0.056;
      ledOuter.userData.isWheelLed = true;

      const ledInner = new THREE.Mesh(ledGeo, ledMat);
      ledInner.position.z = -0.056;
      ledInner.userData.isWheelLed = true;

      const ledRim = new THREE.Mesh(ledRimGeo, ledMat);
      ledRim.position.z = wz > 0 ? 0.044 : -0.044;
      ledRim.userData.isWheelLed = true;

      // 4 glowing radial spokes so wheel spin bursts alive with light streaks
      for (let k = 0; k < 2; k++) {
        const spokeOut = new THREE.Mesh(ledSpokeGeo, ledMat);
        spokeOut.position.z = wz > 0 ? 0.059 : -0.059;
        spokeOut.rotation.z = (k * Math.PI) / 2;
        spokeOut.userData.isWheelLed = true;
        wGroup.add(spokeOut);
      }

      wGroup.add(wMesh, bearing, axNut, ledOuter, ledInner, ledRim);
      truck.add(wGroup);
      wheels.push(wGroup);
      ledMats.push(ledMat);
    });

    root.add(truck);
  });

  // Shift so lowest wheel edge rests right at y = 0 in local space
  const box = new THREE.Box3().setFromObject(root);
  root.position.y = -box.min.y;

  const pivotGroup = new THREE.Group();
  pivotGroup.add(root);

  return { pivotGroup, wheels, ledMats, textures: [grip.map, grip.bumpMap, mapleTex, plyTex] };
}

/* ---------------------------------------------------------------------
   MAIN COMPONENT
   --------------------------------------------------------------------- */
export default function SkateboardStage({ timelineRef, onGrabState, ready }) {
  const canvasRef = useRef(null);
  const onGrabRef = useRef(onGrabState);
  const readyRef = useRef(ready);
  onGrabRef.current = onGrabState;
  readyRef.current = ready;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const isSmall = window.innerWidth < 810 || window.matchMedia?.('(pointer: coarse)').matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isSmall,
        powerPreference: isSmall ? 'low-power' : 'high-performance',
      });
    } catch {
      return undefined;
    }

    let contextLost = false;
    const onContextLost = (ev) => {
      ev.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.0 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();

    // Studio PMREM environment (100% procedural, zero external HDR)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 1.85, 8.8);
    camera.lookAt(0, 0.25, 0);

    // Three-point editorial lighting (matches konrad.design dark warm key + crisp cool rim)
    const hemi = new THREE.HemisphereLight(0xf6f2e8, 0x1b1a18, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.4);
    keyLight.position.set(4.5, 6.2, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9e4f5, 1.25);
    rimLight.position.set(-5.0, 3.8, -4.5);
    scene.add(rimLight);

    const accentFill = new THREE.PointLight(0xffba19, 0.65, 14);
    accentFill.position.set(1.2, -0.5, 3.5);
    scene.add(accentFill);

    // Master board rig (moves across viewport phases)
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const { pivotGroup: board, wheels, ledMats, textures } = buildSkateboardModel();
    stageGroup.add(board);

    // Deck-mounted anchor right above flat grip center (y = 0.304) for our valid 3x3 Rubik's Cube
    const cubeSize = 0.46; // 15% smaller than 0.54
    const deckTopY = 0.304;
    const cubeDeckAnchor = new THREE.Object3D();
    cubeDeckAnchor.position.set(0, deckTopY + cubeSize * 0.5 + 0.115, 0);
    board.add(cubeDeckAnchor);

    // Soft oval contact shadow on the grip tape beneath the cube
    const cubeShadowMat = new THREE.MeshBasicMaterial({
      map: createShadowTexture(),
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    });
    const cubeDeckShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.48), cubeShadowMat);
    cubeDeckShadow.rotation.x = -Math.PI / 2;
    cubeDeckShadow.position.set(0, deckTopY + 0.006, 0);
    board.add(cubeDeckShadow);

    // Valid mathematically-scrambled 3x3 Rubik's Cube that solves step-by-step on scroll!
    const rubik = createRubiksCube(cubeSize);
    const cubeWorldRig = new THREE.Group();
    cubeWorldRig.add(rubik.cubeRoot);
    scene.add(cubeWorldRig);
    const raycaster = new THREE.Raycaster();
    const ndcPointer = new THREE.Vector2();
    const tmpDeckPos = new THREE.Vector3();
    const tmpDeckQuat = new THREE.Quaternion();
    const tmpCubeFootPos = new THREE.Vector3();
    const tmpCubeFootQuat = new THREE.Quaternion();
    const tmpCubeLocalSpin = new THREE.Quaternion();
    const tmpCubeSpinEuler = new THREE.Euler();
    const tmpUserDeltaQ = new THREE.Quaternion();
    const worldX = new THREE.Vector3(1, 0, 0);
    const worldY = new THREE.Vector3(0, 1, 0);
    const userCubeQuat = new THREE.Quaternion();

    // Dynamic under-truck PointLights casting warm wheel LED glow onto the road/floor as you scroll
    const frontWheelLight = new THREE.PointLight(0xffb824, 0.35, 4.6, 2);
    frontWheelLight.position.set(-0.88, 0.14, 0.15);
    stageGroup.add(frontWheelLight);
    const rearWheelLight = new THREE.PointLight(0xffb824, 0.35, 4.6, 2);
    rearWheelLight.position.set(0.88, 0.14, 0.15);
    stageGroup.add(rearWheelLight);

    // Mirrored reflection board underneath (desktop only — skipped on mobile to halve VRAM & prevent bottom-scroll crashes)
    let reflectRig = null;
    let reflectBoard = null;
    let reflectWheels = [];
    let refTex = [];
    const reflectLedMats = [];
    if (!isSmall) {
      const builtRef = buildSkateboardModel();
      reflectBoard = builtRef.pivotGroup;
      reflectWheels = builtRef.wheels;
      refTex = builtRef.textures;
      reflectBoard.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          obj.material = obj.material.clone();
          obj.material.transparent = true;
          obj.material.opacity = 0.16;
          obj.material.depthWrite = false;
          if (obj.userData.isWheelLed) {
            reflectLedMats.push(obj.material);
          }
        }
      });
      reflectRig = new THREE.Group();
      reflectRig.scale.set(1, -1, 1);
      reflectRig.position.y = -0.02;
      reflectRig.add(reflectBoard);
      stageGroup.add(reflectRig);
    }

    // Soft elliptical contact shadow
    const shadowTex = createShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 1.65), shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -0.01;
    stageGroup.add(shadowMesh);

    // State
    let width = window.innerWidth;
    let height = window.innerHeight;
    let lastScroll = window.scrollY;
    let wheelAngle = 0;
    let rideVel = 0;
    let smoothScroll = window.scrollY;
    let trickDist = 0;
    let trickIdx = 0;
    let wheelGlow = 0;
    let activeTrick = null; // { spec, start, dir }
    let pointerX = 0;
    let pointerY = 0;
    let dragging = false;
    let draggingCube = false;
    let hoveringCube = false;
    let cubeLastPtr = { x: 0, y: 0 };
    let cubeDragStart = { x: 0, y: 0 };
    let cubeVelX = 0; // pitch speed (rad/s)
    let cubeVelY = 0; // yaw speed (rad/s)
    let cubeHopStart = -1;
    let dragStart = { x: 0, y: 0, t: 0 };
    let dragOffset = { x: 0, y: 0 };
    let reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let introRide = 0;
    let lastTime = performance.now();

    const triggerCubeHop = () => {
      cubeHopStart = performance.now();
      cubeVelY += (Math.random() > 0.4 ? 1 : -1) * 5.2;
      cubeVelX += 1.4;
    };

    const hitTestCube = (clientX, clientY) => {
      ndcPointer.x = (clientX / Math.max(1, width)) * 2 - 1;
      ndcPointer.y = 1 - (clientY / Math.max(1, height)) * 2;
      raycaster.setFromCamera(ndcPointer, camera);
      const hits = raycaster.intersectObject(cubeWorldRig, true);
      return hits.length > 0;
    };

    const triggerTrick = (preferredKey) => {
      const spec = preferredKey
        ? TRICKS.find((t) => t.key === preferredKey) || TRICKS[0]
        : TRICKS[trickIdx++ % TRICKS.length];
      activeTrick = {
        spec,
        start: performance.now(),
        dir: Math.random() > 0.5 ? 1 : -1,
      };
    };

    // Public grab/trigger API for custom event calls
    const onManualTrick = (e) => {
      const d = e.detail || {};
      triggerTrick(d.key, d.x, d.y);
    };
    window.addEventListener('board:trick', onManualTrick);

    const onPointerMove = (e) => {
      pointerX = (e.clientX / Math.max(1, width)) * 2 - 1;
      pointerY = (e.clientY / Math.max(1, height)) * 2 - 1;
      if (draggingCube) {
        const dx = e.clientX - cubeLastPtr.x;
        const dy = e.clientY - cubeLastPtr.y;
        cubeLastPtr = { x: e.clientX, y: e.clientY };
        const ry = dx * 0.014;
        const rx = dy * 0.014;
        tmpUserDeltaQ.setFromAxisAngle(worldY, ry);
        userCubeQuat.premultiply(tmpUserDeltaQ);
        tmpUserDeltaQ.setFromAxisAngle(worldX, rx);
        userCubeQuat.premultiply(tmpUserDeltaQ);
        userCubeQuat.normalize();
        cubeVelY = ry * 36;
        cubeVelX = rx * 36;
        return;
      }
      if (dragging) {
        dragOffset.x = clamp((e.clientX - dragStart.x) / 140, -1, 1);
        dragOffset.y = clamp((dragStart.y - e.clientY) / 140, -1, 1);
        return;
      }
      const blocked = e.target?.closest?.('.pmodal, .drawer.is-open');
      const over = !blocked && hitTestCube(e.clientX, e.clientY);
      if (over !== hoveringCube) {
        hoveringCube = over;
        document.body.style.cursor = over ? 'grab' : '';
      }
    };

    const onPointerDown = (e) => {
      if (e.target?.closest?.('.pmodal, .drawer.is-open, a, button, input, textarea')) return;
      // Check Rubik's Cube FIRST using exact 3D raycasting so dragging the cube never grabs the board!
      if (hitTestCube(e.clientX, e.clientY)) {
        draggingCube = true;
        cubeLastPtr = { x: e.clientX, y: e.clientY };
        cubeDragStart = { x: e.clientX, y: e.clientY };
        cubeVelX = 0;
        cubeVelY = 0;
        document.body.style.cursor = 'grabbing';
        onGrabRef.current?.(true);
        return;
      }
      // Hit test rough board area so grabbing feels super natural without blocking links
      const dx = (e.clientX / width) * 2 - 1;
      const dy = 1 - (e.clientY / height) * 2;
      const rigPos = new THREE.Vector3();
      stageGroup.getWorldPosition(rigPos);
      rigPos.project(camera);
      const dist = Math.hypot(dx - rigPos.x, dy - rigPos.y);
      if (dist < 0.34) {
        dragging = true;
        dragStart = { x: e.clientX, y: e.clientY, t: performance.now() };
        onGrabRef.current?.(true);
      }
    };

    const onPointerUp = (e) => {
      if (draggingCube) {
        draggingCube = false;
        onGrabRef.current?.(false);
        document.body.style.cursor = hoveringCube ? 'grab' : '';
        const moved = Math.hypot(e.clientX - cubeDragStart.x, e.clientY - cubeDragStart.y);
        if (moved < 10) {
          triggerCubeHop();
        }
        return;
      }
      if (!dragging) return;
      dragging = false;
      onGrabRef.current?.(false);
      const vx = e.clientX - dragStart.x;
      const vy = dragStart.y - e.clientY;
      const mag = Math.hypot(vx, vy);
      if (mag < 28) {
        triggerTrick(null, e.clientX, e.clientY);
      } else if (Math.abs(vx) > Math.abs(vy) * 1.4) {
        triggerTrick(vx > 0 ? 'tre' : 'shove', e.clientX, e.clientY);
      } else if (vy > 40) {
        triggerTrick(vx > 20 ? 'kickflip' : vx < -20 ? 'hard' : 'ollie', e.clientX, e.clientY);
      } else {
        triggerTrick('varial', e.clientX, e.clientY);
      }
      dragOffset.x = 0;
      dragOffset.y = 0;
    };

    // Expose safe debug hooks
    window.__cubeState = () => ({
      quat: userCubeQuat.toArray().map((n) => Number(n.toFixed(3))),
      velY: Number(cubeVelY.toFixed(2)),
    });
    window.__cubeClick = triggerCubeHop;

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    window.addEventListener('resize', onResize);

    // Expose safe debug hook
    window.__boardTrigger = (key) => triggerTrick(key, width * 0.5, height * 0.72);

    let rafId = 0;
    const render = (now) => {
      rafId = requestAnimationFrame(render);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const tl = timelineRef.current;
      if (!tl) return;

      const sy = window.scrollY;
      const dScroll = sy - lastScroll;
      lastScroll = sy;
      if (Math.abs(sy - smoothScroll) > 2200) {
        smoothScroll = sy;
      } else {
        smoothScroll += (sy - smoothScroll) * (1 - Math.exp(-dt * 9.5));
      }

      // Intro slide-in from left after wordmark finishes scaling
      const targetRide = readyRef.current ? 1 : 0;
      introRide += (targetRide - introRide) * (1 - Math.exp(-dt * 9.5));

      // Wheel velocity & auto-tricks on normal scroll (skip huge instant jumps)
      rideVel += (dScroll * 0.045 - rideVel) * (1 - Math.exp(-dt * 9));
      wheelAngle -= rideVel * 1.15;
      if (!reducedMotion && Math.abs(dScroll) > 2 && Math.abs(dScroll) < 320 && sy > 350 && sy < tl.map.artboard.start - 200) {
        trickDist += Math.abs(dScroll);
        if (trickDist > 820 && !activeTrick) {
          trickDist = 0;
          triggerTrick(null);
        }
      }

      // Compute stage transforms per section using smooth blending
      const m = tl.map;
      const pPunch    = smoothstep(m.punch.start - 300, m.punch.start + 200, smoothScroll);
      const pExp      = smoothstep(m.experience.start - 300, m.experience.start + 220, smoothScroll);
      const pExpMid   = segProgress(smoothScroll, m.experience);
      const pWork     = smoothstep(m.work.start - 350, m.work.start + 250, smoothScroll);
      const pStack    = smoothstep(m.stack.start - 260, m.stack.start + 260, smoothScroll);
      const pStackMid = segProgress(smoothScroll, m.stack);
      const pAbout    = smoothstep(m.about.start - 280, m.about.start + 260, smoothScroll);
      const pFaq      = smoothstep(m.faq.start - 260, m.faq.start + 260, smoothScroll);
      const pFaqMid   = segProgress(smoothScroll, m.faq);
      const pArt      = smoothstep(m.artboard.start - 320, m.artboard.start + 260, smoothScroll);
      const pWorld    = smoothstep(m.contact.start - 300, m.contact.start + 260, smoothScroll);
      const maxBoardScroll = Math.max(0, tl.totalScroll - height);
      const ftStartB = Math.max(0, Math.min(m.footer.start - 260, maxBoardScroll - 460));
      const ftEndB = Math.max(ftStartB + 220, maxBoardScroll - 24);
      const pFooter   = smoothstep(ftStartB, ftEndB, smoothScroll);

      const isMobile = width < 810;
      const baseScale = isMobile ? 0.68 : clamp(width / 1440, 0.8, 1.12);

      // Exact viewport-projected center of the Figma selection box (.ab-sel-box)
      let artBoxX = isMobile ? 0 : 2.18;
      let artBoxY = isMobile ? -0.9 : -0.62;
      if (pArt > 0.05) {
        const boxEl = document.querySelector('.ab-sel-box');
        if (boxEl) {
          const r = boxEl.getBoundingClientRect();
          const ndcX = ((r.left + r.width * 0.5) / Math.max(1, width)) * 2 - 1;
          const ndcY = 1 - ((r.top + r.height * 0.5) / Math.max(1, height)) * 2;
          const vec = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
          const dir = vec.sub(camera.position).normalize();
          const t = -camera.position.z / dir.z;
          const hit = camera.position.clone().add(dir.multiplyScalar(t));
          artBoxX = hit.x;
          artBoxY = hit.y - 0.14;
        }
      }

      // Baseline hero pose (lower-center, 3/4 view — balanced beneath wordmark & face portal)
      let x = (isMobile ? 0.0 : -0.15) + (1 - introRide) * -3.6;
      let y = isMobile ? -1.48 : -1.52;
      let z = 0.0;
      let rotX = 0.04;
      let rotY = -0.44;
      let rotZ = 0.0;
      let scale = baseScale * (isMobile ? 0.72 : 0.94);
      let reflectOpacity = isMobile ? 0.08 : 0.17;
      let shadowOpacity = 0.58;

      // PUNCH quote pose: dramatic 3/4 showcase below "40% faster workflows."
      x = lerp(x, -0.1, pPunch);
      y = lerp(y, -1.48, pPunch);
      rotY = lerp(rotY, -0.46, pPunch);
      scale = lerp(scale, baseScale * 0.98, pPunch);

      // EXPERIENCE pose: sits cleanly below the résumé dossier card
      x = lerp(x, isMobile ? 0.0 : lerp(-0.1, 0.35, pExpMid), pExp);
      y = lerp(y, isMobile ? -1.85 : -1.94, pExp);
      rotX = lerp(rotX, 0.1, pExp);
      rotY = lerp(rotY, lerp(-0.48, -0.68, pExpMid), pExp);
      rotZ = lerp(rotZ, lerp(-0.04, -0.1, pExpMid), pExp);
      scale = lerp(scale, baseScale * (isMobile ? 0.58 : 0.72), pExp);
      reflectOpacity = lerp(reflectOpacity, 0.04, pExp);

      // WORK / PROJECTS gallery pose: straight profile cruising beneath floating posters
      x = lerp(x, Math.sin(smoothScroll * 0.002) * 0.25, pWork);
      y = lerp(y, isMobile ? -1.52 : -1.58, pWork);
      rotY = lerp(rotY, -0.05, pWork);
      rotX = lerp(rotX, 0.03, pWork);
      rotZ = lerp(rotZ, 0.0, pWork);
      scale = lerp(scale, baseScale * (isMobile ? 0.72 : 0.94), pWork);
      reflectOpacity = lerp(reflectOpacity, isMobile ? 0.08 : 0.16, pWork);

      // STACK paper wipe: rides the diagonal edge, then tucks cleanly below skill rows
      const wipePeak = Math.sin(smoothstep(0.0, 0.45, pStackMid) * Math.PI);
      x = lerp(x, isMobile ? 0.55 : lerp(0.55, 2.35, smoothstep(0.22, 0.65, pStackMid)), pStack);
      y = lerp(y, isMobile ? -2.08 : lerp(-1.72, -0.05, wipePeak * 0.7), pStack);
      rotX = lerp(rotX, 0.1, pStack);
      rotY = lerp(rotY, lerp(-0.42, -0.32, pStackMid), pStack);
      rotZ = lerp(rotZ, lerp(0.18, -0.04, pStackMid), pStack);
      scale = lerp(scale, baseScale * (isMobile ? 0.58 : 0.78), pStack);
      reflectOpacity = lerp(reflectOpacity, 0.0, pStack);
      shadowOpacity = lerp(shadowOpacity, 0.22, pStack);

      // ABOUT ledge: sweeps cleanly above top-right ledge without covering FIG. 05 label
      x = lerp(x, 2.55, pAbout);
      y = lerp(y, 0.72, pAbout);
      rotX = lerp(rotX, 0.08, pAbout);
      rotY = lerp(rotY, -1.05, pAbout);
      rotZ = lerp(rotZ, 0.58, pAbout);
      scale = lerp(scale, baseScale * 0.96, pAbout);
      shadowOpacity = lerp(shadowOpacity, 0.12, pAbout);

      // FAQ flyover: cruises cleanly along the lower margin below the Q&A cards
      x = lerp(x, lerp(-1.4, 1.35, pFaqMid), pFaq);
      y = lerp(y, -1.62 + Math.sin(pFaqMid * Math.PI) * 0.16, pFaq);
      rotX = lerp(rotX, 0.12, pFaq);
      rotY = lerp(rotY, -0.38 + pFaqMid * 0.65, pFaq);
      rotZ = lerp(rotZ, lerp(0.12, -0.08, pFaqMid), pFaq);
      scale = lerp(scale, baseScale * 0.78, pFaq);
      shadowOpacity = lerp(shadowOpacity, 0.22, pFaq);

      // ARTBOARD Figma bounding box: mathematically locked horizontal profile inside .ab-sel-box!
      x = lerp(x, artBoxX, pArt);
      y = lerp(y, artBoxY, pArt);
      rotX = lerp(rotX, 0.08, pArt);
      rotY = lerp(rotY, -0.03, pArt);
      rotZ = lerp(rotZ, 0.0, pArt);
      scale = lerp(scale, baseScale * (isMobile ? 0.68 : 0.98), pArt);
      reflectOpacity = lerp(reflectOpacity, 0.0, pArt);
      shadowOpacity = lerp(shadowOpacity, 0.0, pArt);

      // CONTACT cobblestone road finale: rear-3/4 rolling straight down the golden street
      x = lerp(x, 0.0, pWorld);
      y = lerp(y, -1.36, pWorld);
      rotX = lerp(rotX, 0.03, pWorld);
      rotY = lerp(rotY, -0.62, pWorld);
      rotZ = lerp(rotZ, 0.04, pWorld);
      scale = lerp(scale, baseScale * 0.9, pWorld);
      shadowOpacity = lerp(shadowOpacity, 0.5, pWorld);

      // FOOTER leaning upright on right edge showing natural birch maple deck, trucks & wheels!
      // Compute upright quaternion cleanly (length X -> world +Y, bottom -Y -> world +Z toward camera)
      const qRide = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(rotX, rotY, rotZ, 'XYZ')
      );
      // Exact upright wall-lean basis: length(+X) -> UP(+Y), grip(+Y) -> BACK(-Z), bottom maple+trucks(-Y) -> CAMERA(+Z)
      const basis = new THREE.Matrix4().makeBasis(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(0, 0, -1),
        new THREE.Vector3(-1, 0, 0)
      );
      const qUpright = new THREE.Quaternion().setFromRotationMatrix(basis);
      const qTilt = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(-0.18, -0.34, -0.09, 'YXZ')
      );
      const qFooter = qTilt.multiply(qUpright);

      x = lerp(x, isMobile ? 0.68 : 3.12, pFooter);
      y = lerp(y, isMobile ? -1.78 : -0.22, pFooter);
      scale = lerp(scale, baseScale * (isMobile ? 0.30 : 1.04), pFooter);
      shadowOpacity = lerp(shadowOpacity, 0.0, pFooter);
      reflectOpacity = lerp(reflectOpacity, 0.0, pFooter);

      // Subtle breathing + cursor tilt (disabled during footer lean)
      const idleScale = 1 - pFooter * 0.92;
      const idleBob = reducedMotion ? 0 : Math.sin(now * 0.0018) * 0.032 * idleScale;
      const tiltX = reducedMotion ? 0 : pointerY * 0.065 * idleScale;
      const tiltY = reducedMotion ? 0 : pointerX * 0.1 * idleScale;

      // Active trick animation offsets
      let trickY = 0;
      let trickRotX = 0;
      let trickRotY = 0;
      let trickRotZ = 0;
      if (activeTrick) {
        const elapsed = (now - activeTrick.start) / 1000;
        const u = elapsed / activeTrick.spec.dur;
        if (u >= 1) {
          activeTrick = null;
        } else {
          const sp = activeTrick.spec;
          if (sp.manual) {
            const mEnv = Math.sin(u * Math.PI);
            trickRotZ = sp.manual * mEnv;
            trickY = 0.06 * mEnv;
          } else {
            // Smooth parabolic pop + rotation catch
            const arc = 4 * u * (1 - u);
            const easeRot = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
            trickY = sp.H * arc * 1.65;
            trickRotX = sp.flip * easeRot * activeTrick.dir;
            trickRotY = sp.shove * easeRot * activeTrick.dir;
            trickRotZ = Math.sin(u * Math.PI * 2) * (sp.hard ? 0.55 : 0.24) * (1 - u * 0.4);
          }
        }
      }

      // Apply transform
      stageGroup.position.set(
        x + dragOffset.x * 0.45,
        y + idleBob + dragOffset.y * 0.35,
        z
      );
      stageGroup.scale.setScalar(scale);

      board.position.set(0, trickY, 0);
      if (pFooter > 0.001) {
        const qFinal = qRide.clone().slerp(qFooter, pFooter);
        const qTrick = new THREE.Quaternion().setFromEuler(
          new THREE.Euler(tiltX + trickRotX, tiltY + trickRotY, trickRotZ, 'XYZ')
        );
        board.quaternion.copy(qFinal).multiply(qTrick);
      } else {
        board.rotation.set(rotX + tiltX + trickRotX, rotY + tiltY + trickRotY, rotZ + trickRotZ);
      }

      // Sync reflection board (inverted mirror below floor, desktop only)
      if (reflectRig && reflectBoard) {
        reflectRig.visible = reflectOpacity > 0.01;
        reflectBoard.position.set(0, trickY, 0);
        reflectBoard.rotation.copy(board.rotation);
        reflectRig.traverse((obj) => {
          if (obj.isMesh && obj.material) {
            obj.material.opacity = reflectOpacity * clamp(1 - trickY * 0.72, 0.2, 1);
          }
        });
      }

      // Dynamic shadow scale & opacity with pop height
      shadowMesh.visible = shadowOpacity > 0.01;
      shadowMesh.rotation.z = board.rotation.y;
      const shS = 1 + trickY * 0.52;
      shadowMesh.scale.set(shS, shS, 1);
      shadowMat.opacity = shadowOpacity * clamp(1 - trickY * 0.58, 0.14, 1);

      // Update valid 3x3 Rubik's Cube solving progress:
      // 0.00 at Hero (validly scrambled) -> 1.00 as you reach Contact end / Footer (100% SOLVED!)
      const solveSpan = Math.max(1, m.footer.start - height * 0.35);
      const cubeProg = clamp(smoothScroll / solveSpan, 0, 1);
      rubik.setProgress(cubeProg);

      // Apply inertia from user drag/click spin on the Rubik's Cube
      if (!draggingCube && (Math.abs(cubeVelX) > 0.004 || Math.abs(cubeVelY) > 0.004)) {
        tmpUserDeltaQ.setFromAxisAngle(worldY, cubeVelY * dt);
        userCubeQuat.premultiply(tmpUserDeltaQ);
        tmpUserDeltaQ.setFromAxisAngle(worldX, cubeVelX * dt);
        userCubeQuat.premultiply(tmpUserDeltaQ);
        userCubeQuat.normalize();
        const damp = Math.exp(-dt * 2.8);
        cubeVelX *= damp;
        cubeVelY *= damp;
      }

      // Click hop arc for playful tactile feel
      let cubeHopY = 0;
      if (cubeHopStart >= 0) {
        const hu = (now - cubeHopStart) / 560;
        if (hu >= 1) {
          cubeHopStart = -1;
        } else {
          cubeHopY = Math.sin(hu * Math.PI) * 0.42;
        }
      }

      // Keep cube riding & tilting cleanly right on top of the skateboard deck, then
      // glide into the spotlight pool beside the upright leaning skateboard on Footer!
      const cubeHover = reducedMotion ? 0 : Math.sin(now * 0.0024) * 0.025;
      cubeDeckAnchor.position.y = deckTopY + cubeSize * 0.5 + 0.115 + cubeHover + cubeHopY;
      cubeDeckShadow.visible = pFooter < 0.72;
      cubeShadowMat.opacity = 0.44 * (1 - pFooter) * clamp(1 - cubeHopY * 1.1, 0.25, 1);
      const cs = 1 + cubeHopY * 0.4;
      cubeDeckShadow.scale.set(cs, cs, 1);

      board.updateWorldMatrix(true, true);
      cubeDeckAnchor.getWorldPosition(tmpDeckPos);
      cubeDeckAnchor.getWorldQuaternion(tmpDeckQuat);

      // Slight continuous yaw while riding so visitors see multiple mixed faces clearly
      tmpCubeSpinEuler.set(0.08, reducedMotion ? -0.52 : -0.52 + Math.sin(now * 0.0007) * 0.22, 0);
      tmpCubeLocalSpin.setFromEuler(tmpCubeSpinEuler);
      tmpDeckQuat.multiply(tmpCubeLocalSpin);

      // Footer showcase position strictly OFF the chessboard:
      // Desktop: gallery corridor between the chess a-file & upright leaning skateboard
      // Mobile: open floor strip below the tilted chessboard & beside the leaning skateboard
      tmpCubeFootPos.set(
        isMobile ? -0.60 : 2.18,
        isMobile ? -1.80 : -0.45 + cubeHover * 0.8 + cubeHopY * 0.7,
        isMobile ? 0.25 : 0.22
      );
      tmpCubeSpinEuler.set(
        0.44,
        reducedMotion ? -0.62 : -0.62 + Math.sin(now * 0.0009) * 0.36,
        0.06
      );
      tmpCubeFootQuat.setFromEuler(tmpCubeSpinEuler);

      cubeWorldRig.position.copy(tmpDeckPos).lerp(tmpCubeFootPos, pFooter);
      cubeWorldRig.quaternion.copy(tmpDeckQuat).slerp(tmpCubeFootQuat, pFooter);
      // Apply interactive user rotation on top cleanly in world axes
      cubeWorldRig.quaternion.premultiply(userCubeQuat);
      const rideCubeScale = scale;
      const footCubeScale = baseScale * (isMobile ? 0.46 : 0.86);
      cubeWorldRig.scale.setScalar(lerp(rideCubeScale, footCubeScale, pFooter));

      // Spin all 4 wheels + reflections
      for (const w of wheels) w.rotation.z = wheelAngle;
      for (const w of reflectWheels) w.rotation.z = wheelAngle;

      // Dynamic LED wheel illumination reacting smoothly to scroll velocity!
      const speedTarget = clamp(Math.abs(rideVel) * 0.52, 0, 1);
      const decayRate = speedTarget > wheelGlow ? 12.0 : 2.6;
      wheelGlow += (speedTarget - wheelGlow) * (1 - Math.exp(-dt * decayRate));
      const footerDim = 1 - pFooter * 0.62;
      const pulse = 1 + Math.sin(now * 0.014) * 0.09 * wheelGlow;
      const ledIntensity = (0.92 + wheelGlow * 3.85) * pulse * footerDim;
      for (const m of ledMats) {
        m.emissiveIntensity = ledIntensity;
        m.color.setHex(wheelGlow > 0.3 ? 0xfff3b5 : 0xffca42);
      }
      for (const m of reflectLedMats) {
        m.emissiveIntensity = ledIntensity * 0.72;
      }
      const floorGlow = (0.52 + wheelGlow * 3.1) * pulse * footerDim;
      frontWheelLight.intensity = floorGlow;
      rearWheelLight.intensity = floorGlow;

      // Subtle warm glow shift in cobblestone finale
      accentFill.intensity = lerp(0.65, 2.2, pWorld);
      keyLight.color.setHex(pWorld > 0.5 ? 0xffdfb0 : 0xfff1d6);

      // Keep leaning birch skateboard & solved Rubik's cube clearly visible on Footer
      if (canvasRef.current) {
        canvasRef.current.style.opacity = '1';
        canvasRef.current.style.visibility = 'visible';
      }
      if (!contextLost) {
        renderer.render(scene, camera);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      canvas.removeEventListener('webglcontextrestored', onContextRestored, false);
      window.removeEventListener('board:trick', onManualTrick);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', onResize);
      document.body.style.cursor = '';
      delete window.__boardTrigger;
      delete window.__cubeState;
      delete window.__cubeClick;
      textures.forEach((t) => t.dispose());
      refTex.forEach((t) => t.dispose());
      rubik.dispose();
      cubeShadowMat.map?.dispose();
      cubeShadowMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [timelineRef]);

  return <canvas ref={canvasRef} className="board-canvas" aria-hidden="true" />;
}
