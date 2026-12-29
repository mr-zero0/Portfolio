import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { PROFILE } from '../data/portfolio';

/* =====================================================================
   FULL 360° NORMAL-LIT 3D POINT-CLOUD HEAD & BUST
   Loads pre-baked assets/aman_head_cloud.bin (33,746 pts, 405 KB) generated
   from Mohd Aman's own studio portrait (assets/avatar.png) with:
   - OpenCV landmark-anchored facial relief (sockets, eyeballs, nose ridge,
     lips, smile, cheekbones, jaw, curly hair volume)
   - Complete closed 360° cranium, ears, neck & Nehru collar shoulders
   - Real surface normals (nx, ny, nz) lit by 3D key light + warm amber rim
   - Unconstrained 360° drag-to-spin inertia + cursor gaze + wake swirl + burst
   ===================================================================== */

const CLOUD_URL = './assets/aman_head_cloud.bin';

const ORBIT_CHIPS = [
  { label: 'GENAI',     angle: -66 },
  { label: 'RAG',       angle: -10 },
  { label: 'PYTHON',    angle:  42 },
  { label: 'AIFORCE',   angle: 138 },
  { label: 'IIIT UNA',  angle: 196 },
];

const VERT = /* glsl */ `
  attribute vec3  aNormal;
  attribute float aTone;
  attribute float aEdge;
  attribute float aPart;
  attribute float aHeat;
  attribute float aSeed;

  uniform float uPixelRatio;
  uniform float uResY;
  uniform float uTime;
  uniform mat3  uNormalMat;

  varying vec3  vNorm;
  varying float vTone;
  varying float vEdge;
  varying float vPart;
  varying float vHeat;
  varying float vSeed;
  varying float vViewZ;

  void main() {
    vec3 p = position;
    // Ultra-gentle breathing on upper bust
    float breath = sin(uTime * 1.1 + aSeed * 6.2831) * 0.004;
    p.z += breath;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    vNorm = normalize(uNormalMat * aNormal);
    vTone = aTone;
    vEdge = aEdge;
    vPart = aPart;
    vHeat = aHeat;
    vSeed = aSeed;
    vViewZ = mv.z;

    // Fine lidar stipple dot sizing scaled cleanly with resolution & perspective
    float distScale = 2.6 / max(-mv.z, 0.8);
    float baseSize = mix(1.55, 2.35, aEdge) * (aPart > 2.5 ? 0.85 : 1.0);
    float px = baseSize * (uResY / 540.0) * distScale;
    gl_PointSize = clamp(px * (1.0 + aHeat * 1.15), 1.0 * uPixelRatio, 3.6 * uPixelRatio);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;

  uniform vec3 uKeyDir;
  uniform vec3 uShadowCol;
  uniform vec3 uMidCol;
  uniform vec3 uIvoryCol;
  uniform vec3 uAccentCol;
  uniform vec3 uHotCol;

  varying vec3  vNorm;
  varying float vTone;
  varying float vEdge;
  varying float vPart;
  varying float vHeat;
  varying float vSeed;
  varying float vViewZ;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d2 = dot(c, c);
    if (d2 > 0.25) discard;
    float dotMask = 1.0 - smoothstep(0.11, 0.25, d2);

    vec3 n = normalize(vNorm);
    // Real 3D directional key light + crisp silhouette Fresnel rim light
    float ndl = clamp(dot(n, uKeyDir) * 0.58 + 0.42, 0.0, 1.0);
    float facing = n.z; // +1 faces camera, -1 faces away
    float rim = pow(clamp(1.0 - abs(facing), 0.0, 1.0), 2.1);

    // Combine real photographic luminance with 3D surface shading
    float shade = clamp(vTone * 0.68 + ndl * 0.36 + vEdge * 0.14, 0.0, 1.0);

    // Skin (part 0): crisp photorealistic bone-white ivory highlights -> warm bronze shadow
    // Hair/beard (part 1 & 3): rich dark bronze curls catching warm amber rim glint
    // Jacket (part 2): subdued architectural charcoal-ivory edge outline
    vec3 col;
    if (vPart < 0.5) {
      col = mix(uShadowCol, uMidCol, smoothstep(0.12, 0.52, shade));
      col = mix(col, uIvoryCol, smoothstep(0.46, 0.88, shade));
    } else if (vPart < 1.5 || vPart > 2.5) {
      col = mix(uShadowCol * 0.62, uMidCol * 0.88, smoothstep(0.18, 0.72, shade));
      col = mix(col, uAccentCol, clamp(rim * 0.65 + (vSeed > 0.90 ? 0.32 : 0.0), 0.0, 0.78));
    } else {
      col = mix(uShadowCol * 0.55, uMidCol * 0.72, shade);
    }

    // Subtle amber rim catches the outer sculpted contour during 360° spin
    col = mix(col, uAccentCol, rim * 0.34);
    // Interactive cursor wake heats displaced dots molten amber-orange
    col = mix(col, uHotCol, clamp(vHeat * 0.95, 0.0, 1.0));

    // Cull back-facing points gently so front view stays ultra-crisp (zero mud behind face!),
    // while spinning 90°/180°/360° illuminates the rotated rear cranium in full 3D!
    float faceVis = smoothstep(-0.42, 0.18, facing);
    float partAlpha = vPart > 1.5 && vPart < 2.5 ? 0.58 : (vPart > 2.5 ? 0.72 : 0.92);
    float alpha = dotMask * partAlpha * (0.14 + 0.86 * faceVis) * (0.48 + vTone * 0.32 + vEdge * 0.25 + rim * 0.28 + vHeat * 0.25);

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  }
`;

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function parseCloudBinary(buf, maxPoints) {
  const dv = new DataView(buf);
  const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
  if (magic !== 'AMNH') return null;

  const total = dv.getUint32(8, true);
  const count = Math.min(total, maxPoints);

  const home = new Float32Array(count * 3);
  const pos = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const norms = new Float32Array(count * 3);
  const tone = new Float32Array(count);
  const edge = new Float32Array(count);
  const part = new Float32Array(count);
  const heat = new Float32Array(count);
  const seed = new Float32Array(count);

  let off = 16;
  let rngS = 99173;
  const rand = () => {
    rngS = (rngS * 1664525 + 1013904223) >>> 0;
    return rngS / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const x = dv.getInt16(off, true) / 10000;
    const y = dv.getInt16(off + 2, true) / 10000;
    const z = dv.getInt16(off + 4, true) / 10000;
    const nx = dv.getInt8(off + 6) / 127;
    const ny = dv.getInt8(off + 7) / 127;
    const nz = dv.getInt8(off + 8) / 127;
    const t = dv.getUint8(off + 9) / 255;
    const e = dv.getUint8(off + 10) / 255;
    const p = dv.getUint8(off + 11);
    off += 12;

    const i3 = i * 3;
    home[i3] = pos[i3] = x;
    home[i3 + 1] = pos[i3 + 1] = y;
    home[i3 + 2] = pos[i3 + 2] = z;

    const nl = Math.hypot(nx, ny, nz) || 1;
    norms[i3] = nx / nl;
    norms[i3 + 1] = ny / nl;
    norms[i3 + 2] = nz / nl;

    tone[i] = t;
    edge[i] = e;
    part[i] = p;
    seed[i] = rand();
  }

  return { home, pos, vel, norms, tone, edge, part, heat, seed, count };
}

