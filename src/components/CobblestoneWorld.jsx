import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/* Procedural Three.js golden-hour twilight cobblestone street & horizon world
   rendered behind the finale "Let's build something real." Contact section. */
function makeCobblestoneTextures() {
  const size = 512;
  const colCv = document.createElement('canvas');
  colCv.width = size;
  colCv.height = size;
  const cCtx = colCv.getContext('2d');

  const bumpCv = document.createElement('canvas');
  bumpCv.width = size;
  bumpCv.height = size;
  const bCtx = bumpCv.getContext('2d');

  const roughCv = document.createElement('canvas');
  roughCv.width = size;
  roughCv.height = size;
  const rCtx = roughCv.getContext('2d');

  cCtx.fillStyle = '#15120f';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#121212';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#383838'; // glossy damp mortar catches sunset reflection!
  rCtx.fillRect(0, 0, size, size);

  let s = 9001;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const rows = 14;
  const cols = 10;
  const rh = size / rows;
  const cw = size / cols;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + off + 2.5 + rand() * 2;
      const y = r * rh + 2.5 + rand() * 2;
      const w = cw - 5.5 - rand() * 2.5;
      const h = rh - 5.5 - rand() * 2.5;

      const shade = 48 + Math.floor(rand() * 54);
      const warm = Math.floor(rand() * 26);
      const g = cCtx.createRadialGradient(x + w * 0.4, y + h * 0.35, 2, x + w * 0.5, y + h * 0.5, cw * 0.65);
      g.addColorStop(0, `rgb(${shade + warm + 42},${shade + 22},${shade + 2})`);
      g.addColorStop(1, `rgb(${shade - 12},${shade - 15},${shade - 18})`);
      cCtx.fillStyle = g;
      cCtx.beginPath();
      cCtx.roundRect(x, y, w, h, 7 + rand() * 5);
      cCtx.fill();

      const bg = bCtx.createRadialGradient(x + w * 0.5, y + h * 0.5, 2, x + w * 0.5, y + h * 0.5, cw * 0.62);
      const bh = 185 + Math.floor(rand() * 70);
      bg.addColorStop(0, `rgb(${bh},${bh},${bh})`);
      bg.addColorStop(1, 'rgb(30,30,30)');
      bCtx.fillStyle = bg;
      bCtx.beginPath();
      bCtx.roundRect(x, y, w, h, 7 + rand() * 5);
      bCtx.fill();

      const rv = 95 + Math.floor(rand() * 95);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.beginPath();
      rCtx.roundRect(x, y, w, h, 7 + rand() * 5);
      rCtx.fill();
    }
  }

  // Wet evening sheen patches so golden lamp light smears organically across the stones
  for (let i = 0; i < 6; i++) {
    const px = rand() * size;
    const py = rand() * size;
    const pr = 40 + rand() * 65;
    const pg = rCtx.createRadialGradient(px, py, 4, px, py, pr);
    pg.addColorStop(0, 'rgba(30, 30, 30, 0.72)');
    pg.addColorStop(1, 'rgba(30, 30, 30, 0)');
    rCtx.fillStyle = pg;
    rCtx.beginPath();
    rCtx.arc(px, py, pr, 0, Math.PI * 2);
    rCtx.fill();
  }

  const map = new THREE.CanvasTexture(colCv);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 9);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCv);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 9);

  const roughnessMap = new THREE.CanvasTexture(roughCv);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4, 9);

  return { map, bumpMap, roughnessMap };
}

function makeSkyTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  // Rich twilight indigo zenith -> smoky plum -> burnt copper amber horizon
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0.0, '#090b14');
  sky.addColorStop(0.32, '#141321');
  sky.addColorStop(0.56, '#2a1c1d');
  sky.addColorStop(0.76, '#5c3114');
  sky.addColorStop(0.90, '#c06a1c');
  sky.addColorStop(1.0, '#ffcb68');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);

  // Soft low golden sun bloom right on the horizon
  const sun = ctx.createRadialGradient(256, 445, 6, 256, 445, 215);
  sun.addColorStop(0.0, 'rgba(255, 245, 200, 0.92)');
  sun.addColorStop(0.18, 'rgba(255, 194, 82, 0.58)');
  sun.addColorStop(0.48, 'rgba(214, 108, 22, 0.22)');
  sun.addColorStop(1.0, 'rgba(120, 48, 8, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle pinpoint stars near zenith
  let seed = 4211;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 65; i++) {
    const sx = rand() * 512;
    const sy = rand() * 230;
    const sr = 0.5 + rand() * 1.1;
    const alpha = (1 - sy / 230) * (0.25 + rand() * 0.55);
    ctx.fillStyle = `rgba(255, 244, 220, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowSpriteTexture() {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 244, 200, 1)');
  g.addColorStop(0.28, 'rgba(255, 186, 48, 0.65)');
  g.addColorStop(1, 'rgba(255, 140, 20, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
}

export default function CobblestoneWorld({ active }) {
  const ref = useRef(null);

  useEffect(() => {
    // Only allocate WebGL during Contact on desktop; mobile uses zero-VRAM CSS twilight sunset
    if (!active) return undefined;
    const isSmall = window.innerWidth < 810 || window.matchMedia?.('(pointer: coarse)').matches;
    if (isSmall) return undefined;
    const canvas = ref.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    } catch {
      return undefined;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.65);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0b10);
    scene.fog = new THREE.FogExp2(0x1f140d, 0.068);

    const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 65);
    camera.position.set(0, 1.15, 5.2);
    camera.lookAt(0, 0.36, -12);

    // Golden-hour sunset sky backplane behind the vanishing point
    const skyTex = makeSkyTexture();
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, fog: false, depthWrite: false });
    const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(58, 28), skyMat);
    skyPlane.position.set(0, 7.6, -28);
    scene.add(skyPlane);

    const { map, bumpMap, roughnessMap } = makeCobblestoneTextures();
    const glowTex = makeGlowSpriteTexture();

    const groundMat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.26,
      roughnessMap,
      roughness: 0.56,
      metalness: 0.38,
    });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(20, 42), groundMat);
    road.rotation.x = -Math.PI / 2;
    road.position.z = -11;
    scene.add(road);

    // Concrete curbs flanking left & right edges for strong cinematic perspective lines
    const curbMat = new THREE.MeshStandardMaterial({
      color: 0x3b3328,
      roughness: 0.72,
      metalness: 0.12,
    });
    const curbR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 42), curbMat);
    curbR.position.set(4.1, 0.17, -11);
    scene.add(curbR);

    const curbL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.34, 42), curbMat);
    curbL.position.set(-4.1, 0.17, -11);
    scene.add(curbL);

    // Vintage streetlamps flanking the road with scrolling parallax wrap!
    const postMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.45, metalness: 0.8 });
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffe09c });
    const haloMat = new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const lampPosts = [];
    const postZPositions = [-2, -9, -16, -23];
    postZPositions.forEach((z) => {
      [-4.25, 4.25].forEach((sideX) => {
        const g = new THREE.Group();
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 3.6, 8), postMat);
        pole.position.y = 1.8;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 0.07), postMat);
        arm.position.set(sideX < 0 ? 0.32 : -0.32, 3.55, 0);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), lanternMat);
        bulb.position.set(sideX < 0 ? 0.62 : -0.62, 3.42, 0);
        const halo = new THREE.Sprite(haloMat);
        halo.position.copy(bulb.position);
        halo.scale.set(2.8, 2.8, 1);
        g.add(pole, arm, bulb, halo);
        g.position.set(sideX, 0, z);
        scene.add(g);
        lampPosts.push(g);
      });
    });

    // Dramatic warm dusk lighting
    const hemi = new THREE.HemisphereLight(0x4c4a6b, 0x26180c, 0.72);
    scene.add(hemi);

    const sunLow = new THREE.DirectionalLight(0xffb44c, 3.0);
    sunLow.position.set(0.0, 2.4, -18);
    scene.add(sunLow);

    const rim = new THREE.PointLight(0xffba19, 4.2, 18);
    rim.position.set(0, 2.4, 1.8);
    scene.add(rim);

    // Floating warm golden dust / bokeh embers rising gently in the night breeze
    const emberCount = isSmall ? 85 : 170;
    const emberPos = new Float32Array(emberCount * 3);
    const emberSpeed = new Float32Array(emberCount);
    const emberPhase = new Float32Array(emberCount);
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (Math.random() - 0.5) * 14;
      emberPos[i * 3 + 1] = 0.2 + Math.random() * 5.2;
      emberPos[i * 3 + 2] = 3.0 - Math.random() * 24;
      emberSpeed[i] = 0.22 + Math.random() * 0.45;
      emberPhase[i] = Math.random() * Math.PI * 2;
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    const emberMat = new THREE.PointsMaterial({
      map: glowTex,
      size: 0.28,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const embers = new THREE.Points(emberGeo, emberMat);
    scene.add(embers);

    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let last = performance.now();
    const render = (now) => {
      raf = requestAnimationFrame(render);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) * 0.001));
      last = now;
      const t = now * 0.001;

      map.offset.y = -(t * 0.24) % 1;
      bumpMap.offset.y = map.offset.y;
      roughnessMap.offset.y = map.offset.y;

      // Advance lamp posts smoothly toward camera for real road travel feel
      for (const lp of lampPosts) {
        lp.position.z += dt * 1.45;
        if (lp.position.z > 4.5) lp.position.z -= 28;
      }

      // Gently float golden dust embers upward & sway horizontally
      const attr = emberGeo.attributes.position;
      for (let i = 0; i < emberCount; i++) {
        let ey = attr.getY(i) + emberSpeed[i] * dt;
        let ex = attr.getX(i) + Math.sin(t * 0.7 + emberPhase[i]) * dt * 0.14;
        if (ey > 5.8) ey = 0.2;
        attr.setXY(i, ex, ey);
      }
      attr.needsUpdate = true;

      camera.position.x = Math.sin(t * 0.22) * 0.12;
      camera.position.y = 1.15 + Math.sin(t * 0.35) * 0.04;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
      skyTex.dispose();
      glowTex.dispose();
      emberGeo.dispose();
      emberMat.dispose();
      haloMat.dispose();
      renderer.dispose();
    };
  }, [active]);

  const isSmallStatic = typeof window !== 'undefined' && (window.innerWidth < 810 || window.matchMedia?.('(pointer: coarse)').matches);
  if (isSmallStatic) {
    return (
      <div className="cobble-css" aria-hidden="true">
        <div className="cobble-css__sky" />
        <div className="cobble-css__sun" />
        <div className="cobble-css__road" />
      </div>
    );
  }
  return <canvas ref={ref} className="world-canvas" aria-hidden="true" />;
}
