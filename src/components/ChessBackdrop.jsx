import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/* =====================================================================
   PHOTOREALISTIC 3D STAUNTON CHESSBOARD — Levitsky vs. Marshall (1912)
   Exact position (Black perspective: h-file left -> a-file right,
   rank 1 far -> rank 8 near):
   FEN: 5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1 b - - 0 23
   Quiet, self-implied centerpiece — no caption text required.
   ===================================================================== */

const BOARD_FEN = '5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1';
const HIGHLIGHT_SQUARES = new Set(['g5', 'c5']);

function seededRand(seed0) {
  let s = seed0 >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function parseFen(placement) {
  const rows = placement.split('/');
  const out = [];
  rows.forEach((row, r) => {
    const rankNum = 8 - r;
    let file = 0;
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') {
        file += Number(ch);
      } else {
        out.push({ piece: ch, fileIdx: file, rankIdx: rankNum - 1 });
        file++;
      }
    }
  });
  return out;
}

// Black's perspective: h-file (7) left (-x), a-file (0) right (+x)
// rank 1 (0) far (-z), rank 8 (7) near (+z)
function sqToXZ(fileIdx, rankIdx, sqSize) {
  return {
    x: (3.5 - fileIdx) * sqSize,
    z: (rankIdx - 3.5) * sqSize,
  };
}

/* Custom studio softbox PMREM environment — creates crisp curved lacquer reflections */
function buildStudioEnvironment(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0c0d12);

  // Overhead warm museum softbox
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 9),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.85, 2.15), side: THREE.DoubleSide })
  );
  topBox.position.set(-1.5, 8, 1.5);
  topBox.lookAt(0, 0, 0);
  envScene.add(topBox);

  // Cool vertical rim strip on right-back (carves crisp ebony edges)
  const rimStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 11),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 2.4, 3.6), side: THREE.DoubleSide })
  );
  rimStrip.position.set(8.5, 3.5, -5.5);
  rimStrip.lookAt(0, 0, 0);
  envScene.add(rimStrip);

  // Subtle warm side bounce card (brings out boxwood curve shadows)
  const leftCard = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.35, 1.05, 0.72), side: THREE.DoubleSide })
  );
  leftCard.position.set(-8.5, 2.6, 4.5);
  leftCard.lookAt(0, 0, 0);
  envScene.add(leftCard);

  // Low front specular kick
  const frontFill = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 2.4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.78, 0.68), side: THREE.DoubleSide })
  );
  frontFill.position.set(0, 1.2, 9.5);
  frontFill.lookAt(0, 0, 0);
  envScene.add(frontFill);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.035);
  envScene.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  pmrem.dispose();
  return envRT;
}

/* Soft radial bokeh mote sprite */
function makeBokehTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
  g.addColorStop(0, 'rgba(255, 228, 162, 0.92)');
  g.addColorStop(0.32, 'rgba(255, 198, 92, 0.34)');
  g.addColorStop(1, 'rgba(255, 186, 25, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* Soft circular AO contact shadow placed beneath every piece & board plinth */
function makeContactShadowTex(innerAlpha = 0.72) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, `rgba(4, 2, 1, ${innerAlpha})`);
  g.addColorStop(0.45, `rgba(6, 3, 2, ${innerAlpha * 0.62})`);
  g.addColorStop(0.75, `rgba(6, 3, 2, ${innerAlpha * 0.22})`);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/* Procedural wood-grain texture set for genuine turned boxwood / ebony chess pieces */
