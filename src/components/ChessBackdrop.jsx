import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* =====================================================================
   REALISTIC 3D STAUNTON CHESSBOARD BACKDROP — Levitsky vs. Marshall (1912)
   Exact position matching the uploaded reference (Black perspective:
   h-file left -> a-file right, rank 1 far -> rank 8 near):
   FEN: 5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1 b - - 0 23
   (Squares g5 & c5 highlighted in warm amber inlay.)
   ===================================================================== */

const BOARD_FEN = '5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1';
const HIGHLIGHT_SQUARES = new Set(['g5', 'c5']);

// Parse FEN into [{ piece, fileIdx(0=a..7=h), rankIdx(0=1..7=8), sq }]
function parseFen(placement) {
  const rows = placement.split('/');
  const out = [];
  rows.forEach((row, r) => {
    const rankNum = 8 - r; // 8..1
    let file = 0;
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') {
        file += Number(ch);
      } else {
        const sq = `${'abcdefgh'[file]}${rankNum}`;
        out.push({ piece: ch, fileIdx: file, rankIdx: rankNum - 1, sq });
        file++;
      }
    }
  });
  return out;
}

// Convert algebraic square to board-local (x, z) from Black's perspective:
// h-file (7) on LEFT (-x), a-file (0) on RIGHT (+x)
// rank 1 (0) at FAR (-z), rank 8 (7) at NEAR (+z)
function sqToXZ(fileIdx, rankIdx, sqSize) {
  const x = (3.5 - fileIdx) * sqSize;
  const z = (rankIdx - 3.5) * sqSize;
  return { x, z };
}

function makeBokehTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 224, 152, 0.95)');
  g.addColorStop(0.35, 'rgba(255, 198, 92, 0.42)');
  g.addColorStop(1, 'rgba(255, 186, 25, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBoardTextures() {
  // Include walnut border directly on the texture for crisp gold-leaf coordinates
  const size = 1280;
  const pad = 96;
  const inner = size - pad * 2;
  const sq = inner / 8;

  const colCv = document.createElement('canvas');
  colCv.width = size;
  colCv.height = size;
  const ctx = colCv.getContext('2d');

  const roughCv = document.createElement('canvas');
  roughCv.width = size;
  roughCv.height = size;
  const rCtx = roughCv.getContext('2d');

  let seed = 1912;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Outer rich dark walnut border frame
  const borderGrad = ctx.createLinearGradient(0, 0, size, size);
  borderGrad.addColorStop(0, '#2a1a11');
  borderGrad.addColorStop(0.5, '#1f120b');
  borderGrad.addColorStop(1, '#26160e');
  ctx.fillStyle = borderGrad;
  ctx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(142,142,142)';
  rCtx.fillRect(0, 0, size, size);

  // Subtle wood grain on outer frame
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.24)';
  for (let i = 0; i < 90; i++) {
    const gy = (i / 90) * size;
    ctx.lineWidth = 0.8 + rand() * 1.4;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.bezierCurveTo(size * 0.35, gy + (rand() - 0.5) * 14, size * 0.7, gy + (rand() - 0.5) * 14, size, gy + (rand() - 0.5) * 8);
    ctx.stroke();
  }

  // Brass inlay pinstripe separating border from the 64 squares
  ctx.strokeStyle = 'rgba(218, 174, 78, 0.78)';
  ctx.lineWidth = 6;
  ctx.strokeRect(pad - 6, pad - 6, inner + 12, inner + 12);

  for (let row = 0; row < 8; row++) {
    // row 0 = far side (rank 1), row 7 = near side (rank 8)
    const rankIdx = row;
    for (let col = 0; col < 8; col++) {
      // col 0 = left (h-file), col 7 = right (a-file)
      const fileIdx = 7 - col;
      // Standard chess coloring: a1 (0,0) is dark!
      const isLight = (fileIdx + rankIdx) % 2 === 1;
      const x = pad + col * sq;
      const y = pad + row * sq;
      const alg = `${'abcdefgh'[fileIdx]}${rankIdx + 1}`;
      const isHi = HIGHLIGHT_SQUARES.has(alg);

      // Rich walnut / warm bird's-eye maple base
      const grad = ctx.createLinearGradient(x, y, x + sq, y + sq);
      if (isHi) {
        grad.addColorStop(0, isLight ? '#d1ad56' : '#8b6826');
        grad.addColorStop(1, isLight ? '#ae8736' : '#6c4d19');
      } else if (isLight) {
        grad.addColorStop(0, '#d7be92');
        grad.addColorStop(1, '#c0a374');
      } else {
        grad.addColorStop(0, '#462b1b');
        grad.addColorStop(1, '#2b180e');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, sq, sq);

      // Organic directional wood grain fibers
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, sq, sq);
      ctx.clip();
      const grainColor = isLight ? 'rgba(116, 76, 30, 0.16)' : 'rgba(16, 7, 3, 0.30)';
      ctx.strokeStyle = grainColor;
      for (let g = 0; g < 18; g++) {
        const gy = y + (g / 18) * sq + (rand() - 0.5) * 4;
        ctx.lineWidth = 0.8 + rand() * 1.4;
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.bezierCurveTo(
          x + sq * 0.35, gy + (rand() - 0.5) * 8,
          x + sq * 0.65, gy + (rand() - 0.5) * 8,
          x + sq, gy + (rand() - 0.5) * 5
        );
        ctx.stroke();
      }
      ctx.restore();

      // Highlighted move squares (g5 & c5)
      if (isHi) {
        ctx.strokeStyle = 'rgba(255, 208, 84, 0.94)';
        ctx.lineWidth = 5;
        ctx.strokeRect(x + 3, y + 3, sq - 6, sq - 6);
      } else {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, sq - 1, sq - 1);
      }

      // Satin lacquer roughness (higher value prevents harsh mirror glare dots)
      const rv = isLight ? 148 + Math.floor(rand() * 18) : 132 + Math.floor(rand() * 16);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x, y, sq, sq);
    }
  }

  // Crisp gold-leaf rank & file labels centered on the outer walnut border
  ctx.font = '600 32px "DM Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(242, 208, 132, 0.78)';
  for (let col = 0; col < 8; col++) {
    const fileCh = 'abcdefgh'[7 - col];
    const cx = pad + col * sq + sq * 0.5;
    ctx.fillText(fileCh, cx, size - pad * 0.46);
    ctx.fillText(fileCh, cx, pad * 0.46);
  }
  for (let row = 0; row < 8; row++) {
    const cy = pad + row * sq + sq * 0.5;
    ctx.fillText(String(row + 1), pad * 0.46, cy);
    ctx.fillText(String(row + 1), size - pad * 0.46, cy);
  }

  const map = new THREE.CanvasTexture(colCv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCv);
  return { map, roughnessMap, totalBoardSize: (size / inner) * (sq * 8) };
}

