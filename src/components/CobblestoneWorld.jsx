import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/* Procedural Three.js golden-hour cobblestone road & curb world (100% original).
   Rendered behind the finale "Let's build something real." CTA section. */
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

  cCtx.fillStyle = '#181410';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#101010';
  bCtx.fillRect(0, 0, size, size);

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

      const shade = 52 + Math.floor(rand() * 48);
      const warm = Math.floor(rand() * 18);
      const g = cCtx.createRadialGradient(x + w * 0.4, y + h * 0.38, 2, x + w * 0.5, y + h * 0.5, cw * 0.65);
      g.addColorStop(0, `rgb(${shade + warm + 36},${shade + 18},${shade - 2})`);
      g.addColorStop(1, `rgb(${shade - 14},${shade - 16},${shade - 20})`);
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
    }
  }

  // Subtle green moss tufts between stones
  for (let i = 0; i < 40; i++) {
    cCtx.fillStyle = `rgba(68, 78, 42, ${0.18 + rand() * 0.25})`;
    cCtx.beginPath();
    cCtx.arc(rand() * size, rand() * size, 2 + rand() * 4, 0, Math.PI * 2);
    cCtx.fill();
  }

  const map = new THREE.CanvasTexture(colCv);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 9);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCv);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 9);

  return { map, bumpMap };
}

export default function CobblestoneWorld({ active }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    } catch {
      return undefined;
    }

    const isSmall = window.innerWidth < 640 || window.matchMedia?.('(pointer: coarse)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.2 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0b09);
    scene.fog = new THREE.FogExp2(0x16120c, 0.14);

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 45);
    camera.position.set(0, 1.05, 5.2);
    camera.lookAt(0.22, 0.08, -6);

    const { map, bumpMap } = makeCobblestoneTextures();

    const groundMat = new THREE.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: 0.24,
      roughness: 0.62,
      metalness: 0.24,
    });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(18, 36), groundMat);
    road.rotation.x = -Math.PI / 2;
    road.position.z = -8;
    scene.add(road);

    // Concrete curb along right edge for perspective depth
    const curbMat = new THREE.MeshStandardMaterial({
      color: 0x453c2f,
      roughness: 0.85,
      metalness: 0.05,
    });
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 36), curbMat);
    curb.position.set(3.35, 0.17, -8);
    curb.rotation.y = -0.14;
    scene.add(curb);

    // Golden-hour street lighting
    const hemi = new THREE.HemisphereLight(0x8c6835, 0x120f0b, 0.55);
    scene.add(hemi);

    const sunLow = new THREE.DirectionalLight(0xffb44c, 2.3);
    sunLow.position.set(-4.5, 2.1, -6.5);
    scene.add(sunLow);

    const rim = new THREE.PointLight(0xffba19, 3.6, 16);
    rim.position.set(0.4, 2.2, 2.5);
    scene.add(rim);

    // Soft glowing streetlamps far out-of-focus
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffc66e, transparent: true, opacity: 0.22 });
    [[-3.2, 2.1, -13], [2.4, 2.4, -15], [-0.4, 1.9, -18]].forEach(([x, y, z]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), bulbMat);
      m.position.set(x, y, z);
      scene.add(m);
    });

    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const render = (now) => {
      raf = requestAnimationFrame(render);
      const t = now * 0.001;
      map.offset.y = -(t * 0.22) % 1;
      bumpMap.offset.y = map.offset.y;
      camera.position.x = Math.sin(t * 0.25) * 0.08;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      map.dispose();
      bumpMap.dispose();
      renderer.dispose();
    };
  }, [active]);

  return <canvas ref={ref} className="world-canvas" aria-hidden="true" />;
}