function makePieceWoodTextures(kind) {
  const size = 512;
  const colCv = document.createElement('canvas');
  colCv.width = size;
  colCv.height = size;
  const ctx = colCv.getContext('2d');

  const bumpCv = document.createElement('canvas');
  bumpCv.width = size;
  bumpCv.height = size;
  const bCtx = bumpCv.getContext('2d');

  const roughCv = document.createElement('canvas');
  roughCv.width = size;
  roughCv.height = size;
  const rCtx = roughCv.getContext('2d');

  const rand = seededRand(kind === 'white' ? 401 : 733);

  if (kind === 'white') {
    // Warm aged European boxwood — creamy honey base with subtle vertical amber fibers
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#eddcb8');
    bg.addColorStop(0.5, '#e2cc9f');
    bg.addColorStop(1, '#d3b884');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = 'rgb(128,128,128)';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgb(96,96,96)';
    rCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 220; i++) {
      const x = rand() * size;
      const w = 0.6 + rand() * 2.2;
      const alpha = 0.04 + rand() * 0.09;
      ctx.strokeStyle = rand() > 0.35 ? `rgba(148, 108, 52, ${alpha})` : `rgba(255, 246, 224, ${alpha * 1.1})`;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(
        x + (rand() - 0.5) * 26, size * 0.33,
        x + (rand() - 0.5) * 26, size * 0.66,
        x + (rand() - 0.5) * 14, size
      );
      ctx.stroke();

      const bv = Math.floor(114 + rand() * 28);
      bCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.lineWidth = w * 0.8;
      bCtx.stroke();

      const rv = Math.floor(78 + rand() * 44);
      rCtx.strokeStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.lineWidth = w;
      rCtx.stroke();
    }
    // Delicate wood pores
    for (let p = 0; p < 600; p++) {
      const px = rand() * size;
      const py = rand() * size;
      const plen = 3 + rand() * 14;
      ctx.fillStyle = 'rgba(130, 88, 38, 0.09)';
      ctx.fillRect(px, py, 0.9, plen);
      bCtx.fillStyle = 'rgb(88,88,88)';
      bCtx.fillRect(px, py, 0.9, plen);
    }
    // Subtle dark-base lathe ring AO near bottom of UV (v ≈ 0..0.14)
    const ao = ctx.createLinearGradient(0, size * 0.86, 0, size);
    ao.addColorStop(0, 'rgba(92, 62, 26, 0)');
    ao.addColorStop(1, 'rgba(56, 36, 14, 0.28)');
    ctx.fillStyle = ao;
    ctx.fillRect(0, size * 0.86, size, size * 0.14);
  } else {
    // Rich hand-rubbed ebonized rosewood — deep charcoal-espresso with subtle warm veins
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#2a2220');
    bg.addColorStop(0.55, '#1b1615');
    bg.addColorStop(1, '#120f0e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = 'rgb(128,128,128)';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = 'rgb(74,74,74)';
    rCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 220; i++) {
      const x = rand() * size;
      const w = 0.7 + rand() * 2.4;
      const isWarm = rand() > 0.45;
      ctx.strokeStyle = isWarm
        ? `rgba(88, 56, 38, ${0.12 + rand() * 0.14})`
        : `rgba(8, 6, 6, ${0.22 + rand() * 0.2})`;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(
        x + (rand() - 0.5) * 28, size * 0.35,
        x + (rand() - 0.5) * 28, size * 0.7,
        x + (rand() - 0.5) * 16, size
      );
      ctx.stroke();

      const bv = Math.floor(110 + rand() * 34);
      bCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.lineWidth = w * 0.8;
      bCtx.stroke();

      const rv = Math.floor(54 + rand() * 48);
      rCtx.strokeStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.lineWidth = w;
      rCtx.stroke();
    }
    for (let p = 0; p < 550; p++) {
      const px = rand() * size;
      const py = rand() * size;
      bCtx.fillStyle = 'rgb(76,76,76)';
      bCtx.fillRect(px, py, 0.9, 4 + rand() * 14);
    }
  }

  const map = new THREE.CanvasTexture(colCv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCv);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCv);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap, roughnessMap };
}

