import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { AVATAR, AVATAR_FALLBACK, PROFILE } from '../data/portfolio';

/* =====================================================================
   INTERACTIVE 3D PARTICLE POINT-CLOUD FACE BUST
   Inspired by geoffreyheckmann.com's HeroHead physics:
   - Real-time Sobel edge + luminance weighted stippling from Mohd Aman's avatar.png
   - Flood-fill white studio background removal (keeps face highlights & collar)
   - Volumetric anatomical 3D depth relief (dome, nose ridge, eye sockets, curls, shoulders)
   - Cursor wake push + tangential swirl + damped spring return + heat glow shader
   - Grab-to-spin 3D inertia + click ripple burst + skateboard ollie pulse
   - Zero box/card chrome: floats pure in the dark #1b1a18 stage
   ===================================================================== */

const ORBIT_CHIPS = [
  { label: 'GENAI',     angle: -64 },
  { label: 'RAG',       angle: -10 },
  { label: 'PYTHON',    angle:  42 },
  { label: 'AIFORCE',   angle: 138 },
  { label: 'IIIT UNA',  angle: 196 },
];

const VERT = /* glsl */ `
  attribute float aSize;
  attribute float aHeat;
  attribute float aEdge;
  attribute float aSeed;

  uniform float uPixelRatio;
  uniform float uResY;
  uniform float uTime;

  varying float vHeat;
  varying float vEdge;
  varying float vDepth;
  varying float vSeed;

  void main() {
    vec3 p = position;
    // Ultra-subtle organic living breath
    float breath = sin(uTime * 1.15 + aSeed * 6.2831) * 0.008;
    p.z += breath;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    vHeat = aHeat;
    vEdge = aEdge;
    vSeed = aSeed;
    vDepth = clamp((mv.z + 3.78) / 0.85, 0.0, 1.0);

    // Resolution-proportional dot size (razor-sharp fine stipple, denser on both desktop & mobile)
    float distScale = 2.65 / max(-mv.z, 0.9);
    float basePx = aSize * (uResY / 430.0) * distScale;
    gl_PointSize = clamp(basePx * (1.0 + aHeat * 0.95), 1.0 * uPixelRatio, 3.8 * uPixelRatio);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;

  uniform vec3 uShadowCol;
  uniform vec3 uBodyCol;
  uniform vec3 uAccentCol;
  uniform vec3 uHotCol;

  varying float vHeat;
  varying float vEdge;
  varying float vDepth;
  varying float vSeed;

  void main() {
    // Crisp circular anti-aliased stipple dot
    vec2 c = gl_PointCoord - 0.5;
    float d2 = dot(c, c);
    if (d2 > 0.25) discard;
    float soft = 1.0 - smoothstep(0.10, 0.25, d2);

    // Editorial ivory + bronze + restrained amber highlights (keeps facial features crisp)
    vec3 base = mix(uShadowCol, uBodyCol, clamp(vDepth * 0.9 + 0.16, 0.0, 1.0));
    base = mix(base, uAccentCol, clamp(vEdge * 0.34 + (vSeed > 0.92 ? 0.42 : 0.0), 0.0, 0.72));
    vec3 col = mix(base, uHotCol, clamp(vHeat * 0.95, 0.0, 1.0));

    float alpha = soft * (0.58 + vEdge * 0.32 + vDepth * 0.14 + vHeat * 0.2);
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function buildPointCloudData(img, targetCount) {
  const W = 220;
  const H = 220;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });

  // White studio backdrop so crop fits cleanly
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Fit portrait centered, slightly zoomed onto head & upper shoulders
  const iw = img.naturalWidth || img.width || W;
  const ih = img.naturalHeight || img.height || H;
  const scale = Math.max(W / iw, H / ih) * 1.02;
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, (W - dw) * 0.5, (H - dh) * 0.06, dw, dh);

  const data = ctx.getImageData(0, 0, W, H).data;
  const N = W * H;

  // Luminance map
  const lum = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    lum[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }

  // Flood-fill studio white background from all border edges (protects inner skin highlights)
  const isBg = new Uint8Array(N);
  const queue = new Int32Array(N);
  let qHead = 0;
  let qTail = 0;
  const bgThreshold = 0.895;

  const trySeed = (x, y) => {
    const idx = y * W + x;
    if (!isBg[idx] && lum[idx] >= bgThreshold) {
      isBg[idx] = 1;
      queue[qTail++] = idx;
    }
  };
  for (let x = 0; x < W; x++) {
    trySeed(x, 0);
    trySeed(x, H - 1);
  }
  for (let y = 0; y < H; y++) {
    trySeed(0, y);
    trySeed(W - 1, y);
  }
  while (qHead < qTail) {
    const idx = queue[qHead++];
    const x = idx % W;
    const y = (idx - x) / W;
    if (x > 0) {
      const n = idx - 1;
      if (!isBg[n] && lum[n] >= bgThreshold - 0.025) { isBg[n] = 1; queue[qTail++] = n; }
    }
    if (x < W - 1) {
      const n = idx + 1;
      if (!isBg[n] && lum[n] >= bgThreshold - 0.025) { isBg[n] = 1; queue[qTail++] = n; }
    }
    if (y > 0) {
      const n = idx - W;
      if (!isBg[n] && lum[n] >= bgThreshold - 0.025) { isBg[n] = 1; queue[qTail++] = n; }
    }
    if (y < H - 1) {
      const n = idx + W;
      if (!isBg[n] && lum[n] >= bgThreshold - 0.025) { isBg[n] = 1; queue[qTail++] = n; }
    }
  }

  // Sobel edge magnitude + build weighted sampling CDF
  const grad = new Float32Array(N);
  const weight = new Float32Array(N);
  let totalW = 0;
  let minX = W, maxX = 0, minY = H, maxY = 0;

  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const idx = y * W + x;
      if (isBg[idx]) continue;

      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      const gx =
        -lum[idx - W - 1] - 2 * lum[idx - 1] - lum[idx + W - 1] +
         lum[idx - W + 1] + 2 * lum[idx + 1] + lum[idx + W + 1];
      const gy =
        -lum[idx - W - 1] - 2 * lum[idx - W] - lum[idx - W + 1] +
         lum[idx + W - 1] + 2 * lum[idx + W] + lum[idx + W + 1];
      const g = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.45);
      grad[idx] = g;

      // Soft bottom fade so shoulders dissolve seamlessly into space
      const vNorm = y / H;
      const bottomFade = vNorm > 0.8 ? clamp((0.99 - vNorm) / 0.19, 0, 1) : 1.0;

      // Favor strong edges (eyes, brows, beard, nose, hairline, collar) + sculpted dark hair/coat
      const tone = lum[idx];
      const edgeBoost = g * 3.1;
      const midtone = 0.24 + (1 - Math.abs(tone - 0.55)) * 0.42;
      const darkDetail = tone < 0.28 ? 0.52 : 0.0;
      const w = (midtone + edgeBoost + darkDetail) * bottomFade;
      weight[idx] = w;
      totalW += w;
    }
  }

  // Fallback if segmentation failed
  if (totalW < 10) {
    return null;
  }

  const fgCx = (minX + maxX) * 0.5;
  const fgCy = (minY + maxY) * 0.46;
  const fgScale = Math.max(maxX - minX, maxY - minY) * 0.56 || W * 0.45;

  // Build CDF for fast weighted sampling
  const cdf = new Float32Array(N);
  let acc = 0;
  for (let i = 0; i < N; i++) {
    acc += weight[i];
    cdf[i] = acc / totalW;
  }

  const home = new Float32Array(targetCount * 3);
  const pos = new Float32Array(targetCount * 3);
  const vel = new Float32Array(targetCount * 3);
  const heat = new Float32Array(targetCount);
  const edgeArr = new Float32Array(targetCount);
  const sizeArr = new Float32Array(targetCount);
  const seedArr = new Float32Array(targetCount);

  // Deterministic PRNG for clean repeatable stipple grain
  let s = 13379;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  for (let k = 0; k < targetCount; k++) {
    const r = rand();
    // Binary search CDF
    let lo = 0;
    let hi = N - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const px = lo % W;
    const py = (lo - px) / W;

    // Sub-pixel jitter to remove grid aliasing
    const nx = ((px + (rand() - 0.5) * 1.15) - fgCx) / fgScale;
    const ny = -((py + (rand() - 0.5) * 1.15) - fgCy) / fgScale;

    // Volumetric 3D head relief (cranium + nose ridge + eye sockets + receding shoulders)
    const fx = nx / 0.58;
    const fy = (ny - 0.16) / 0.72;
    const r2 = fx * fx + fy * fy;
    const dome = r2 < 1.0 ? Math.sqrt(1.0 - r2) * 0.62 : 0.0;

    // Nose bridge/tip relief
    const noseX = nx / 0.11;
    const noseY = (ny - 0.1) / 0.22;
    const nose = Math.exp(-(noseX * noseX + noseY * noseY)) * 0.18;

    // Soft cheek/jaw forward curve & recessed eyes
    const eyeY = (ny - 0.23) / 0.09;
    const eyeL = Math.exp(-(((nx + 0.17) / 0.11) ** 2 + eyeY * eyeY)) * -0.07;
    const eyeR = Math.exp(-(((nx - 0.17) / 0.11) ** 2 + eyeY * eyeY)) * -0.07;

    // Shoulders arch back smoothly
    const isShoulder = ny < -0.26 ? clamp((-0.26 - ny) / 0.6, 0, 1) : 0;
    const shoulderCurve = -Math.abs(nx) * 0.28 * isShoulder - isShoulder * 0.14;

    // Subtle organic depth shell from luminance + edge curl scatter
    const g = grad[lo];
    const t = lum[lo];
    const shell = (0.5 - t) * 0.14 + (rand() - 0.5) * (0.04 + (1 - g) * 0.04);

    // Add gentle outer ghosted halo layer on 10% of points for 3D sculptural depth
    const backShell = rand() < 0.08 ? -0.18 - rand() * 0.22 : 0.0;

    const x = nx * 1.18;
    const y = ny * 1.18;
    const z = (dome + nose + eyeL + eyeR + shoulderCurve + shell + backShell) * 0.88 - 0.12;

    const i3 = k * 3;
    home[i3] = pos[i3] = x;
    home[i3 + 1] = pos[i3 + 1] = y;
    home[i3 + 2] = pos[i3 + 2] = z;

    edgeArr[k] = clamp(g * 1.25 + (t < 0.22 ? 0.18 : 0), 0, 1);
    sizeArr[k] = (0.72 + rand() * 0.62) * (0.88 + g * 0.48);
    seedArr[k] = rand();
  }

  return { home, pos, vel, heat, edgeArr, sizeArr, seedArr, count: targetCount };
}

export default function HeroFacePortal({ revealed = true, onPulse }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const orbitRefs = useRef([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.innerWidth < 810 || window.matchMedia?.('(pointer: coarse)').matches;
    const targetCount = isSmall ? 7500 : 12500;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    camera.position.set(0, 0.04, 3.35);

    const headGroup = new THREE.Group();
    scene.add(headGroup);

    const resize = () => {
      if (!wrap) return;
      const w = Math.max(120, wrap.clientWidth);
      const h = Math.max(120, wrap.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (mat) {
        mat.uniforms.uResY.value = h * dpr;
      }
    };

    let cloud = null;
    let geo = null;
    let mat = null;
    let points = null;
    let disposed = false;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      cloud = buildPointCloudData(img, targetCount);
      if (!cloud) return;

      geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(cloud.pos, 3));
      geo.setAttribute('aSize', new THREE.BufferAttribute(cloud.sizeArr, 1));
      geo.setAttribute('aHeat', new THREE.BufferAttribute(cloud.heat, 1));
      geo.setAttribute('aEdge', new THREE.BufferAttribute(cloud.edgeArr, 1));
      geo.setAttribute('aSeed', new THREE.BufferAttribute(cloud.seedArr, 1));

      mat = new THREE.ShaderMaterial({
        uniforms: {
          uPixelRatio: { value: dpr },
          uResY: { value: (wrap.clientHeight || 320) * dpr },
          uTime: { value: 0 },
          // Editorial warm ivory + amber gold + bronze shadow native to #1b1a18
          uShadowCol: { value: new THREE.Color('#a45f32') },
          uBodyCol:   { value: new THREE.Color('#f0efe9') },
          uAccentCol: { value: new THREE.Color('#ffba19') },
          uHotCol:    { value: new THREE.Color('#ff7b24') },
        },
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });

      points = new THREE.Points(geo, mat);
      headGroup.add(points);
      resize();
    };
    img.onerror = () => {
      if (img.src !== AVATAR_FALLBACK) img.src = AVATAR_FALLBACK;
    };
    img.src = AVATAR;

    // Physics state (matching geoffreyheckmann HeroHead inertia & cursor look)
    const st = {
      rotX: 0,
      rotY: -0.18,
      velX: 0,
      velY: 0,
      lookX: 0,
      lookY: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      ptrLocalX: 99,
      ptrLocalY: 99,
      ptrActive: false,
      burstTime: -1,
      burstX: 0,
      burstY: 0,
      clickStart: 0,
      moved: 0,
    };

    const updateLocalPointer = (clientX, clientY) => {
      const r = wrap.getBoundingClientRect();
      const nx = ((clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      const ny = -(((clientY - r.top) / Math.max(1, r.height)) * 2 - 1);
      // Global head gaze look
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      st.lookX = clamp((clientX - cx) / Math.max(280, window.innerWidth * 0.45), -1, 1);
      st.lookY = clamp((clientY - cy) / Math.max(240, window.innerHeight * 0.45), -1, 1);
      // Local wake point when hovering near portrait
      const inside = nx >= -1.2 && nx <= 1.2 && ny >= -1.2 && ny <= 1.2;
      st.ptrActive = inside;
      if (inside) {
        st.ptrLocalX = nx * 1.05;
        st.ptrLocalY = ny * 1.05;
      }
    };

    const onMove = (e) => {
      if (st.dragging) {
        const dx = e.clientX - st.lastX;
        const dy = e.clientY - st.lastY;
        st.lastX = e.clientX;
        st.lastY = e.clientY;
        st.moved += Math.abs(dx) + Math.abs(dy);
        st.velY = dx * 0.0085;
        st.velX = dy * 0.0065;
        st.rotY += st.velY;
        st.rotX = clamp(st.rotX + st.velX, -0.5, 0.5);
        return;
      }
      updateLocalPointer(e.clientX, e.clientY);
    };

    const onDown = (e) => {
      st.dragging = true;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      st.moved = 0;
      st.clickStart = performance.now();
    };

    const onUp = (e) => {
      if (st.dragging && st.moved < 8) {
        const r = wrap.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
        const ny = -(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1);
        st.burstX = nx * 0.9;
        st.burstY = ny * 0.9;
        st.burstTime = 0.001;
        st.velY += 0.045;
        onPulse?.();
      }
      st.dragging = false;
    };

    const onLeave = () => {
      st.ptrActive = false;
    };

    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    window.addEventListener('resize', resize);

    resize();

    let raf = 0;
    let last = performance.now();
    const startT = last;

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.04, Math.max(0.001, (now - last) / 1000));
      last = now;
      const elapsed = (now - startT) / 1000;

      // Inertia + smooth gaze look return (matching HeroHead constants)
      if (!st.dragging && !reduced) {
        st.rotY += st.velY;
        st.rotX = clamp(st.rotX + st.velX, -0.5, 0.5);
        st.velY *= Math.pow(0.93, 60 * dt);
        st.velX *= Math.pow(0.93, 60 * dt);

        const idleSway = Math.sin(elapsed * 0.55) * 0.14;
        const tgtY = clamp(st.lookX, -1, 1) * 0.44 + idleSway;
        const tgtX = clamp(st.lookY, -1, 1) * 0.22;
        const spinBlend = 1 - Math.min(1, Math.abs(st.velY) / 0.018);
        const k = spinBlend * (1 - Math.exp(-3.4 * dt));
        st.rotY += Math.atan2(Math.sin(tgtY - st.rotY), Math.cos(tgtY - st.rotY)) * k;
        st.rotX += (tgtX - st.rotX) * k;
      }

      headGroup.rotation.y = st.rotY;
      headGroup.rotation.x = st.rotX;
      headGroup.position.y = reduced ? 0 : Math.sin(elapsed * 1.1) * 0.03;

      // Trigger click ripple impulse once across particle array
      const doBurst = st.burstTime > 0 && st.burstTime < 0.02;
      if (st.burstTime > 0) st.burstTime += dt;
      if (st.burstTime > 0.4) st.burstTime = -1;

      if (cloud && geo && mat && !reduced) {
        mat.uniforms.uTime.value = elapsed;
        const { home, pos, vel, heat, count } = cloud;
        const spring = 5.4;
        const damp = Math.exp(-3.6 * dt);
        const ptrR = 0.36;
        const ptrR2 = ptrR * ptrR;
        const px = st.ptrLocalX;
        const py = st.ptrLocalY;
        const active = st.ptrActive && !st.dragging;
        const bx = st.burstX;
        const by = st.burstY;
        let dirty = false;

        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          let x = pos[i3];
          let y = pos[i3 + 1];
          let z = pos[i3 + 2];
          let vx = vel[i3];
          let vy = vel[i3 + 1];
          let vz = vel[i3 + 2];

          const hx = home[i3];
          const hy = home[i3 + 1];
          const hz = home[i3 + 2];

          // Spring return force toward anatomical home position
          vx += (hx - x) * spring * dt;
          vy += (hy - y) * spring * dt;
          vz += (hz - z) * spring * dt;

          // Local cursor wake push + tangential swirl
          if (active) {
            const dx = x - px;
            const dy = y - py;
            const d2 = dx * dx + dy * dy;
            if (d2 < ptrR2 && d2 > 0.00001) {
              const d = Math.sqrt(d2);
              const f = (1 - d / ptrR);
              const push = f * f * 2.55 * dt;
              const inv = 1 / d;
              // Radial repel + swirl
              vx += (dx * inv * push) - (dy * inv * push * 0.58);
              vy += (dy * inv * push) + (dx * inv * push * 0.58);
              vz += push * 0.4;
              heat[i] = Math.min(1, heat[i] + f * 0.22);
            }
          }

          // Click burst shockwave
          if (doBurst) {
            const dx = x - bx;
            const dy = y - by;
            const d = Math.sqrt(dx * dx + dy * dy) + 0.08;
            const bForce = 2.4 / (d + 0.35);
            vx += (dx / d) * bForce * (0.7 + (i % 7) * 0.09);
            vy += (dy / d) * bForce * (0.7 + (i % 5) * 0.11);
            vz += (0.5 - ((i % 11) / 10)) * bForce * 1.2;
            heat[i] = 1.0;
          }

          vx *= damp;
          vy *= damp;
          vz *= damp;

          x += vx * dt;
          y += vy * dt;
          z += vz * dt;

          pos[i3] = x;
          pos[i3 + 1] = y;
          pos[i3 + 2] = z;
          vel[i3] = vx;
          vel[i3 + 1] = vy;
          vel[i3 + 2] = vz;

          // Heat decay from speed + offset
          heat[i] *= Math.exp(-3.4 * dt);
          if (
            Math.abs(vx) + Math.abs(vy) + Math.abs(vz) > 0.0015 ||
            Math.abs(hx - x) + Math.abs(hy - y) + Math.abs(hz - z) > 0.0015 ||
            heat[i] > 0.01
          ) {
            dirty = true;
          }
        }

        if (dirty) {
          geo.attributes.position.needsUpdate = true;
          geo.attributes.aHeat.needsUpdate = true;
        }
      }

      // Orbit mono telemetry tags cleanly OUTSIDE the point cloud perimeter
      const box = wrap.clientWidth || 300;
      const radiusX = box * 0.56;
      const radiusY = box * 0.5;
      const tOrbit = reduced ? 0 : elapsed * 0.14;
      orbitRefs.current.forEach((el, idx) => {
        if (!el) return;
        const baseRad = (ORBIT_CHIPS[idx].angle * Math.PI) / 180;
        const a = baseRad + tOrbit;
        const ox = Math.cos(a) * radiusX;
        const oy = Math.sin(a) * radiusY;
        const depth = Math.sin(a);
        const sc = 0.88 + (depth + 1) * 0.06;
        const op = 0.56 + (depth + 1) * 0.2;
        el.style.transform = `translate(-50%, -50%) translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
      });

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      wrap.removeEventListener('pointerdown', onDown);
      wrap.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('resize', resize);
      if (geo) geo.dispose();
      if (mat) mat.dispose();
      renderer.dispose();
    };
  }, [onPulse]);

  return (
    <div
      ref={wrapRef}
      className={`face-portal face-portal--cloud ${revealed ? 'is-revealed' : ''}`}
      role="img"
      aria-label={`${PROFILE.name} interactive 3D particle portrait — hover to scatter, drag to spin, click to burst`}
    >
      <canvas ref={canvasRef} className="face-cloud-canvas" />
      <div className="face-orbit" aria-hidden="true">
        {ORBIT_CHIPS.map((c, idx) => (
          <span
            key={c.label}
            ref={(el) => { orbitRefs.current[idx] = el; }}
            className="face-orbit__chip"
            style={{ left: '50%', top: '50%' }}
          >
            {c.label}
          </span>
        ))}
      </div>
      <div className="face-cloud-hint mono-dim" aria-hidden="true">
        <span className="face-dot" />
        <span>DRAG · HOVER</span>
      </div>
    </div>
  );
}
