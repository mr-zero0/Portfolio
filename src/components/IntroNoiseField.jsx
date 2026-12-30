import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/* =====================================================================
   REVERSE-ENGINEERED FROM geoffreyheckmann.com/en (ProcessCore / 91267)
   via REA static analysis (0_94r.eku5xd8.js & 047.hj7kkojlb.js):
   - scatter_storm(uv, t): spherical hash cloud advected by 2-clock swirlField
   - shape_gyroid(uv, t): organic minimal-surface gyroid shell
   - assemble(a, b, uv, k, t): bottom-up noise-staggered accretion w/ elastic settle
   - Cloud shader: exact two-lobe tight-core falloff (halo*0.38 + pip*0.62)
   - Curved gossamer orbital strands + wireframe knit mesh
   Tuned to portfolio dark obsidian + warm amber-gold/ember/cyan palette.
   ===================================================================== */

const NOISE_AND_SHAPE_GLSL = /* glsl */ `
const float PI  = 3.14159265359;
const float TAU = 6.28318530718;

float hash11(float p) {
  return fract(sin(p * 127.1) * 43758.5453);
}
float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float hash31(vec3 p) {
  return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(
      mix(hash31(i), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),
      mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x),
      f.y
    ),
    mix(
      mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),
      mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x),
      f.y
    ),
    f.z
  );
}

vec3 swirlField(vec3 p, float t) {
  vec3 n = vec3(
    noise3(p * 1.7 + vec3(0.0, t * 0.3, 0.0)),
    noise3(p * 1.7 + vec3(11.3, 5.1, t * 0.24)),
    noise3(p * 1.7 + vec3(-7.2, t * 0.27, 3.9))
  ) - 0.5;
  return cross(normalize(p + 1e-5), n) * 2.0;
}

float smootherstep01(float x) {
  float k = clamp(x, 0.0, 1.0);
  return k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
}

float stagger(float k, float d, float w) {
  float span = 1.0 - w;
  float local = (k - d * w) / max(span, 1e-3);
  return smootherstep01(local);
}

vec3 sphereUV(vec2 uv) {
  float theta = (1.0 - uv.y) * PI;
  float phi   = uv.x * TAU;
  return vec3(sin(theta) * cos(phi), cos(theta), sin(theta) * sin(phi));
}

float gyroidField(vec3 p) {
  return sin(p.x) * cos(p.y) + sin(p.y) * cos(p.z) + sin(p.z) * cos(p.x);
}

vec3 scatter_storm(vec2 uv, float t) {
  float s1 = hash21(uv * 63.1);
  float s2 = hash21(uv * 29.7 + 4.4);
  float s3 = hash21(uv * 83.9 + 1.1);
  vec3 seed = vec3(s1, s2, s3) - 0.5;
  vec3 p = normalize(seed + 1e-5) * (0.78 + s1 * 1.55);
  p += swirlField(p * 0.9 + vec3(0.0, t * 0.35, 0.0), t) * 0.58;
  p += swirlField(p * 1.9 - vec3(t * 0.22, 0.0, t * 0.14), t * 1.4) * 0.28;
  return p;
}

vec3 shape_gyroid(vec2 uv, float t) {
  vec3 p = sphereUV(uv);
  float g = gyroidField(p * 5.2 + vec3(0.0, t * 0.18, 0.0));
  return p * (1.0 + g * 0.17);
}

vec3 assemble(vec3 a, vec3 b, float k) {
  float up = clamp(b.y * 0.45 + 0.5, 0.0, 1.0);
  float q = clamp(up + (noise3(b * 3.1) - 0.5) * 0.55, 0.0, 1.0);
  float local = stagger(k, q, 0.80);
  float e = smootherstep01(local);
  float settle = sin(local * PI * 2.0) * pow(1.0 - local, 2.5) * 0.16;
  return mix(a, b, e + settle);
}
`;