/* Heirloom marquetry walnut & bird's-eye maple chessboard textures (albedo + bump + roughness) */
function makeBoardTextures() {
  const size = 1536;
  const pad = 118;
  const inner = size - pad * 2;
  const sq = inner / 8;

  const colCv = document.createElement('canvas');
  colCv.width = size;
  colCv.height = size;
  const ctx = colCv.getContext('2d');

  const bumpCv = document.createElement('canvas');
  bumpCv.width = size;
  bumpCv.height = size;
  const bCtx = bumpCv.getContext('2d');

  const roughCv = document.createElement('canvas');
  roughCv.width = size;
  roughCv.height = size;
  const rCtx = roughCv.getContext('2d');

  const rand = seededRand(1912);

  // Outer mitered dark figured walnut border
  const borderGrad = ctx.createLinearGradient(0, 0, size, size);
  borderGrad.addColorStop(0, '#2c1910');
  borderGrad.addColorStop(0.5, '#1d100a');
  borderGrad.addColorStop(1, '#27150d');
  ctx.fillStyle = borderGrad;
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(140,140,140)';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(108,108,108)';
  rCtx.fillRect(0, 0, size, size);

  // Cathedral grain on outer walnut frame
  for (let i = 0; i < 140; i++) {
    const gy = (i / 140) * size;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(68, 38, 22, 0.25)' : 'rgba(8, 3, 2, 0.34)';
    ctx.lineWidth = 0.9 + rand() * 2.1;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.bezierCurveTo(
      size * 0.3, gy + (rand() - 0.5) * 20,
      size * 0.7, gy + (rand() - 0.5) * 20,
      size, gy + (rand() - 0.5) * 10
    );
    ctx.stroke();

    const bv = Math.floor(124 + rand() * 30);
    bCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.lineWidth = 1;
    bCtx.stroke();
  }

  // Crisp miter diagonal lines at the 4 corners of the cabinet frame
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.lineWidth = 3;
  bCtx.strokeStyle = 'rgb(75,75,75)';
  bCtx.lineWidth = 3;
  const miters = [
    [0, 0, pad, pad],
    [size, 0, size - pad, pad],
    [0, size, pad, size - pad],
    [size, size, size - pad, size - pad],
  ];
  miters.forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    bCtx.beginPath(); bCtx.moveTo(x1, y1); bCtx.lineTo(x2, y2); bCtx.stroke();
  });

  // Double maple + brass marquetry inlay pinstripe framing the 64 squares
  ctx.strokeStyle = '#c89b44';
  ctx.lineWidth = 9;
  ctx.strokeRect(pad - 9, pad - 9, inner + 18, inner + 18);
  ctx.strokeStyle = '#180d07';
  ctx.lineWidth = 4;
  ctx.strokeRect(pad - 2, pad - 2, inner + 4, inner + 4);
  ctx.strokeStyle = 'rgba(224, 198, 146, 0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad - 15, pad - 15, inner + 30, inner + 30);

  // Draw all 64 marquetry squares with alternating veneer grain directions
  for (let row = 0; row < 8; row++) {
    const rankIdx = row;
    for (let col = 0; col < 8; col++) {
      const fileIdx = 7 - col;
      const isLight = (fileIdx + rankIdx) % 2 === 1;
      const x = pad + col * sq;
      const y = pad + row * sq;
      const alg = `${'abcdefgh'[fileIdx]}${rankIdx + 1}`;
      const isHi = HIGHLIGHT_SQUARES.has(alg);

      // Base color with subtle per-square tonal variation (authentic individual veneers!)
      const shift = (rand() - 0.5) * 14;
      const grad = ctx.createLinearGradient(x, y, x + sq, y + sq);
      if (isHi) {
        // Subtle burnished antique gold-walnut highlight on Levitsky's g5 & c5 squares
        grad.addColorStop(0, `rgb(${Math.round(138 + shift)}, ${Math.round(104 + shift * 0.7)}, 44)`);
        grad.addColorStop(1, `rgb(${Math.round(102 + shift)}, ${Math.round(74 + shift * 0.6)}, 28)`);
      } else if (isLight) {
        grad.addColorStop(0, `rgb(${Math.round(218 + shift)}, ${Math.round(192 + shift * 0.85)}, ${Math.round(145 + shift * 0.7)})`);
        grad.addColorStop(1, `rgb(${Math.round(196 + shift)}, ${Math.round(166 + shift * 0.8)}, ${Math.round(118 + shift * 0.6)})`);
      } else {
        grad.addColorStop(0, `rgb(${Math.round(76 + shift * 0.5)}, ${Math.round(47 + shift * 0.35)}, ${Math.round(30 + shift * 0.25)})`);
        grad.addColorStop(1, `rgb(${Math.round(52 + shift * 0.4)}, ${Math.round(30 + shift * 0.3)}, ${Math.round(18 + shift * 0.2)})`);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, sq, sq);

      // Directional wood grain fibers (horizontal on light squares, subtle angled on dark)
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, sq, sq); ctx.clip();
      bCtx.save();
      bCtx.beginPath(); bCtx.rect(x, y, sq, sq); bCtx.clip();

      const lines = 28;
      for (let g = 0; g < lines; g++) {
        const horiz = isLight;
        const pos = (g / lines) * sq + (rand() - 0.5) * 4;
        const cAlpha = isLight ? (0.06 + rand() * 0.12) : (0.14 + rand() * 0.18);
        ctx.strokeStyle = isLight ? `rgba(128, 86, 36, ${cAlpha})` : `rgba(18, 8, 4, ${cAlpha})`;
        ctx.lineWidth = 0.7 + rand() * 1.9;
        ctx.beginPath();
        if (horiz) {
          ctx.moveTo(x, y + pos);
          ctx.bezierCurveTo(x + sq * 0.33, y + pos + (rand() - 0.5) * 10, x + sq * 0.66, y + pos + (rand() - 0.5) * 10, x + sq, y + pos + (rand() - 0.5) * 6);
        } else {
          ctx.moveTo(x + pos, y);
          ctx.bezierCurveTo(x + pos + (rand() - 0.5) * 10, y + sq * 0.33, x + pos + (rand() - 0.5) * 10, y + sq * 0.66, x + pos + (rand() - 0.5) * 6, y + sq);
        }
        ctx.stroke();

        const bv = Math.floor(114 + rand() * 34);
        bCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.lineWidth = 0.8 + rand() * 1.2;
        bCtx.stroke();
      }

      // Bird's-eye maple burl knots on light squares
      if (isLight && !isHi) {
        const eyes = 2 + Math.floor(rand() * 4);
        for (let e = 0; e < eyes; e++) {
          const ex = x + 16 + rand() * (sq - 32);
          const ey = y + 16 + rand() * (sq - 32);
          const er = 2.5 + rand() * 5.5;
          const eg = ctx.createRadialGradient(ex, ey, 0.5, ex, ey, er);
          eg.addColorStop(0, 'rgba(138, 92, 38, 0.28)');
          eg.addColorStop(0.55, 'rgba(168, 122, 62, 0.14)');
          eg.addColorStop(1, 'rgba(168, 122, 62, 0)');
          ctx.fillStyle = eg;
          ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
        }
      }
      // Subtle recessed warm glow inside g5 & c5 highlight squares
      if (isHi) {
        const hg = ctx.createRadialGradient(x + sq * 0.5, y + sq * 0.5, sq * 0.1, x + sq * 0.5, y + sq * 0.5, sq * 0.72);
        hg.addColorStop(0, 'rgba(255, 208, 86, 0.26)');
        hg.addColorStop(1, 'rgba(255, 180, 32, 0.04)');
        ctx.fillStyle = hg;
        ctx.fillRect(x, y, sq, sq);
      }

      ctx.restore();
      bCtx.restore();

      // Microscopic marquetry veneer bevel seam in bump & albedo
      if (isHi) {
        ctx.strokeStyle = 'rgba(255, 210, 88, 0.92)';
        ctx.lineWidth = 6;
        ctx.strokeRect(x + 3.5, y + 3.5, sq - 7, sq - 7);
        bCtx.strokeStyle = 'rgb(180,180,180)';
        bCtx.lineWidth = 4;
        bCtx.strokeRect(x + 3.5, y + 3.5, sq - 7, sq - 7);
      } else {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.26)';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x + 0.8, y + 0.8, sq - 1.6, sq - 1.6);
        bCtx.strokeStyle = 'rgb(70,70,70)';
        bCtx.lineWidth = 2;
        bCtx.strokeRect(x + 1, y + 1, sq - 2, sq - 2);
      }

      // Lacquered French-polish roughness variation (satin sheen, never harsh flat plastic)
      const rv = isLight ? 102 + Math.floor(rand() * 22) : 88 + Math.floor(rand() * 20);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x, y, sq, sq);
    }
  }

  // Subtle inlaid brass algebraic coordinates centered on outer walnut border
  ctx.font = '600 34px "DM Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(232, 198, 122, 0.82)';
  for (let col = 0; col < 8; col++) {
    const fileCh = 'abcdefgh'[7 - col];
    const cx = pad + col * sq + sq * 0.5;
    ctx.fillText(fileCh, cx, size - pad * 0.44);
    ctx.fillText(fileCh, cx, pad * 0.44);
  }
  for (let row = 0; row < 8; row++) {
    const cy = pad + row * sq + sq * 0.5;
    ctx.fillText(String(row + 1), pad * 0.44, cy);
    ctx.fillText(String(row + 1), size - pad * 0.44, cy);
  }

  const map = new THREE.CanvasTexture(colCv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCv);
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCv);
  roughnessMap.anisotropy = 4;

  return { map, bumpMap, roughnessMap };
}