/* Lathe-turned authentic Staunton piece geometries */
function makePieceGeometries() {
  const pawnPts = [
    [0, 0], [0.23, 0], [0.23, 0.045], [0.19, 0.09], [0.145, 0.14],
    [0.105, 0.24], [0.088, 0.34], [0.125, 0.38], [0.125, 0.41],
    [0.08, 0.43], [0.118, 0.51], [0.112, 0.58], [0.055, 0.63], [0, 0.64],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const rookPts = [
    [0, 0], [0.255, 0], [0.255, 0.05], [0.21, 0.10], [0.155, 0.18],
    [0.128, 0.36], [0.135, 0.50], [0.195, 0.56], [0.195, 0.66], [0.14, 0.66], [0, 0.64],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const bishopPts = [
    [0, 0], [0.25, 0], [0.25, 0.05], [0.205, 0.10], [0.14, 0.18],
    [0.102, 0.36], [0.14, 0.43], [0.125, 0.47], [0.095, 0.51],
    [0.135, 0.62], [0.10, 0.72], [0.032, 0.79], [0.042, 0.82], [0, 0.85],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const queenPts = [
    [0, 0], [0.27, 0], [0.27, 0.055], [0.22, 0.11], [0.155, 0.21],
    [0.112, 0.44], [0.16, 0.51], [0.145, 0.55], [0.11, 0.60],
    [0.175, 0.73], [0.155, 0.79], [0.095, 0.82], [0.05, 0.88], [0, 0.91],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const kingPts = [
    [0, 0], [0.28, 0], [0.28, 0.06], [0.228, 0.12], [0.16, 0.23],
    [0.116, 0.48], [0.168, 0.55], [0.155, 0.59], [0.118, 0.64],
    [0.175, 0.76], [0.145, 0.83], [0.085, 0.87], [0, 0.89],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const knightBasePts = [
    [0, 0], [0.255, 0], [0.255, 0.055], [0.21, 0.11], [0.155, 0.18], [0, 0.19],
  ].map(([x, y]) => new THREE.Vector2(x, y));

  // Sculpted classic Staunton horse-head profile (snout pointing toward +X)
  const kShape = new THREE.Shape();
  kShape.moveTo(-0.15, 0);
  kShape.lineTo(0.14, 0);
  kShape.quadraticCurveTo(0.16, 0.12, 0.09, 0.25);   // throat curve
  kShape.quadraticCurveTo(0.13, 0.34, 0.26, 0.39);   // lower jaw -> muzzle
  kShape.quadraticCurveTo(0.29, 0.44, 0.23, 0.48);   // nose tip
  kShape.quadraticCurveTo(0.16, 0.52, 0.10, 0.57);   // bridge of nose
  kShape.lineTo(0.05, 0.68);                          // pointed ear tip
  kShape.lineTo(0.00, 0.61);                          // behind ear
  kShape.quadraticCurveTo(-0.08, 0.62, -0.14, 0.50); // upper mane crest
  kShape.quadraticCurveTo(-0.22, 0.33, -0.19, 0.13); // sweeping back mane
  kShape.quadraticCurveTo(-0.18, 0.05, -0.15, 0);

  const knightHead = new THREE.ExtrudeGeometry(kShape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.026,
    bevelSegments: 3,
  });
  knightHead.translate(0, 0, -0.075);

  return {
    pawn: new THREE.LatheGeometry(pawnPts, 24),
    rook: new THREE.LatheGeometry(rookPts, 24),
    bishop: new THREE.LatheGeometry(bishopPts, 24),
    queen: new THREE.LatheGeometry(queenPts, 26),
    king: new THREE.LatheGeometry(kingPts, 26),
    knightBase: new THREE.LatheGeometry(knightBasePts, 24),
    knightHead,
    merlon: new THREE.BoxGeometry(0.082, 0.105, 0.082),
    coronetSphere: new THREE.SphereGeometry(0.036, 12, 10),
    crossV: new THREE.BoxGeometry(0.044, 0.175, 0.044),
    crossH: new THREE.BoxGeometry(0.135, 0.044, 0.044),
    feltPad: new THREE.CylinderGeometry(0.22, 0.23, 0.014, 20),
  };
}

function buildStauntonPiece(typeLower, isWhite, geos, mat, feltMat, accentMat) {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(geos.feltPad, feltMat);
  pad.position.y = 0.007;
  g.add(pad);

  if (typeLower === 'p') {
    const m = new THREE.Mesh(geos.pawn, mat);
    m.position.y = 0.012;
    g.add(m);
  } else if (typeLower === 'r') {
    const m = new THREE.Mesh(geos.rook, mat);
    m.position.y = 0.012;
    g.add(m);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const b = new THREE.Mesh(geos.merlon, mat);
      b.position.set(Math.cos(ang) * 0.148, 0.695, Math.sin(ang) * 0.148);
      b.rotation.y = -ang;
      g.add(b);
    }
  } else if (typeLower === 'b') {
    const m = new THREE.Mesh(geos.bishop, mat);
    m.position.y = 0.012;
    g.add(m);
  } else if (typeLower === 'q') {
    const m = new THREE.Mesh(geos.queen, mat);
    m.position.y = 0.012;
    g.add(m);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const s = new THREE.Mesh(geos.coronetSphere, i % 2 === 0 ? accentMat : mat);
      s.position.set(Math.cos(ang) * 0.145, 0.815, Math.sin(ang) * 0.145);
      g.add(s);
    }
    const top = new THREE.Mesh(geos.coronetSphere, accentMat);
    top.scale.setScalar(1.35);
    top.position.y = 0.94;
    g.add(top);
  } else if (typeLower === 'k') {
    const m = new THREE.Mesh(geos.king, mat);
    m.position.y = 0.012;
    g.add(m);
    const cv = new THREE.Mesh(geos.crossV, accentMat);
    cv.position.y = 0.99;
    const ch = new THREE.Mesh(geos.crossH, accentMat);
    ch.position.y = 1.015;
    g.add(cv, ch);
  } else if (typeLower === 'n') {
    const base = new THREE.Mesh(geos.knightBase, mat);
    base.position.y = 0.012;
    g.add(base);
    const head = new THREE.Mesh(geos.knightHead, mat);
    head.position.y = 0.165;
    // Heroic 3/4 profile angled diagonally so the stallion silhouette always reads cleanly
    head.rotation.y = isWhite ? -0.45 : 0.42;
    g.add(head);
  }

  g.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return g;
}

export default function ChessBackdrop({ active }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    const canvas = ref.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return undefined;
    }

    const isSmall = window.innerWidth < 640 || window.matchMedia?.('(pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.25 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSmall;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 80);

    // Responsive camera framing so ALL 64 squares (h1..a8) stay cleanly visible
    // underneath/around the contact info on both desktop & portrait mobile!
    const camCfg = {
      bx: 0, by: 6, bz: 11,
      tx: 0, ty: 0.4, tz: 0,
    };
    const updateCameraRig = () => {
      const vw = window.innerWidth;
      const vh = Math.max(1, window.innerHeight);
      const aspect = vw / vh;
      camera.aspect = aspect;
      if (aspect < 0.75) {
        // Portrait mobile: pull back far enough for all 8 files + walnut border to fit cleanly below ELSEWHERE card
        camera.fov = 44;
        camCfg.bx = 0;
        camCfg.by = 11.4;
        camCfg.bz = 15.2;
        camCfg.tx = 0;
        camCfg.ty = 2.6;
        camCfg.tz = -0.35;
      } else {
        // Desktop / landscape: full 8x8 board shifted slightly left so a7/b7 stay completely clear of the solved Rubik's cube & skateboard
        camera.fov = 36;
        camCfg.bx = -0.35;
        camCfg.by = 7.9;
        camCfg.bz = 11.8;
        camCfg.tx = 0.05;
        camCfg.ty = 1.45;
        camCfg.tz = -0.65;
      }
      camera.updateProjectionMatrix();
    };
    updateCameraRig();
    camera.position.set(camCfg.bx, camCfg.by, camCfg.bz);
    camera.lookAt(camCfg.tx, camCfg.ty, camCfg.tz);

    // Balanced gallery lighting — reveals lathe curvature on ivory White AND rim highlights on ebony Black
    const hemi = new THREE.HemisphereLight(0xaabce0, 0x2a1b10, 0.62);
    scene.add(hemi);

    const key = new THREE.SpotLight(0xffdca0, 34, 34, Math.PI / 3.8, 0.72, 1.15);
    key.position.set(-4.2, 10.5, 5.4);
    if (!isSmall) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.bias = -0.0004;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x88b0fa, 1.65);
    rim.position.set(6.5, 4.8, -6.5);
    scene.add(rim);

    const warmFill = new THREE.DirectionalLight(0xffc970, 0.62);
    warmFill.position.set(4.5, 2.2, 7.0);
    scene.add(warmFill);

    // Build realistic wooden chessboard cabinet
    const boardGroup = new THREE.Group();
    boardGroup.position.set(isSmall ? 0 : -1.05, 0, isSmall ? 0 : -0.15);
    boardGroup.rotation.y = isSmall ? 0 : 0.14;
    scene.add(boardGroup);

    const sqSize = 0.80;
    const playW = sqSize * 8;
    const { map, roughnessMap } = makeBoardTextures();
    // Exact outer texture scale matches 1280 / (1280 - 192) = 1280 / 1088
    const framedW = playW * (1280 / 1088);

    const playSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(framedW, framedW),
      new THREE.MeshStandardMaterial({
        map,
        roughnessMap,
        roughness: 0.62,
        metalness: 0.08,
      })
    );
    playSurface.rotation.x = -Math.PI / 2;
    playSurface.position.y = 0.002;
    playSurface.receiveShadow = true;
    boardGroup.add(playSurface);

    // Walnut outer cabinet plinth + subtle brass lip
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e120b, roughness: 0.44, metalness: 0.14 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a445, roughness: 0.28, metalness: 0.84 });
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(framedW + 0.18, 0.46, framedW + 0.18), frameMat);
    plinth.position.y = -0.23;
    plinth.receiveShadow = true;
    boardGroup.add(plinth);

    const lip = new THREE.Mesh(new THREE.BoxGeometry(framedW + 0.22, 0.03, framedW + 0.22), brassMat);
    lip.position.y = -0.025;
    boardGroup.add(lip);

    // Soft glowing amber inlay plates on g5 & c5 (Levitsky's highlighted last move squares)
    const hiGeo = new THREE.PlaneGeometry(sqSize * 0.94, sqSize * 0.94);
    const hiMat = new THREE.MeshBasicMaterial({
      color: 0xffba19,
      transparent: true,
      opacity: 0.10,
      depthWrite: false,
    });
    HIGHLIGHT_SQUARES.forEach((alg) => {
      const f = 'abcdefgh'.indexOf(alg[0]);
      const r = Number(alg[1]) - 1;
      const { x, z } = sqToXZ(f, r, sqSize);
      const hp = new THREE.Mesh(hiGeo, hiMat);
      hp.rotation.x = -Math.PI / 2;
      hp.position.set(x, 0.009, z);
      boardGroup.add(hp);
    });

    // Warm antique boxwood ivory (White) & satin ebonized rosewood (Black)
    const whiteMat = new THREE.MeshStandardMaterial({
      color: 0xe3cfac,
      roughness: 0.36,
      metalness: 0.05,
    });
    const blackMat = new THREE.MeshStandardMaterial({
      color: 0x1d191b,
      roughness: 0.27,
      metalness: 0.22,
    });
    const feltMat = new THREE.MeshStandardMaterial({ color: 0x144830, roughness: 0.95, metalness: 0 });
    const whiteAccent = new THREE.MeshStandardMaterial({ color: 0xd9b04c, roughness: 0.3, metalness: 0.78 });
    const blackAccent = new THREE.MeshStandardMaterial({ color: 0xdda948, roughness: 0.26, metalness: 0.84 });

    const geos = makePieceGeometries();
    const pieces = parseFen(BOARD_FEN);

    pieces.forEach(({ piece, fileIdx, rankIdx }) => {
      const isWhite = piece === piece.toUpperCase();
      const mesh = buildStauntonPiece(
        piece.toLowerCase(),
        isWhite,
        geos,
        isWhite ? whiteMat : blackMat,
        feltMat,
        isWhite ? whiteAccent : blackAccent
      );
      const { x, z } = sqToXZ(fileIdx, rankIdx, sqSize);
      mesh.position.set(x, 0, z);
      mesh.scale.setScalar(1.06);
      boardGroup.add(mesh);
    });

    // Soft glowing radial bokeh dust motes
    const bokehTex = makeBokehTexture();
    const moteCount = isSmall ? 32 : 70;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 14;
      motePos[i * 3 + 1] = 0.4 + Math.random() * 6.5;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 11;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      map: bokehTex,
      color: 0xffd27a,
      size: 0.22,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    let px = 0;
    let py = 0;
    let txP = 0;
    let tyP = 0;
    const onPointerMove = (e) => {
      txP = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      tyP = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    if (!isSmall) window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const small = window.innerWidth < 640;
      boardGroup.position.set(small ? 0 : -1.05, 0, small ? 0 : -0.15);
      boardGroup.rotation.y = small ? 0 : 0.14;
      updateCameraRig();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const render = (now) => {
      raf = requestAnimationFrame(render);
      const t = now * 0.001;
      px += (txP - px) * 0.04;
      py += (tyP - py) * 0.04;
      camera.position.x = camCfg.bx + Math.sin(t * 0.22) * 0.22 + px * 0.55;
      camera.position.y = camCfg.by + Math.sin(t * 0.17) * 0.10 - py * 0.22;
      camera.position.z = camCfg.bz;
      camera.lookAt(camCfg.tx, camCfg.ty, camCfg.tz);
      hiMat.opacity = 0.10 + Math.sin(t * 1.9) * 0.04;
      motes.rotation.y = t * 0.022;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      if (!isSmall) window.removeEventListener('pointermove', onPointerMove);
      map.dispose();
      roughnessMap.dispose();
      bokehTex.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      Object.values(geos).forEach((gg) => gg.dispose());
      whiteMat.dispose();
      blackMat.dispose();
      feltMat.dispose();
      whiteAccent.dispose();
      blackAccent.dispose();
      frameMat.dispose();
      brassMat.dispose();
      hiGeo.dispose();
      hiMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [active]);

  return <canvas ref={ref} className="chess-backdrop-canvas" aria-hidden="true" />;
}