function buildWireGridGeometry(segX, segY) {
  const base = new THREE.PlaneGeometry(2, 2, segX, segY);
  const cols = segX + 1;
  const idx = new Uint32Array(((segY + 1) * segX + segY * (segX + 1)) * 2);
  let ptr = 0;
  const at = (x, y) => y * cols + x;
  for (let y = 0; y <= segY; y++) {
    for (let x = 0; x < segX; x++) {
      idx[ptr++] = at(x, y);
      idx[ptr++] = at(x + 1, y);
    }
  }
  for (let y = 0; y < segY; y++) {
    for (let x = 0; x <= segX; x++) {
      idx[ptr++] = at(x, y);
      idx[ptr++] = at(x, y + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', base.getAttribute('position'));
  g.setAttribute('uv', base.getAttribute('uv'));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  base.dispose();
  return g;
}

/* Multi-segment sweeping curved gossamer strands evoking Geoffrey's Act I ink arcs */
function buildOrbitalStrandsGeometry(strandCount, segsPerStrand) {
  const verts = strandCount * segsPerStrand * 2;
  const aUv = new Float32Array(verts * 2);
  const aT = new Float32Array(verts);
  const aSeed = new Float32Array(verts);
  let p = 0;

  for (let i = 0; i < strandCount; i++) {
    const u0 = Math.random();
    const v0 = Math.random();
    const seed = Math.random();
    for (let s = 0; s < segsPerStrand; s++) {
      for (let e = 0; e < 2; e++) {
        aUv[p * 2] = u0;
        aUv[p * 2 + 1] = v0;
        aT[p] = (s + e) / segsPerStrand;
        aSeed[p] = seed;
        p++;
      }
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts * 3), 3));
  g.setAttribute('aUv', new THREE.BufferAttribute(aUv, 2));
  g.setAttribute('aT', new THREE.BufferAttribute(aT, 1));
  g.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
  return g;
}

export default function IntroNoiseField({ progressRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }

    const isSmall = window.innerWidth < 640 || window.matchMedia?.('(pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.4 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 40);
    camera.position.set(0, 0, 4.6);

    const root = new THREE.Group();
    scene.add(root);

    const spreadHeight = 3.53;
    const getSpread = () => {
      const vw = window.innerWidth;
      const vh = Math.max(1, window.innerHeight);
      const aspect = vw / vh;
      return 1.18 * Math.max((aspect * spreadHeight) / 2, spreadHeight / 2) / 2.35;
    };
    let spread = getSpread();

    // Shared uniforms
    const common = {
      uTime: { value: 0 },
      uAct: { value: 0 },
      uScale: { value: 1 },
      uFade: { value: 1 },
      uEmber: { value: new THREE.Color('#ff8a2a') },
      uGold: { value: new THREE.Color('#ffba19') },
      uCool: { value: new THREE.Color('#64d9ff') },
      uInk: { value: new THREE.Color('#dfd9ce') },
    };

    // 1) Two-lobe crisp spatter particle cloud (exact Geoffrey shader falloff)
    const ptCount = isSmall ? 4600 : 10500;
    const ptUv = new Float32Array(ptCount * 2);
    for (let i = 0; i < ptCount; i++) {
      ptUv[i * 2] = Math.random();
      ptUv[i * 2 + 1] = Math.random();
    }
    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ptCount * 3), 3));
    cloudGeo.setAttribute('uv', new THREE.BufferAttribute(ptUv, 2));

    const cloudMat = new THREE.ShaderMaterial({
      uniforms: {
        ...common,
        uPointSize: { value: isSmall ? 4.4 : 4.8 },
        uPixelRatio: { value: dpr },
        uSpread: { value: spread },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        ${NOISE_AND_SHAPE_GLSL}
        uniform float uTime;
        uniform float uAct;
        uniform float uScale;
        uniform float uPointSize;
        uniform float uPixelRatio;
        uniform float uSpread;

        varying float vLoose;
        varying float vHeat;
        varying float vKind;

        void main() {
          vec3 s = scatter_storm(uv, uTime);
          vec3 a = shape_gyroid(uv, uTime);
          float k = clamp(uAct, 0.0, 1.0);
          vec3 p = assemble(s, a, k) * uScale;
          vLoose = clamp(length(p - a * uScale) * 0.48, 0.0, 1.0);
          vHeat = clamp(length(p - mix(s, a, smootherstep01(k)) * uScale) * 1.15, 0.0, 1.0);
          vKind = hash21(uv * 19.3);

          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = uPointSize * uPixelRatio * (0.42 + vLoose * 1.35)
                       * (length(modelViewMatrix[0].xyz) / max(uSpread, 1e-4))
                       * (4.8 / max(-mv.z, 0.1));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform vec3 uEmber;
        uniform vec3 uGold;
        uniform vec3 uCool;
        uniform float uFade;

        varying float vLoose;
        varying float vHeat;
        varying float vKind;

        void main() {
          vec2 d = gl_PointCoord - 0.5;
          float r = length(d);
          if (r > 0.5) discard;
          // Exact Geoffrey two-lobe profile: crisp pinpoint core inside delicate halo
          float halo = exp(-r * r * 9.5);
          float pip  = exp(-r * r * 48.0);
          float core = halo * 0.36 + pip * 0.64;

          vec3 warm = mix(uGold, uEmber, vKind);
          vec3 col = mix(uCool * 0.52, warm, 0.35 + vLoose * 0.65);
          col += vec3(1.0, 0.93, 0.80) * pow(clamp(vHeat, 0.0, 1.0), 2.0) * 1.15;

          float a = core * uFade * (0.28 + 0.68 * vLoose);
          if (a < 0.005) discard;
          gl_FragColor = vec4(col * a * 2.1, a);
        }
      `,
    });

    // 2) Graceful sweeping curved orbital strands (the hero Act I calligraphic loops!)
    const strandGeo = buildOrbitalStrandsGeometry(isSmall ? 110 : 220, isSmall ? 20 : 24);
    const strandMat = new THREE.ShaderMaterial({
      uniforms: { ...common },
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      vertexShader: /* glsl */ `
        ${NOISE_AND_SHAPE_GLSL}
        attribute vec2 aUv;
        attribute float aT;
        attribute float aSeed;

        uniform float uTime;
        uniform float uAct;
        uniform float uScale;

        varying float vBright;
        varying float vAccent;

        void main() {
          vec3 A = scatter_storm(aUv, uTime * 0.72) * 1.38;
          vec3 B = shape_gyroid(aUv, uTime * 0.72);
          float k = clamp(uAct, 0.0, 1.0);

          // Construct wide looping calligraphic orbital arcs sweeping smoothly across viewport
          float theta = aT * TAU * (0.62 + hash11(aSeed * 7.3) * 0.78) + aSeed * TAU + uTime * (0.14 + hash11(aSeed * 3.1) * 0.16);
          float tiltX = (hash11(aSeed * 11.7) - 0.5) * PI;
          float tiltZ = (hash11(aSeed * 17.3) - 0.5) * PI;
          float rx = (1.15 + hash11(aSeed * 23.1) * 1.65) * (1.0 - 0.42 * smootherstep01(k));
          float ry = (0.55 + hash11(aSeed * 29.3) * 1.35) * (1.0 - 0.34 * smootherstep01(k));
          vec3 orbit = vec3(cos(theta) * rx, sin(theta) * ry, sin(theta * 1.5 + aSeed * 8.0) * 0.72);
          // Apply simple 2-axis tilt rotation
          float cx = cos(tiltX), sx = sin(tiltX);
          orbit = vec3(orbit.x, orbit.y * cx - orbit.z * sx, orbit.y * sx + orbit.z * cx);
          float cz = cos(tiltZ), sz = sin(tiltZ);
          orbit = vec3(orbit.x * cz - orbit.y * sz, orbit.x * sz + orbit.y * cz, orbit.z);

          vec3 resolved = mix(A, B, smootherstep01(k));
          vec3 p = mix(orbit, resolved, 0.18 + 0.82 * smootherstep01(k)) * uScale;

          float env = sin(aT * PI);
          vBright = env * mix(0.42, 0.06, smootherstep01(max(0.0, k - 0.15) / 0.85));
          vAccent = step(0.84, hash11(aSeed * 41.3));

          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform vec3 uInk;
        uniform vec3 uEmber;
        uniform float uFade;

        varying float vBright;
        varying float vAccent;

        void main() {
          float a = vBright * uFade * mix(0.42, 0.82, vAccent);
          if (a < 0.008) discard;
          vec3 col = mix(uInk, uEmber, vAccent);
          gl_FragColor = vec4(col, a);
        }
      `,
    });

    // 3) Knit UV wireframe assembling cleanly into the sculptural gyroid sphere
    const wireGeo = buildWireGridGeometry(isSmall ? 56 : 80, isSmall ? 26 : 36);
    const wireMat = new THREE.ShaderMaterial({
      uniforms: { ...common },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        ${NOISE_AND_SHAPE_GLSL}
        uniform float uTime;
        uniform float uAct;
        uniform float uScale;

        varying float vKnit;
        varying float vElev;

        void main() {
          vec3 s = scatter_storm(uv, uTime * 0.65);
          vec3 a = shape_gyroid(uv, uTime);
          float k = clamp(uAct, 0.0, 1.0);
          vec3 p = assemble(s, a, k) * uScale;
          vKnit = smootherstep01(max(0.0, k - 0.18) / 0.82);
          vElev = clamp(length(a) - 0.92, 0.0, 0.35) / 0.35;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform vec3 uGold;
        uniform vec3 uEmber;
        uniform vec3 uCool;
        uniform float uFade;

        varying float vKnit;
        varying float vElev;

        void main() {
          vec3 col = mix(uCool * 0.45, mix(uEmber, uGold, vElev), 0.35 + vElev * 0.65);
          float a = mix(0.014, 0.24, vKnit) * uFade;
          if (a < 0.004) discard;
          gl_FragColor = vec4(col * a * 1.65, a);
        }
      `,
    });

    root.add(new THREE.LineSegments(strandGeo, strandMat));
    root.add(new THREE.LineSegments(wireGeo, wireMat));
    root.add(new THREE.Points(cloudGeo, cloudMat));

    const onResize = () => {
      const vw = window.innerWidth;
      const vh = Math.max(1, window.innerHeight);
      camera.aspect = vw / vh;
      camera.updateProjectionMatrix();
      spread = getSpread();
      cloudMat.uniforms.uSpread.value = spread;
      renderer.setSize(vw, vh, false);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const t0 = performance.now();
    const render = (now) => {
      raf = requestAnimationFrame(render);
      const t = (now - t0) * 0.001;
      const state = progressRef?.current || { act: 0, fade: 1, lift: 0 };

      common.uTime.value = t;
      common.uAct.value = state.act;
      common.uFade.value = state.fade;

      // Gently contract from full-viewport storm scale down into a sculpted sphere centered behind Mohd Aman
      const easeIn = state.act * state.act * (3 - 2 * Math.min(1, state.act));
      const formScale = Math.min(1.08, spread * 0.72);
      const s = spread + (formScale - spread) * Math.min(1, easeIn) + state.lift * 0.85;
      root.scale.setScalar(s);
      root.rotation.y = t * 0.14 + state.act * 0.45;
      root.rotation.x = Math.sin(t * 0.22) * 0.08;

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      cloudGeo.dispose();
      cloudMat.dispose();
      strandGeo.dispose();
      strandMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      renderer.dispose();
    };
  }, [progressRef]);

  return <canvas ref={canvasRef} className="intro-noise-canvas" aria-hidden="true" />;
}