/* Dark brushed-obsidian gallery table texture with radial alpha vignette fade (no hard horizon cut!) */
function makeTableTextures() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const rand = seededRand(909);

  ctx.fillStyle = '#090809';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 320; i++) {
    const y = rand() * size;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(255,228,180,0.018)' : 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 0.8 + rand() * 1.6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y + (rand() - 0.5) * 3);
    ctx.stroke();
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.colorSpace = THREE.SRGBColorSpace;

  const ac = document.createElement('canvas');
  ac.width = 512;
  ac.height = 512;
  const actx = ac.getContext('2d');
  const ag = actx.createRadialGradient(256, 256, 95, 256, 256, 252);
  ag.addColorStop(0, 'rgb(255,255,255)');
  ag.addColorStop(0.55, 'rgb(160,160,160)');
  ag.addColorStop(0.84, 'rgb(28,28,28)');
  ag.addColorStop(1, 'rgb(0,0,0)');
  actx.fillStyle = ag;
  actx.fillRect(0, 0, 512, 512);
  const alphaMap = new THREE.CanvasTexture(ac);

  return { map, alphaMap };
}

/* Build a curved merlon wall segment for authentic recessed-top Staunton Rooks */
function makeRookMerlonGeometry(innerR, outerR, arcAngle, height) {
  const shape = new THREE.Shape();
  const half = arcAngle / 2;
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const a = -half + (i / steps) * arcAngle;
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const a = -half + (i / steps) * arcAngle;
    shape.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  // Rotate so depth extrudes upward along +Y
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/* Multi-part sculpted 3D Staunton Knight head (ears, snout, cheek muscles, serrated mane) */
function makeKnightGeometries() {
  // Primary thick muscular neck & head profile (beveled deeply for rounded organic cheeks)
  const main = new THREE.Shape();
  main.moveTo(-0.145, 0);
  main.lineTo(0.135, 0);
  main.quadraticCurveTo(0.145, 0.09, 0.085, 0.21);   // curved throat
  main.quadraticCurveTo(0.105, 0.29, 0.165, 0.35);   // underside jaw
  main.quadraticCurveTo(0.245, 0.375, 0.275, 0.425); // rounded lower chin & lip
  main.quadraticCurveTo(0.285, 0.475, 0.235, 0.505); // nostril & snout bridge
  main.quadraticCurveTo(0.155, 0.545, 0.095, 0.595); // brow ridge
  main.quadraticCurveTo(0.055, 0.65, 0.005, 0.625);  // poll crown
  main.quadraticCurveTo(-0.075, 0.615, -0.145, 0.495); // upper arched crest
  main.quadraticCurveTo(-0.225, 0.335, -0.20, 0.145);  // sweeping neck mane
  main.quadraticCurveTo(-0.185, 0.055, -0.145, 0);

  const body = new THREE.ExtrudeGeometry(main, {
    depth: 0.135,
    bevelEnabled: true,
    bevelThickness: 0.056,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 16,
  });
  body.translate(0, 0, -0.0675);

  // Tapered sculptural snout bridge overlay extending clearly forward for unmistakable stallion silhouette
  const snoutGeo = new THREE.CylinderGeometry(0.04, 0.068, 0.22, 14);
  snoutGeo.rotateZ(Math.PI * 0.40);

  // Sculpted serrated crest mane running along the curved spine
  const mane = new THREE.Shape();
  mane.moveTo(-0.02, 0.60);
  mane.lineTo(-0.09, 0.56);
  mane.lineTo(-0.11, 0.52);
  mane.lineTo(-0.16, 0.48);
  mane.lineTo(-0.15, 0.42);
  mane.lineTo(-0.205, 0.36);
  mane.lineTo(-0.19, 0.28);
  mane.lineTo(-0.22, 0.20);
  mane.lineTo(-0.175, 0.11);
  mane.lineTo(-0.145, 0.02);
  mane.lineTo(-0.085, 0.08);
  mane.lineTo(-0.09, 0.36);
  mane.lineTo(-0.03, 0.52);
  mane.closePath();
  const maneGeo = new THREE.ExtrudeGeometry(mane, {
    depth: 0.052,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  maneGeo.translate(0, 0, -0.026);

  // Pointed sculpted ear cone (placed as matched left/right pair)
  const earGeo = new THREE.ConeGeometry(0.036, 0.165, 10);
  // Subtle rounded eye boss
  const eyeGeo = new THREE.SphereGeometry(0.019, 10, 8);
  // Jawline chin curve bevel
  const chestGeo = new THREE.SphereGeometry(0.118, 14, 10);

  return { body, snoutGeo, maneGeo, earGeo, eyeGeo, chestGeo };
}

/* Authentic high-resolution House of Staunton tournament piece geometries */
function makePieceGeometries() {
  const pts = (arr) => arr.map(([x, y]) => new THREE.Vector2(x, y));

  const pawnPts = pts([
    [0, 0], [0.232, 0], [0.236, 0.028], [0.224, 0.055], [0.192, 0.072],
    [0.198, 0.092], [0.155, 0.128], [0.122, 0.19], [0.096, 0.295],
    [0.086, 0.362], [0.132, 0.382], [0.138, 0.398], [0.118, 0.415],
    [0.082, 0.428], [0.076, 0.445], [0.105, 0.482], [0.124, 0.545],
    [0.112, 0.605], [0.068, 0.648], [0.025, 0.664], [0, 0.666],
  ]);

  const rookPts = pts([
    [0, 0], [0.256, 0], [0.26, 0.032], [0.246, 0.064], [0.214, 0.084],
    [0.218, 0.106], [0.172, 0.145], [0.148, 0.22], [0.132, 0.38],
    [0.136, 0.47], [0.168, 0.495], [0.172, 0.515], [0.148, 0.532],
    [0.198, 0.562], [0.206, 0.635], [0.145, 0.635], [0.138, 0.585],
    [0.08, 0.578], [0, 0.578],
  ]);

  const bishopPts = pts([
    [0, 0], [0.25, 0], [0.255, 0.03], [0.24, 0.06], [0.208, 0.082],
    [0.212, 0.102], [0.168, 0.145], [0.13, 0.22], [0.102, 0.355],
    [0.095, 0.41], [0.15, 0.432], [0.156, 0.452], [0.126, 0.468],
    [0.134, 0.484], [0.102, 0.502], [0.094, 0.52], [0.132, 0.58],
    [0.142, 0.642], [0.118, 0.715], [0.064, 0.778], [0.024, 0.80],
    [0.045, 0.828], [0.038, 0.858], [0, 0.87],
  ]);

  const queenPts = pts([
    [0, 0], [0.272, 0], [0.278, 0.034], [0.262, 0.068], [0.226, 0.09],
    [0.232, 0.115], [0.184, 0.162], [0.144, 0.245], [0.116, 0.385],
    [0.112, 0.465], [0.172, 0.492], [0.18, 0.512], [0.144, 0.53],
    [0.158, 0.55], [0.124, 0.572], [0.114, 0.592], [0.145, 0.645],
    [0.188, 0.728], [0.194, 0.768], [0.158, 0.768], [0.136, 0.73],
    [0.105, 0.77], [0.072, 0.805], [0.036, 0.822], [0.056, 0.858],
    [0.042, 0.892], [0, 0.902],
  ]);

  const kingPts = pts([
    [0, 0], [0.285, 0], [0.292, 0.036], [0.275, 0.072], [0.236, 0.096],
    [0.244, 0.122], [0.194, 0.172], [0.15, 0.265], [0.12, 0.42],
    [0.116, 0.515], [0.18, 0.544], [0.188, 0.566], [0.148, 0.585],
    [0.168, 0.606], [0.132, 0.626], [0.118, 0.646], [0.156, 0.708],
    [0.188, 0.778], [0.182, 0.82], [0.138, 0.865], [0.088, 0.896],
    [0.045, 0.91], [0, 0.912],
  ]);

  const knightBasePts = pts([
    [0, 0], [0.258, 0], [0.264, 0.034], [0.248, 0.068], [0.214, 0.088],
    [0.218, 0.112], [0.174, 0.152], [0.152, 0.195], [0.168, 0.212], [0, 0.214],
  ]);

  // Sculpted flared Maltese/pattee King cross
  const crossShape = new THREE.Shape();
  crossShape.moveTo(-0.022, 0);
  crossShape.lineTo(0.022, 0);
  crossShape.lineTo(0.03, 0.068);
  crossShape.lineTo(0.082, 0.06);
  crossShape.lineTo(0.086, 0.112);
  crossShape.lineTo(0.03, 0.104);
  crossShape.lineTo(0.034, 0.162);
  crossShape.lineTo(-0.034, 0.162);
  crossShape.lineTo(-0.03, 0.104);
  crossShape.lineTo(-0.086, 0.112);
  crossShape.lineTo(-0.082, 0.06);
  crossShape.lineTo(-0.03, 0.068);
  crossShape.closePath();
  const kingCross = new THREE.ExtrudeGeometry(crossShape, {
    depth: 0.038,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  kingCross.translate(0, 0, -0.019);

  // Classic diagonal bishop mitre cleft cutout plate (matte dark recessed slit)
  const mitreSlit = new THREE.BoxGeometry(0.115, 0.022, 0.26);

  return {
    pawn: new THREE.LatheGeometry(pawnPts, 36),
    rook: new THREE.LatheGeometry(rookPts, 36),
    rookMerlon: makeRookMerlonGeometry(0.138, 0.205, 0.62, 0.095),
    bishop: new THREE.LatheGeometry(bishopPts, 36),
    mitreSlit,
    queen: new THREE.LatheGeometry(queenPts, 38),
    coronetTip: new THREE.SphereGeometry(0.027, 14, 10),
    king: new THREE.LatheGeometry(kingPts, 38),
    kingCross,
    knightBase: new THREE.LatheGeometry(knightBasePts, 36),
    knight: makeKnightGeometries(),
    feltPad: new THREE.CylinderGeometry(0.228, 0.236, 0.014, 30),
    brassFootRing: new THREE.TorusGeometry(0.228, 0.007, 10, 32),
    aoDisc: new THREE.PlaneGeometry(0.76, 0.76),
  };
}

function buildStauntonPiece(typeLower, isWhite, geos, mat, feltMat, slitMat, brassMat, aoMat) {
  const g = new THREE.Group();

  // Grounding AO contact disc right under every piece (realistic even on mobile w/o shadow maps)
  const ao = new THREE.Mesh(geos.aoDisc, aoMat);
  ao.rotation.x = -Math.PI / 2;
  ao.position.y = 0.004;
  g.add(ao);

  // Green billiard baize felt base pad
  const pad = new THREE.Mesh(geos.feltPad, feltMat);
  pad.position.y = 0.008;
  pad.scale.setScalar(typeLower === 'k' ? 1.18 : typeLower === 'q' ? 1.12 : typeLower === 'p' ? 0.96 : 1.05);
  g.add(pad);

  // Subtle whisper-thin weighted tournament collar line at foot rim
  const ring = new THREE.Mesh(geos.brassFootRing, brassMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.018;
  ring.scale.setScalar(typeLower === 'k' ? 1.22 : typeLower === 'q' ? 1.16 : typeLower === 'p' ? 0.99 : 1.09);
  g.add(ring);

  if (typeLower === 'p') {
    const m = new THREE.Mesh(geos.pawn, mat);
    m.position.y = 0.014;
    g.add(m);
  } else if (typeLower === 'r') {
    const m = new THREE.Mesh(geos.rook, mat);
    m.position.y = 0.014;
    g.add(m);
    for (let i = 0; i < 6; i++) {
      const mer = new THREE.Mesh(geos.rookMerlon, mat);
      mer.position.y = 0.642;
      mer.rotation.y = (i / 6) * Math.PI * 2;
      g.add(mer);
    }
  } else if (typeLower === 'b') {
    const m = new THREE.Mesh(geos.bishop, mat);
    m.position.y = 0.014;
    g.add(m);
    const slit = new THREE.Mesh(geos.mitreSlit, slitMat);
    slit.position.set(0.052, 0.69, 0);
    slit.rotation.z = -0.78;
    g.add(slit);
  } else if (typeLower === 'q') {
    const m = new THREE.Mesh(geos.queen, mat);
    m.position.y = 0.014;
    g.add(m);
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      const tip = new THREE.Mesh(geos.coronetTip, mat);
      tip.position.set(Math.cos(ang) * 0.172, 0.788, Math.sin(ang) * 0.172);
      g.add(tip);
    }
  } else if (typeLower === 'k') {
    const m = new THREE.Mesh(geos.king, mat);
    m.position.y = 0.014;
    g.add(m);
    const cross = new THREE.Mesh(geos.kingCross, mat);
    cross.position.y = 0.916;
    cross.rotation.y = isWhite ? -0.35 : 0.35;
    g.add(cross);
  } else if (typeLower === 'n') {
    const base = new THREE.Mesh(geos.knightBase, mat);
    base.position.y = 0.014;
    g.add(base);

    const headGroup = new THREE.Group();
    headGroup.position.y = 0.195;
    // Crisp side-3/4 stallion stance so snout, jaw notch, ears, and mane read unmistakably
    headGroup.rotation.y = isWhite ? -0.22 : 0.22;

    const body = new THREE.Mesh(geos.knight.body, mat);
    headGroup.add(body);

    const chest = new THREE.Mesh(geos.knight.chestGeo, mat);
    chest.scale.set(1.05, 1.32, 0.88);
    chest.position.set(-0.01, 0.145, 0);
    headGroup.add(chest);

    const snout = new THREE.Mesh(geos.knight.snoutGeo, mat);
    snout.position.set(0.215, 0.442, 0);
    headGroup.add(snout);

    const mane = new THREE.Mesh(geos.knight.maneGeo, mat);
    headGroup.add(mane);

    [-1, 1].forEach((side) => {
      const ear = new THREE.Mesh(geos.knight.earGeo, mat);
      ear.position.set(0.042, 0.665, side * 0.056);
      ear.rotation.z = -0.32;
      ear.rotation.x = side * 0.14;
      headGroup.add(ear);

      const eye = new THREE.Mesh(geos.knight.eyeGeo, slitMat);
      eye.position.set(0.115, 0.528, side * 0.088);
      headGroup.add(eye);
    });

    g.add(headGroup);
  }

  g.traverse((obj) => {
    if (obj.isMesh && obj.material !== aoMat) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  return g;
}

export default function ChessBackdrop({ active, dimmed = false }) {
  const ref = useRef(null);

  useEffect(() => {
    const isSmall = window.innerWidth < 810 || window.matchMedia?.('(pointer: coarse)').matches;
    if (!active || isSmall) return undefined;
    const canvas = ref.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.85);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !isSmall;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const envRT = buildStudioEnvironment(renderer);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 90);
    const camCfg = { bx: 0, by: 7, bz: 11, tx: 0, ty: 1.4, tz: -0.6 };

    const updateCameraRig = () => {
      const vw = window.innerWidth;
      const vh = Math.max(1, window.innerHeight);
      const aspect = vw / vh;
      camera.aspect = aspect;
      if (aspect < 0.75) {
        camera.fov = 44;
        camCfg.bx = 0;
        camCfg.by = 12.1;
        camCfg.bz = 16.5;
        camCfg.tx = 0;
        camCfg.ty = 2.65;
        camCfg.tz = -0.25;
      } else {
        camera.fov = 35;
        camCfg.bx = -0.35;
        camCfg.by = 7.7;
        camCfg.bz = 11.6;
        camCfg.tx = 0.05;
        camCfg.ty = 1.45;
        camCfg.tz = -0.65;
      }
      camera.updateProjectionMatrix();
    };
    updateCameraRig();
    camera.position.set(camCfg.bx, camCfg.by, camCfg.bz);
    camera.lookAt(camCfg.tx, camCfg.ty, camCfg.tz);

    // Museum-grade 3-point lighting
    const hemi = new THREE.HemisphereLight(0xaec2e8, 0x26180f, 0.56);
    scene.add(hemi);

    const key = new THREE.SpotLight(0xffe0aa, 40, 38, Math.PI / 3.9, 0.85, 1.15);
    key.position.set(-4.6, 10.6, 5.2);
    if (!isSmall) {
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.bias = -0.0003;
      key.shadow.normalBias = 0.015;
    }
    scene.add(key);

    // Crisp cool rim separates every glossy ebony piece from dark walnut
    const rim = new THREE.DirectionalLight(0x90b8ff, 2.25);
    rim.position.set(7.2, 5.0, -7.2);
    scene.add(rim);

    // Gentle warm front bounce brings out boxwood lathe rings
    const warmFill = new THREE.DirectionalLight(0xffcb78, 0.72);
    warmFill.position.set(4.2, 2.6, 7.6);
    scene.add(warmFill);

    // Soft golden gallery accent glow from upper left behind White camp
    const backAmber = new THREE.PointLight(0xffbe48, 3.2, 16, 1.8);
    backAmber.position.set(-4.2, 3.4, -4.6);
    scene.add(backAmber);

    // Radially vignetted dark obsidian surface fading seamlessly into gallery void (zero horizon slab!)
    const tableTex = makeTableTextures();
    const tableMat = new THREE.MeshStandardMaterial({
      map: tableTex.map,
      alphaMap: tableTex.alphaMap,
      transparent: true,
      roughness: 0.72,
      metalness: 0.16,
      depthWrite: false,
    });
    const table = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 17.5), tableMat);
    table.rotation.x = -Math.PI / 2;
    table.position.set(-1.52, -0.56, -0.15);
    table.receiveShadow = true;
    scene.add(table);

    // Chessboard heirloom cabinet
    const boardGroup = new THREE.Group();
    boardGroup.position.set(-1.52, 0, -0.15);
    boardGroup.rotation.y = 0.14;
    scene.add(boardGroup);

    const sqSize = 0.80;
    const playW = sqSize * 8;
    const boardTex = makeBoardTextures();
    // Exact outer texture scale matches 1536 / (1536 - 236) = 1536 / 1300
    const framedW = playW * (1536 / 1300);

    const playSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(framedW, framedW),
      new THREE.MeshPhysicalMaterial({
        map: boardTex.map,
        bumpMap: boardTex.bumpMap,
        bumpScale: 0.009,
        roughnessMap: boardTex.roughnessMap,
        roughness: 0.48,
        metalness: 0.04,
        clearcoat: 0.66,
        clearcoatRoughness: 0.16,
        reflectivity: 0.75,
      })
    );
    playSurface.rotation.x = -Math.PI / 2;
    playSurface.position.y = 0.002;
    playSurface.receiveShadow = true;
    boardGroup.add(playSurface);

    // Stepped mitered walnut cabinet plinth with brass fillet inlay
    const cabinetMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d110a,
      roughness: 0.38,
      metalness: 0.08,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a44a,
      roughness: 0.26,
      metalness: 0.88,
    });

    const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(framedW + 0.14, 0.22, framedW + 0.14), cabinetMat);
    upperDeck.position.y = -0.11;
    upperDeck.receiveShadow = true;
    upperDeck.castShadow = true;
    boardGroup.add(upperDeck);

    const brassBand = new THREE.Mesh(new THREE.BoxGeometry(framedW + 0.20, 0.032, framedW + 0.20), brassMat);
    brassBand.position.y = -0.236;
    boardGroup.add(brassBand);

    const lowerBase = new THREE.Mesh(new THREE.BoxGeometry(framedW + 0.36, 0.31, framedW + 0.36), cabinetMat);
    lowerBase.position.y = -0.405;
    lowerBase.receiveShadow = true;
    lowerBase.castShadow = true;
    boardGroup.add(lowerBase);

    // Soft grounded shadow under cabinet on gallery table
    const boardShadowTex = makeContactShadowTex(0.84);
    const boardShadowMat = new THREE.MeshBasicMaterial({
      map: boardShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.86,
    });
    const boardShadow = new THREE.Mesh(new THREE.PlaneGeometry(framedW * 1.42, framedW * 1.42), boardShadowMat);
    boardShadow.rotation.x = -Math.PI / 2;
    boardShadow.position.y = -0.556;
    boardGroup.add(boardShadow);

    // Subtle animated gold perimeter aura right around g5 & c5
    const hiGeo = new THREE.PlaneGeometry(sqSize * 0.96, sqSize * 0.96);
    const hiMat = new THREE.MeshBasicMaterial({
      color: 0xffba19,
      transparent: true,
      opacity: 0.09,
      depthWrite: false,
    });
    HIGHLIGHT_SQUARES.forEach((alg) => {
      const f = 'abcdefgh'.indexOf(alg[0]);
      const r = Number(alg[1]) - 1;
      const { x, z } = sqToXZ(f, r, sqSize);
      const hp = new THREE.Mesh(hiGeo, hiMat);
      hp.rotation.x = -Math.PI / 2;
      hp.position.set(x, 0.008, z);
      boardGroup.add(hp);
    });

    // Heirloom boxwood & ebonized rosewood PBR clearcoat piece materials
    const whiteTex = makePieceWoodTextures('white');
    const blackTex = makePieceWoodTextures('black');

    const whiteMat = new THREE.MeshPhysicalMaterial({
      map: whiteTex.map,
      bumpMap: whiteTex.bumpMap,
      bumpScale: 0.008,
      roughnessMap: whiteTex.roughnessMap,
      roughness: 0.36,
      metalness: 0.02,
      clearcoat: 0.56,
      clearcoatRoughness: 0.22,
    });
    const blackMat = new THREE.MeshPhysicalMaterial({
      map: blackTex.map,
      bumpMap: blackTex.bumpMap,
      bumpScale: 0.008,
      roughnessMap: blackTex.roughnessMap,
      roughness: 0.28,
      metalness: 0.06,
      clearcoat: 0.78,
      clearcoatRoughness: 0.16,
    });
    const feltMat = new THREE.MeshStandardMaterial({ color: 0x11452d, roughness: 0.96, metalness: 0 });
    const slitMat = new THREE.MeshStandardMaterial({ color: 0x0b0807, roughness: 0.9, metalness: 0 });
    const pieceAoTex = makeContactShadowTex(0.66);
    const pieceAoMat = new THREE.MeshBasicMaterial({
      map: pieceAoTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });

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
        slitMat,
        brassMat,
        pieceAoMat
      );
      const { x, z } = sqToXZ(fileIdx, rankIdx, sqSize);
      mesh.position.set(x, 0, z);
      mesh.scale.setScalar(1.07);
      boardGroup.add(mesh);
    });

    // Subtle floating amber dust bokeh motes
    const bokehTex = makeBokehTexture();
    const moteCount = isSmall ? 26 : 58;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 14;
      motePos[i * 3 + 1] = 0.5 + Math.random() * 6.5;
      motePos[i * 3 + 2] = (Math.random() - 0.5) * 11;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      map: bokehTex,
      color: 0xffd27a,
      size: 0.20,
      transparent: true,
      opacity: 0.34,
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
      const small = window.innerWidth < 810;
      boardGroup.position.set(small ? 0 : -1.52, 0, small ? 0 : -0.15);
      boardGroup.rotation.y = small ? 0 : 0.14;
      table.position.set(small ? 0 : -1.52, -0.56, small ? 0 : -0.15);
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
      camera.position.x = camCfg.bx + Math.sin(t * 0.2) * 0.2 + px * 0.55;
      camera.position.y = camCfg.by + Math.sin(t * 0.16) * 0.09 - py * 0.22;
      camera.position.z = camCfg.bz;
      camera.lookAt(camCfg.tx, camCfg.ty, camCfg.tz);
      hiMat.opacity = 0.075 + Math.sin(t * 1.8) * 0.035;
      motes.rotation.y = t * 0.02;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      if (!isSmall) window.removeEventListener('pointermove', onPointerMove);
      boardTex.map.dispose();
      boardTex.bumpMap.dispose();
      boardTex.roughnessMap.dispose();
      whiteTex.map.dispose();
      whiteTex.bumpMap.dispose();
      whiteTex.roughnessMap.dispose();
      blackTex.map.dispose();
      blackTex.bumpMap.dispose();
      blackTex.roughnessMap.dispose();
      tableTex.map.dispose();
      tableTex.alphaMap.dispose();
      tableMat.dispose();
      boardShadowTex.dispose();
      boardShadowMat.dispose();
      pieceAoTex.dispose();
      pieceAoMat.dispose();
      bokehTex.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      Object.values(geos.knight).forEach((gg) => gg.dispose());
      Object.entries(geos).forEach(([k, gg]) => {
        if (k !== 'knight') gg.dispose();
      });
      whiteMat.dispose();
      blackMat.dispose();
      feltMat.dispose();
      slitMat.dispose();
      cabinetMat.dispose();
      brassMat.dispose();
      hiGeo.dispose();
      hiMat.dispose();
      envRT.dispose();
      renderer.dispose();
    };
  }, [active]);

  return (
    <canvas
      ref={ref}
      className={`chess-backdrop-canvas ${dimmed ? 'is-dimmed' : ''}`}
      style={{ display: dimmed ? 'none' : 'block' }}
      aria-hidden="true"
    />
  );
}
