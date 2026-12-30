/* =====================================================================
   ZERO-DEPENDENCY VALIDATED CHESS ENGINE
   Exact starting position: S. Levitsky vs. F. Marshall, Breslau 1912
   Black to move before the famous "Gold Coin Move" (23... Qg3!!):
   FEN: 5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1 b - - 0 23
   ===================================================================== */

export const INITIAL_FEN = '5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1 b - - 0 23';
export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

// Display order from Black's perspective matching reference image:
// columns: h(7) -> a(0), rows: rank 1(0) -> rank 8(7)
export const BLACK_VIEW_FILES = [7, 6, 5, 4, 3, 2, 1, 0];
export const BLACK_VIEW_RANKS = [0, 1, 2, 3, 4, 5, 6, 7];

export const INITIAL_HIGHLIGHTS = ['g5', 'c5'];

export function rcToSq(r, c) {
  return `${FILES[c]}${r + 1}`;
}

export function sqToRC(sq) {
  return { c: FILES.indexOf(sq[0]), r: Number(sq[1]) - 1 };
}

export function isLightSquare(r, c) {
  // a1 (r=0, c=0) is DARK -> (r + c) % 2 === 1 is LIGHT
  return (r + c) % 2 === 1;
}

export function parseFen(fen = INITIAL_FEN) {
  const [placement, turn = 'w'] = fen.trim().split(/\s+/);
  const board = Array.from({ length: 8 }, () => Array(8).fill(null));
  const rows = placement.split('/');
  for (let i = 0; i < 8; i++) {
    const r = 7 - i;
    let c = 0;
    for (const ch of rows[i]) {
      if (ch >= '1' && ch <= '8') {
        c += Number(ch);
      } else {
        board[r][c] = ch;
        c++;
      }
    }
  }
  return { board, turn, halfMove: 0 };
}

export function boardToFenPlacement(board) {
  const rows = [];
  for (let r = 7; r >= 0; r--) {
    let empty = 0;
    let str = '';
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) {
        empty++;
      } else {
        if (empty) { str += String(empty); empty = 0; }
        str += p;
      }
    }
    if (empty) str += String(empty);
    rows.push(str);
  }
  return rows.join('/');
}

export function isWhitePiece(p) {
  return !!p && p === p.toUpperCase();
}

export function pieceColor(p) {
  if (!p) return null;
  return isWhitePiece(p) ? 'w' : 'b';
}

export function cloneBoard(board) {
  return board.map((row) => row.slice());
}

function inBounds(r, c) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

const KNIGHT_DIRS = [[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
const BISHOP_DIRS = [[1,1],[1,-1],[-1,1],[-1,-1]];
const ROOK_DIRS   = [[1,0],[-1,0],[0,1],[0,-1]];
const KING_DIRS   = [...BISHOP_DIRS, ...ROOK_DIRS];

export function findKing(board, color) {
  const target = color === 'w' ? 'K' : 'k';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c] === target) return { r, c };
    }
  }
  return null;
}

export function isSquareAttacked(board, targetR, targetC, byColor) {
  const pawn = byColor === 'w' ? 'P' : 'p';
  const knight = byColor === 'w' ? 'N' : 'n';
  const bishop = byColor === 'w' ? 'B' : 'b';
  const rook = byColor === 'w' ? 'R' : 'r';
  const queen = byColor === 'w' ? 'Q' : 'q';
  const king = byColor === 'w' ? 'K' : 'k';

  // Pawn attacks: white pawns attack upward (+1 rank) from r-1
  const pawnFromR = byColor === 'w' ? targetR - 1 : targetR + 1;
  if (inBounds(pawnFromR, targetC - 1) && board[pawnFromR][targetC - 1] === pawn) return true;
  if (inBounds(pawnFromR, targetC + 1) && board[pawnFromR][targetC + 1] === pawn) return true;

  for (const [dr, dc] of KNIGHT_DIRS) {
    const r = targetR + dr;
    const c = targetC + dc;
    if (inBounds(r, c) && board[r][c] === knight) return true;
  }

  for (const [dr, dc] of KING_DIRS) {
    const r = targetR + dr;
    const c = targetC + dc;
    if (inBounds(r, c) && board[r][c] === king) return true;
  }

  for (const [dr, dc] of BISHOP_DIRS) {
    let r = targetR + dr;
    let c = targetC + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p === bishop || p === queen) return true;
        break;
      }
      r += dr; c += dc;
    }
  }

  for (const [dr, dc] of ROOK_DIRS) {
    let r = targetR + dr;
    let c = targetC + dc;
    while (inBounds(r, c)) {
      const p = board[r][c];
      if (p) {
        if (p === rook || p === queen) return true;
        break;
      }
      r += dr; c += dc;
    }
  }

  return false;
}