export default function HeroFacePortal({ revealed = true, onPulse }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const orbitRefs = useRef([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.innerWidth < 810 || window.matchMedia?.('(pointer: coarse)').matches;
    const maxPts = isSmall ? 17500 : 34000;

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
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
    camera.position.set(0, 0.02, 3.65);

    const headGroup = new THREE.Group();
    scene.add(headGroup);

    const normalMat = new THREE.Matrix3();
    let cloud = null;
    let geo = null;
    let mat = null;
    let disposed = false;

    const resize = () => {
      if (!wrap) return;
      const w = Math.max(120, wrap.clientWidth);
      const h = Math.max(120, wrap.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (mat) mat.uniforms.uResY.value = h * dpr;
    };

    fetch(CLOUD_URL)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((buf) => {
        if (disposed || !buf) return;
        cloud = parseCloudBinary(buf, maxPts);
        if (!cloud) return;

        geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(cloud.pos, 3));
        geo.setAttribute('aNormal', new THREE.BufferAttribute(cloud.norms, 3));
        geo.setAttribute('aTone', new THREE.BufferAttribute(cloud.tone, 1));
        geo.setAttribute('aEdge', new THREE.BufferAttribute(cloud.edge, 1));
        geo.setAttribute('aPart', new THREE.BufferAttribute(cloud.part, 1));
        geo.setAttribute('aHeat', new THREE.BufferAttribute(cloud.heat, 1));
        geo.setAttribute('aSeed', new THREE.BufferAttribute(cloud.seed, 1));

        mat = new THREE.ShaderMaterial({
          uniforms: {
            uPixelRatio: { value: dpr },
            uResY: { value: (wrap.clientHeight || 380) * dpr },
            uTime: { value: 0 },
            uNormalMat: { value: normalMat },
            uKeyDir: { value: new THREE.Vector3(0.4, 0.45, 0.79).normalize() },
            uShadowCol: { value: new THREE.Color('#9e582c') },
            uMidCol: { value: new THREE.Color('#cbb79b') },
            uIvoryCol: { value: new THREE.Color('#f7f6f1') },
            uAccentCol: { value: new THREE.Color('#ffba19') },
            uHotCol: { value: new THREE.Color('#ff7220') },
          },
          vertexShader: VERT,
          fragmentShader: FRAG,
          transparent: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
        });

        headGroup.add(new THREE.Points(geo, mat));
        setLoaded(true);
        resize();
      })
      .catch(() => {});

    // Full 360° orbit + gaze look + inertia physics
    const st = {
      rotX: 0.04,
      rotY: -0.22,
      velX: 0,
      velY: 0,
      lookX: 0,
      lookY: 0,
      freeSpinTimer: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      ptrLocalX: 99,
      ptrLocalY: 99,
      ptrActive: false,
      burstTime: -1,
      burstX: 0,
      burstY: 0,
      moved: 0,
    };

    const updatePtr = (clientX, clientY) => {
      const r = wrap.getBoundingClientRect();
      const nx = ((clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      const ny = -(((clientY - r.top) / Math.max(1, r.height)) * 2 - 1);
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      st.lookX = clamp((clientX - cx) / Math.max(280, window.innerWidth * 0.45), -1, 1);
      st.lookY = clamp((clientY - cy) / Math.max(240, window.innerHeight * 0.45), -1, 1);
      const inside = nx >= -1.15 && nx <= 1.15 && ny >= -1.15 && ny <= 1.15;
      st.ptrActive = inside;
      if (inside) {
        // Transform local wake point roughly back into rotated head space
        const c = Math.cos(-st.rotY);
        const s = Math.sin(-st.rotY);
        st.ptrLocalX = nx * c * 1.05;
        st.ptrLocalY = ny * 1.05;
        st.ptrLocalZ = nx * s * 1.05;
      }
    };

    const onMove = (e) => {
      if (st.dragging) {
        const dx = e.clientX - st.lastX;
        const dy = e.clientY - st.lastY;
        st.lastX = e.clientX;
        st.lastY = e.clientY;
        st.moved += Math.abs(dx) + Math.abs(dy);
        st.velY = dx * 0.011;
        st.velX = dy * 0.007;
        st.rotY += st.velY; // Full unconstrained 360° spin!
        st.rotX = clamp(st.rotX + st.velX, -0.58, 0.58);
        st.freeSpinTimer = 2.6;
        return;
      }
      updatePtr(e.clientX, e.clientY);
    };

    const onDown = (e) => {
      st.dragging = true;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      st.moved = 0;
    };

    const onUp = (e) => {
      if (st.dragging && st.moved < 8) {
        const r = wrap.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
        const ny = -(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1);
        st.burstX = nx * 0.9;
        st.burstY = ny * 0.9;
        st.burstTime = 0.001;
        st.velY += 0.055;
        st.freeSpinTimer = 1.6;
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

      if (!st.dragging && !reduced) {
        st.rotY += st.velY;
        st.rotX = clamp(st.rotX + st.velX, -0.58, 0.58);
        st.velY *= Math.pow(0.945, 60 * dt);
        st.velX *= Math.pow(0.93, 60 * dt);

        if (st.freeSpinTimer > 0) {
          st.freeSpinTimer = Math.max(0, st.freeSpinTimer - dt);
        } else {
          // Gentle living 3D sway + cursor gaze tracking once flick spin settles
          const idleSway = Math.sin(elapsed * 0.52) * 0.24;
          const tgtY = clamp(st.lookX, -1, 1) * 0.52 + idleSway;
          const tgtX = clamp(st.lookY, -1, 1) * 0.24;
          const k = 1 - Math.exp(-3.1 * dt);
          st.rotY += Math.atan2(Math.sin(tgtY - st.rotY), Math.cos(tgtY - st.rotY)) * k;
          st.rotX += (tgtX - st.rotX) * k;
        }
      }

      headGroup.rotation.y = st.rotY;
      headGroup.rotation.x = st.rotX;
      headGroup.position.y = reduced ? 0 : Math.sin(elapsed * 1.05) * 0.025;
      headGroup.updateMatrixWorld();
      normalMat.getNormalMatrix(headGroup.matrixWorld);

      const doBurst = st.burstTime > 0 && st.burstTime < 0.02;
      if (st.burstTime > 0) st.burstTime += dt;
      if (st.burstTime > 0.35) st.burstTime = -1;

      if (cloud && geo && mat && !reduced) {
        mat.uniforms.uTime.value = elapsed;
        const { home, pos, vel, heat, count } = cloud;
        const spring = 5.6;
        const damp = Math.exp(-3.8 * dt);
        const ptrR = 0.34;
        const ptrR2 = ptrR * ptrR;
        const px = st.ptrLocalX;
        const py = st.ptrLocalY;
        const active = st.ptrActive && !st.dragging;
        const bx = st.burstX;
        const by = st.burstY;

        if (active || doBurst || st._dirty) {
          let stillMoving = false;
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

            vx += (hx - x) * spring * dt;
            vy += (hy - y) * spring * dt;
            vz += (hz - z) * spring * dt;

            if (active) {
              const dx = x - px;
              const dy = y - py;
              const d2 = dx * dx + dy * dy;
              if (d2 < ptrR2 && d2 > 0.00001) {
                const d = Math.sqrt(d2);
                const f = 1 - d / ptrR;
                const push = f * f * 2.5 * dt;
                const inv = 1 / d;
                vx += dx * inv * push - dy * inv * push * 0.52;
                vy += dy * inv * push + dx * inv * push * 0.52;
                vz += push * 0.35;
                heat[i] = Math.min(1, heat[i] + f * 0.24);
              }
            }

            if (doBurst) {
              const dx = x - bx;
              const dy = y - by;
              const d = Math.sqrt(dx * dx + dy * dy) + 0.08;
              const bForce = 2.2 / (d + 0.4);
              vx += (dx / d) * bForce * (0.7 + (i % 7) * 0.08);
              vy += (dy / d) * bForce * (0.7 + (i % 5) * 0.1);
              vz += (0.5 - (i % 11) / 10) * bForce;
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
            heat[i] *= Math.exp(-3.4 * dt);

            if (
              Math.abs(vx) + Math.abs(vy) + Math.abs(vz) > 0.0018 ||
              Math.abs(hx - x) + Math.abs(hy - y) + Math.abs(hz - z) > 0.0018 ||
              heat[i] > 0.015
            ) {
              stillMoving = true;
            }
          }
          geo.attributes.position.needsUpdate = true;
          geo.attributes.aHeat.needsUpdate = true;
          st._dirty = stillMoving;
        }
      }

      // Orbit mono telemetry tags cleanly OUTSIDE the 3D bust
      const box = wrap.clientWidth || 340;
      const radiusX = box * 0.54;
      const radiusY = box * 0.49;
      const tOrbit = reduced ? 0 : elapsed * 0.12;
      orbitRefs.current.forEach((el, idx) => {
        if (!el) return;
        const baseRad = (ORBIT_CHIPS[idx].angle * Math.PI) / 180;
        const a = baseRad + tOrbit;
        const ox = Math.cos(a) * radiusX;
        const oy = Math.sin(a) * radiusY;
        const depth = Math.sin(a);
        const sc = 0.88 + (depth + 1) * 0.06;
        const op = 0.55 + (depth + 1) * 0.2;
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
      className={`face-portal face-portal--cloud ${revealed && loaded ? 'is-revealed' : ''}`}
      role="img"
      aria-label={`${PROFILE.name} interactive 360° 3D particle head — drag to spin freely, hover to ripple, click to burst`}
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
        <span>DRAG 360° · HOVER</span>
      </div>
    </div>
  );
}
