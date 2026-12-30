import * as THREE from 'three';

/* =====================================================================
   MATHEMATICALLY VALID 3x3 RUBIK'S CUBE
   - Starts from exact solved WCA color scheme (+Y White, -Y Yellow,
     +Z Green, -Z Blue, +X Red, -X Orange).
   - Applies a legal 16 quarter-turn scramble sequence so progress = 0
     is 100% physically reachable (valid parity, orientations, centers).
   - As scroll progress advances 0 -> 1, replays the exact inverse
     solution sequence slice-by-slice with smooth easing and zero drift,
     landing 100% SOLVED at progress = 1.
   ===================================================================== */

const FACE_DEF = {
  R: { axis: 'x', layer: 1, dir: -1 },
  L: { axis: 'x', layer: -1, dir: 1 },
  U: { axis: 'y', layer: 1, dir: -1 },
  D: { axis: 'y', layer: -1, dir: 1 },
  F: { axis: 'z', layer: 1, dir: -1 },
  B: { axis: 'z', layer: -1, dir: 1 },
};

// 16 legal quarter-turns yielding a rich, visibly mixed scramble across all 6 faces
export const SCRAMBLE_MOVES = [
  'R', 'U', 'F', "L'", 'D', 'B', 'U', "R'",
  'F', "D'", 'L', 'U', "B'", 'R', "U'", 'F',
];

function parseMove(token) {
  const face = token[0];
  const prime = token.endsWith("'");
  const base = FACE_DEF[face];
  return { axis: base.axis, layer: base.layer, dir: prime ? -base.dir : base.dir };
}

function invertToken(token) {
  return token.endsWith("'") ? token[0] : `${token[0]}'`;
}

export const SCRAMBLE_PARSED = SCRAMBLE_MOVES.map(parseMove);
export const SOLUTION_PARSED = SCRAMBLE_MOVES.slice().reverse().map(invertToken).map(parseMove);

const AXIS_VEC = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1),
};

// Discrete exact integer 90-degree rotation around x, y, or z axis
function rotCoord90(pos, axis, dir) {
  const { x, y, z } = pos;
  if (axis === 'x') return dir > 0 ? { x, y: -z, z: y } : { x, y: z, z: -y };
  if (axis === 'y') return dir > 0 ? { x: z, y, z: -x } : { x: -z, y, z: x };
  return dir > 0 ? { x: -y, y: x, z } : { x: y, y: -x, z };
}

const COLORS = {
  white: 0xf4f4f0,  // +Y (Up)
  yellow: 0xffd500, // -Y (Down)
  green: 0x00ad43,  // +Z (Front)
  blue: 0x0052cc,   // -Z (Back)
  red: 0xd92027,    // +X (Right)
  orange: 0xff6a00, // -X (Left)
};

function smooth(t) {
  return t * t * (3 - 2 * t);
}

export function createRubiksCube(size = 0.42) {
  const unit = size / 3;
  const cubeRoot = new THREE.Group();
  const inner = new THREE.Group();
  const turnPivot = new THREE.Group();
  cubeRoot.add(inner);
  inner.add(turnPivot);

  const coreGeo = new THREE.BoxGeometry(unit * 0.94, unit * 0.94, unit * 0.94);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x101012,
    roughness: 0.36,
    metalness: 0.14,
  });

  const stickerGeo = new THREE.BoxGeometry(unit * 0.8, unit * 0.8, unit * 0.028);
  const stickerMats = {};
  Object.entries(COLORS).forEach(([k, hex]) => {
    stickerMats[k] = new THREE.MeshStandardMaterial({
      color: hex,
      roughness: 0.18,
      metalness: 0.08,
    });
  });

  const cubies = [];
  const off = unit * 0.478;

  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const g = new THREE.Group();
        const core = new THREE.Mesh(coreGeo, coreMat);
        g.add(core);

        const addTile = (matKey, px, py, pz, rx, ry) => {
          const tile = new THREE.Mesh(stickerGeo, stickerMats[matKey]);
          tile.position.set(px, py, pz);
          tile.rotation.set(rx, ry, 0);
          g.add(tile);
        };

        if (y === 1)  addTile('white',  0, off, 0, -Math.PI / 2, 0);
        if (y === -1) addTile('yellow', 0, -off, 0, Math.PI / 2, 0);
        if (z === 1)  addTile('green',  0, 0, off, 0, 0);
        if (z === -1) addTile('blue',   0, 0, -off, 0, Math.PI);
        if (x === 1)  addTile('red',    off, 0, 0, 0, Math.PI / 2);
        if (x === -1) addTile('orange', -off, 0, 0, 0, -Math.PI / 2);

        inner.add(g);
        cubies.push({
          mesh: g,
          home: { x, y, z },
          pos: { x, y, z },
          quat: new THREE.Quaternion(),
        });
      }
    }
  }

  // Reusable math temporaries
  const tmpQ = new THREE.Quaternion();
  let lastCompleted = -1;
  let activeSlice = [];

  const releasePivot = () => {
    if (activeSlice.length) {
      for (const c of activeSlice) {
        inner.add(c.mesh);
        c.mesh.position.set(c.pos.x * unit, c.pos.y * unit, c.pos.z * unit);
        c.mesh.quaternion.copy(c.quat);
      }
      activeSlice = [];
    }
    turnPivot.rotation.set(0, 0, 0);
    turnPivot.updateMatrixWorld();
  };

  const applySnappedMove = (mv) => {
    tmpQ.setFromAxisAngle(AXIS_VEC[mv.axis], mv.dir * (Math.PI / 2));
    for (const c of cubies) {
      if (c.pos[mv.axis] === mv.layer) {
        c.pos = rotCoord90(c.pos, mv.axis, mv.dir);
        c.quat.premultiply(tmpQ).normalize();
      }
    }
  };

  const rebuildSnappedState = (completedCount) => {
    releasePivot();
    for (const c of cubies) {
      c.pos = { ...c.home };
      c.quat.identity();
    }
    for (const mv of SCRAMBLE_PARSED) applySnappedMove(mv);
    for (let i = 0; i < completedCount; i++) applySnappedMove(SOLUTION_PARSED[i]);
    for (const c of cubies) {
      c.mesh.position.set(c.pos.x * unit, c.pos.y * unit, c.pos.z * unit);
      c.mesh.quaternion.copy(c.quat);
    }
    lastCompleted = completedCount;
  };

  const setProgress = (rawP) => {
    const p = Math.min(1, Math.max(0, rawP));
    const total = SOLUTION_PARSED.length;
    const scaled = p * total;
    const completed = Math.min(total, Math.floor(scaled));
    const frac = completed < total ? scaled - completed : 0;

    if (completed !== lastCompleted) {
      rebuildSnappedState(completed);
    }

    releasePivot();
    if (completed < total && frac > 0.0005) {
      const mv = SOLUTION_PARSED[completed];
      for (const c of cubies) {
        if (c.pos[mv.axis] === mv.layer) {
          turnPivot.add(c.mesh);
          activeSlice.push(c);
        }
      }
      turnPivot.rotation[mv.axis] = mv.dir * (Math.PI / 2) * smooth(frac);
    }
  };

  // Start visibly scrambled at progress = 0
  setProgress(0);

  const dispose = () => {
    coreGeo.dispose();
    coreMat.dispose();
    stickerGeo.dispose();
    Object.values(stickerMats).forEach((m) => m.dispose());
  };

  return { cubeRoot, size, setProgress, dispose };
}