export function isKingInCheck(board, color) {
  const k = findKing(board, color);
  if (!k) return false;
  return isSquareAttacked(board, k.r, k.c, color === 'w' ? 'b' : 'w');
}

function generatePseudoMoves(board, r, c) {
  const p = board[r][c];
  if (!p) return [];
  const color = pieceColor(p);
  const type = p.toLowerCase();
  const enemy = color === 'w' ? 'b' : 'w';
  const moves = [];

  if (type === 'p') {
    const dir = color === 'w' ? 1 : -1;
    const startRank = color === 'w' ? 1 : 6;
    const promoRank = color === 'w' ? 7 : 0;
    const r1 = r + dir;
    if (inBounds(r1, c) && !board[r1][c]) {
      moves.push({ from: rcToSq(r, c), to: rcToSq(r1, c), promo: r1 === promoRank ? (color === 'w' ? 'Q' : 'q') : null });
      const r2 = r + dir * 2;
      if (r === startRank && !board[r2][c]) {
        moves.push({ from: rcToSq(r, c), to: rcToSq(r2, c), promo: null });
      }
    }
    for (const dc of [-1, 1]) {
      const nc = c + dc;
      if (inBounds(r1, nc) && board[r1][nc] && pieceColor(board[r1][nc]) === enemy) {
        moves.push({ from: rcToSq(r, c), to: rcToSq(r1, nc), capture: true, promo: r1 === promoRank ? (color === 'w' ? 'Q' : 'q') : null });
      }
    }
  } else if (type === 'n') {
    for (const [dr, dc] of KNIGHT_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      if (!board[nr][nc] || pieceColor(board[nr][nc]) === enemy) {
        moves.push({ from: rcToSq(r, c), to: rcToSq(nr, nc), capture: !!board[nr][nc] });
      }
    }
  } else if (type === 'k') {
    for (const [dr, dc] of KING_DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(nr, nc)) continue;
      if (!board[nr][nc] || pieceColor(board[nr][nc]) === enemy) {
        moves.push({ from: rcToSq(r, c), to: rcToSq(nr, nc), capture: !!board[nr][nc] });
      }
    }
  } else {
    const dirs = type === 'b' ? BISHOP_DIRS : type === 'r' ? ROOK_DIRS : KING_DIRS;
    for (const [dr, dc] of dirs) {
      let nr = r + dr;
      let nc = c + dc;
      while (inBounds(nr, nc)) {
        const occ = board[nr][nc];
        if (!occ) {
          moves.push({ from: rcToSq(r, c), to: rcToSq(nr, nc), capture: false });
        } else {
          if (pieceColor(occ) === enemy) {
            moves.push({ from: rcToSq(r, c), to: rcToSq(nr, nc), capture: true });
          }
          break;
        }
        nr += dr; nc += dc;
      }
    }
  }
  return moves;
}

export function getLegalMovesForSquare(state, sq) {
  const { r, c } = sqToRC(sq);
  const p = state.board[r]?.[c];
  if (!p || pieceColor(p) !== state.turn) return [];
  const pseudo = generatePseudoMoves(state.board, r, c);
  return pseudo.filter((mv) => {
    const next = applyRawMove(state.board, mv);
    return !isKingInCheck(next, state.turn);
  });
}

export function getAllLegalMoves(state) {
  const all = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = state.board[r][c];
      if (p && pieceColor(p) === state.turn) {
        all.push(...getLegalMovesForSquare(state, rcToSq(r, c)));
      }
    }
  }
  return all;
}

function applyRawMove(board, mv) {
  const next = cloneBoard(board);
  const f = sqToRC(mv.from);
  const t = sqToRC(mv.to);
  const p = next[f.r][f.c];
  next[f.r][f.c] = null;
  next[t.r][t.c] = mv.promo || p;
  return next;
}

export function getGameStatus(state) {
  const inCheck = isKingInCheck(state.board, state.turn);
  const legal = getAllLegalMoves(state);
  if (legal.length === 0) {
    return inCheck ? 'checkmate' : 'stalemate';
  }
  return inCheck ? 'check' : 'playing';
}

export function formatSAN(state, mv) {
  const f = sqToRC(mv.from);
  const t = sqToRC(mv.to);
  const p = state.board[f.r][f.c];
  const type = p.toLowerCase();
  const isCapture = !!state.board[t.r][t.c];
  let san = '';
  if (type === 'p') {
    san = isCapture ? `${mv.from[0]}x${mv.to}` : mv.to;
  } else {
    san = `${type.toUpperCase()}${isCapture ? 'x' : ''}${mv.to}`;
  }
  if (mv.promo) san += `=${mv.promo.toUpperCase()}`;

  const nextState = {
    board: applyRawMove(state.board, mv),
    turn: state.turn === 'w' ? 'b' : 'w',
  };
  const st = getGameStatus(nextState);
  if (st === 'checkmate') san += '#';
  else if (st === 'check') san += '+';
  return san;
}

export function applyMove(state, from, to) {
  const legal = getLegalMovesForSquare(state, from);
  const mv = legal.find((m) => m.to === to);
  if (!mv) return null;
  const san = formatSAN(state, mv);
  const next = {
    board: applyRawMove(state.board, mv),
    turn: state.turn === 'w' ? 'b' : 'w',
    halfMove: state.halfMove + 1,
  };
  return { state: next, move: mv, san, status: getGameStatus(next) };
}

/* Authentic material evaluation + Levitsky vs. Marshall (1912) puzzle guide */
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

function evalBoard(board) {
  let score = 0; // positive = White better
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const v = VAL[p.toLowerCase()];
      score += isWhitePiece(p) ? v : -v;
    }
  }
  return score;
}

// Famous exact lines following 23... Qg3!! (plus legal bot fallback for free play!)
const BOOK_WHITE_REPLIES = {
  // After 23... Qg3!! White's best try is 24. Qxg3 (other legal replies: fxg3 -> Rxf1#, hxg3 -> Ne2#)
  'c3-g3': { from: 'g5', to: 'g3', note: 'White captures — now unleash the royal fork.' },
  // After 24... Ne2+ White's ONLY legal move is 25. Kh1
  'c3-g3,g5-g3,d4-e2': { from: 'g1', to: 'h1', note: 'Only legal reply.' },
  // After 24. fxg3 Ne2+ -> 25. Kh1 (then 25... Rxf1#!)
  'c3-g3,f2-g3,d4-e2': { from: 'g1', to: 'h1', note: 'Only legal move — mate follows.' },
  // After 25... Nxg3+ White's best legal move is 26. Kg1 (hxg3 is ILLEGAL due to Rh3 pin; fxg3 allows Rxf1#!)
  'c3-g3,g5-g3,d4-e2,g1-h1,e2-g3': { from: 'h1', to: 'g1', note: 'hxg3 is illegal (pin), fxg3 walks into Rxf1#.' },
};

export const HINT_BY_HISTORY = {
  '': { from: 'c3', to: 'g3', label: 'c3 → g3 (the famous sacrifice)' },
  'c3-g3,g5-g3': { from: 'd4', to: 'e2', label: 'd4 → e2+ (fork!)' },
  'c3-g3,f2-g3': { from: 'd4', to: 'e2', label: 'd4 → e2+ (forces Kh1)' },
  'c3-g3,h2-g3': { from: 'd4', to: 'e2', label: 'd4 → e2# (checkmate!)' },
  'c3-g3,g5-g3,d4-e2,g1-h1': { from: 'e2', to: 'g3', label: 'e2 × g3+ (double pin!)' },
  'c3-g3,f2-g3,d4-e2,g1-h1': { from: 'f8', to: 'f1', label: 'f8 × f1# (checkmate!)' },
  'c3-g3,g5-g3,d4-e2,g1-h1,e2-g3,h1-g1': { from: 'g3', to: 'f1', label: 'g3 × f1 (wins the rook!)' },
};

export function pickWhiteReply(state, moveKeys) {
  const key = moveKeys.join(',');
  const book = BOOK_WHITE_REPLIES[key];
  if (book) {
    const res = applyMove(state, book.from, book.to);
    if (res) return { ...res, note: book.note };
  }

  // Fallback legal 1-ply smart White reply (prefers safe captures / checks / avoiding mate)
  const legal = getAllLegalMoves(state);
  if (!legal.length) return null;
  let best = null;
  let bestScore = -Infinity;
  for (const mv of legal) {
    const nextBoard = applyRawMove(state.board, mv);
    let score = evalBoard(nextBoard);
    const nextState = { board: nextBoard, turn: 'b', halfMove: state.halfMove + 1 };
    const st = getGameStatus(nextState);
    if (st === 'checkmate') score += 99999;
    else if (st === 'check') score += 35;
    // Slight tie-breaker for captures
    const t = sqToRC(mv.to);
    if (state.board[t.r][t.c]) score += 12;
    // Avoid immediate blunder where Black replies with checkmate
    const bReplies = getAllLegalMoves(nextState);
    for (const bm of bReplies) {
      const bBoard = applyRawMove(nextBoard, bm);
      if (getGameStatus({ board: bBoard, turn: 'w', halfMove: 0 }) === 'checkmate') {
        score -= 50000;
        break;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = mv;
    }
  }
  return best ? { ...applyMove(state, best.from, best.to), note: '' } : null;
}
