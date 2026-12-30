import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BLACK_VIEW_FILES,
  BLACK_VIEW_RANKS,
  FILES,
  HINT_BY_HISTORY,
  INITIAL_FEN,
  INITIAL_HIGHLIGHTS,
  applyMove,
  getGameStatus,
  getLegalMovesForSquare,
  isLightSquare,
  parseFen,
  pickWhiteReply,
  pieceColor,
  rcToSq,
} from '../utils/chessEngine';

/* Exact required Gold Coin Game moves before transitioning into free play */
const REQUIRED_GOLD_MOVES = {
  '': 'c3-g3',
  'c3-g3,g5-g3': 'd4-e2',
  'c3-g3,f2-g3': 'd4-e2',
  'c3-g3,h2-g3': 'd4-e2',
  'c3-g3,g5-g3,d4-e2,g1-h1': 'e2-g3',
  'c3-g3,f2-g3,d4-e2,g1-h1': 'f8-f1',
};

/* High-craft classic Staunton SVG vector pieces (antique ivory boxwood vs satin ebonized rosewood) */
function StauntonPiece({ piece }) {
  const isW = piece === piece.toUpperCase();
  const t = piece.toLowerCase();
  const fill = isW ? 'url(#stIvory)' : 'url(#stEbony)';
  const stroke = isW ? '#3d2c1b' : '#d6b676';
  const sw = isW ? '1.35' : '1.05';
  const detail = isW ? '#5c4228' : '#e8c980';

  return (
    <svg viewBox="0 0 45 45" className="chess-piece-svg" aria-hidden="true">
      <g fill={fill} stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
        {t === 'p' && (
          <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
        )}
        {t === 'r' && (
          <>
            <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
            <path d="M34 14l-3 3H14l-3-3" />
            <path d="M31 17v12.5H14V17" />
            <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
            <path d="M11 14h23" fill="none" stroke={detail} strokeWidth="0.9" />
          </>
        )}
        {t === 'n' && (
          <>
            <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
            <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-1-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3" />
            <circle cx="9.5" cy="25.5" r="0.8" fill={detail} stroke="none" />
            <path d="M15 15.5a0.5 1.5 0 1 1-1 0" fill={detail} stroke="none" transform="rotate(30 14.5 15.5)" />
            <path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75s2.75 10.56 2.25 20.25l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34s-5.79-6.64-9.19-7.16z" fill={detail} stroke="none" opacity="0.28" />
          </>
        )}
        {t === 'b' && (
          <>
            <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z" />
            <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
            <circle cx="22.5" cy="8" r="2.5" />
            <path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none" stroke={detail} strokeWidth="1.2" />
          </>
        )}
        {t === 'q' && (
          <>
            <circle cx="6" cy="12" r="2" />
            <circle cx="14" cy="9" r="2" />
            <circle cx="22.5" cy="8" r="2" />
            <circle cx="31" cy="9" r="2" />
            <circle cx="39" cy="12" r="2" />
            <path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12z" />
            <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 0.5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
            <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke={detail} strokeWidth="1.1" />
          </>
        )}
        {t === 'k' && (
          <>
            <path d="M22.5 11.63V6M20 8h5" fill="none" strokeWidth="1.8" />
            <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
            <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
            <path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" fill="none" stroke={detail} strokeWidth="1.1" />
          </>
        )}
      </g>
    </svg>
  );
}

export default function InteractiveChess({ onClose }) {
  const [game, setGame] = useState(() => parseFen(INITIAL_FEN));
  const [selected, setSelected] = useState(null);
  const [lastMove, setLastMove] = useState(INITIAL_HIGHLIGHTS);
  const [history, setHistory] = useState([]);
  const [moveKeys, setMoveKeys] = useState([]);
  const [hint, setHint] = useState(null);
  const [statusNote, setStatusNote] = useState('');
  const [wrongFlash, setWrongFlash] = useState(false);
  const [solvedStory, setSolvedStory] = useState(false);
  const [thinking, setThinking] = useState(false);
  const timerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const gameStatus = useMemo(() => getGameStatus(game), [game]);

  const legalTargets = useMemo(() => {
    if (!selected || game.turn !== 'b' || thinking) return new Map();
    const list = getLegalMovesForSquare(game, selected);
    return new Map(list.map((m) => [m.to, m]));
  }, [game, selected, thinking]);

  const checkedSquare = useMemo(() => {
    if (gameStatus !== 'check' && gameStatus !== 'checkmate') return null;
    const k = game.turn === 'w' ? 'K' : 'k';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (game.board[r][c] === k) return rcToSq(r, c);
      }
    }
    return null;
  }, [game, gameStatus]);

  const queueWhiteReply = useCallback((nextState, nextKeys, nextHistory) => {
    setThinking(true);
    timerRef.current = window.setTimeout(() => {
      const reply = pickWhiteReply(nextState, nextKeys);
      setThinking(false);
      if (!reply) return;
      const wKey = `${reply.move.from}-${reply.move.to}`;
      const updatedKeys = [...nextKeys, wKey];
      setGame(reply.state);
      setLastMove([reply.move.from, reply.move.to]);
      setMoveKeys(updatedKeys);
      setHistory([...nextHistory, { state: nextState, lastMove: [reply.move.from, reply.move.to], san: reply.san, key: wKey, status: reply.status }]);
      if (reply.status === 'checkmate') {
        setStatusNote(`Checkmate · ${reply.san}`);
      } else if (reply.note) {
        setStatusNote(`White played ${reply.san} · ${reply.note}`);
      } else {
        setStatusNote(`White played ${reply.san}`);
      }
    }, 440);
  }, []);

  const playBlackMove = useCallback((from, to) => {
    const res = applyMove(game, from, to);
    if (!res) return;
    window.clearTimeout(timerRef.current);
    const mvKey = `${from}-${to}`;
    const histKey = moveKeys.join(',');
    const expectedBest = REQUIRED_GOLD_MOVES[histKey];

    // If the player plays anything other than the Gold Coin Game winning move, nudge & revert cleanly!
    if (expectedBest && mvKey !== expectedBest) {
      const prevGame = game;
      const prevLast = lastMove;
      setGame(res.state);
      setLastMove([from, to]);
      setSelected(null);
      setHint(null);
      setWrongFlash(true);
      setStatusNote(`Try again — a stronger move exists than ${res.san}!`);
      setThinking(true);
      timerRef.current = window.setTimeout(() => {
        setGame(prevGame);
        setLastMove(prevLast);
        setWrongFlash(false);
        setThinking(false);
      }, 950);
      return;
    }

    const nextKeys = [...moveKeys, mvKey];
    const snap = { state: game, lastMove, moveKeys, san: res.san, key: mvKey, status: res.status };
    const nextHistory = [...history, snap];

    setGame(res.state);
    setSelected(null);
    setHint(null);
    setWrongFlash(false);
    setLastMove([from, to]);
    setMoveKeys(nextKeys);
    setHistory(nextHistory);

    if (moveKeys.length === 0 && mvKey === 'c3-g3') {
      setSolvedStory(true);
      setStatusNote('23... Qg3!! — You found the winning idea!');
    } else if (res.status === 'checkmate') {
      setSolvedStory(true);
      setStatusNote(`Checkmate! ${res.san}`);
      return;
    } else if (res.status === 'stalemate') {
      setStatusNote('Stalemate');
      return;
    } else if (res.san === 'Ne2+') {
      setStatusNote('24... Ne2+ — Royal fork!');
    } else if (res.san === 'Nxg3+') {
      setStatusNote('25... Nxg3+ — Double pin!');
    } else {
      setStatusNote(res.san);
    }

    queueWhiteReply(res.state, nextKeys, nextHistory);
  }, [game, history, lastMove, moveKeys, queueWhiteReply]);

  const handleSquareClick = (sq, piece) => {
    if (thinking || gameStatus === 'checkmate' || gameStatus === 'stalemate') return;
    if (game.turn !== 'b') return;

    if (selected && legalTargets.has(sq)) {
      playBlackMove(selected, sq);
      return;
    }
    if (piece && pieceColor(piece) === 'b') {
      setSelected((cur) => (cur === sq ? null : sq));
      return;
    }
    setSelected(null);
  };

  const handleUndo = () => {
    window.clearTimeout(timerRef.current);
    setThinking(false);
    setWrongFlash(false);
    setSelected(null);
    setHint(null);
    if (!history.length) return;
    let idx = history.length - 1;
    while (idx > 0 && history[idx].state.turn !== 'b') idx--;
    const target = history[idx];
    setGame(target.state);
    setMoveKeys(target.moveKeys || []);
    setLastMove(idx === 0 ? INITIAL_HIGHLIGHTS : history[idx - 1].lastMove);
    setHistory(history.slice(0, idx));
    if (idx === 0) setSolvedStory(false);
    setStatusNote('');
  };

  const handleReset = () => {
    window.clearTimeout(timerRef.current);
    setThinking(false);
    setWrongFlash(false);
    setGame(parseFen(INITIAL_FEN));
    setSelected(null);
    setHint(null);
    setSolvedStory(false);
    setLastMove(INITIAL_HIGHLIGHTS);
    setHistory([]);
    setMoveKeys([]);
    setStatusNote('');
  };

  const handleHint = () => {
    if (thinking || game.turn !== 'b' || gameStatus === 'checkmate') return;
    const h = HINT_BY_HISTORY[moveKeys.join(',')];
    if (h) {
      setHint(h);
      setSelected(h.from);
      setStatusNote(`Hint: ${h.label}`);
    } else {
      setStatusNote('Find the strongest forcing move');
    }
  };

  const tryHistoricLine = (whiteTo) => {
    window.clearTimeout(timerRef.current);
    setThinking(false);
    setWrongFlash(false);
    const s0 = parseFen(INITIAL_FEN);
    const b1 = applyMove(s0, 'c3', 'g3');
    const wFrom = whiteTo === 'f2-g3' ? 'f2' : whiteTo === 'h2-g3' ? 'h2' : 'g5';
    const w1 = applyMove(b1.state, wFrom, 'g3');
    if (!w1) return;
    const keys = ['c3-g3', `${wFrom}-g3`];
    setGame(w1.state);
    setSelected(null);
    setHint(null);
    setSolvedStory(true);
    setLastMove([wFrom, 'g3']);
    setMoveKeys(keys);
    setHistory([
      { state: s0, lastMove: INITIAL_HIGHLIGHTS, moveKeys: [], san: 'Qg3', key: 'c3-g3', status: 'playing' },
      { state: b1.state, lastMove: ['c3', 'g3'], moveKeys: ['c3-g3'], san: w1.san, key: `${wFrom}-g3`, status: w1.status },
    ]);
    setStatusNote(`24. ${w1.san} — find Black’s refutation`);
  };

  const showBranches = moveKeys[0] === 'c3-g3' && moveKeys.length <= 2;

  return (
    <div className={`chess-card ${wrongFlash ? 'is-wrong' : ''} ${solvedStory ? 'has-story' : ''}`}>
      <div className="chess-prompt-bar">
        <span className="chess-prompt-txt">
          <i className={`chess-turn-dot ${game.turn === 'b' ? 'is-b' : 'is-w'}`} />
          <span>{statusNote || 'Can you find the best move here?'}</span>
        </span>
        {onClose && (
          <button type="button" className="chess-close-btn" onClick={onClose} aria-label="Close chessboard">
            CLOSE ×
          </button>
        )}
      </div>

      <div className="chess-frame">
        <svg width="0" height="0" className="chess-defs" aria-hidden="true">
          <defs>
            <linearGradient id="stIvory" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff8e8" />
              <stop offset="48%" stopColor="#ecd8b1" />
              <stop offset="100%" stopColor="#c4a36e" />
            </linearGradient>
            <linearGradient id="stEbony" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3c3430" />
              <stop offset="46%" stopColor="#1b1615" />
              <stop offset="100%" stopColor="#0a0808" />
            </linearGradient>
          </defs>
        </svg>

        <div className="chess-board" role="grid" aria-label="Interactive chessboard — Black to move">
          {BLACK_VIEW_RANKS.map((r, rowIdx) =>
            BLACK_VIEW_FILES.map((c, colIdx) => {
              const sq = rcToSq(r, c);
              const piece = game.board[r][c];
              const isLight = isLightSquare(r, c);
              const isLast = lastMove.includes(sq);
              const isSel = selected === sq;
              const isHint = hint && (hint.from === sq || hint.to === sq);
              const target = legalTargets.get(sq);
              const isCheck = checkedSquare === sq;
              const showRank = colIdx === 0;
              const showFile = rowIdx === 7;

              return (
                <button
                  key={sq}
                  type="button"
                  role="gridcell"
                  aria-label={`${sq}${piece ? ` ${piece === piece.toUpperCase() ? 'White' : 'Black'} ${piece}` : ''}`}
                  className={[
                    'chess-sq',
                    isLight ? 'is-light' : 'is-dark',
                    isLast ? 'is-last' : '',
                    isSel ? 'is-sel' : '',
                    isHint ? 'is-hint' : '',
                    isCheck ? 'is-check' : '',
                  ].filter(Boolean).join(' ')}
                  onClick={() => handleSquareClick(sq, piece)}
                >
                  {showRank && <span className="chess-coord chess-coord--rank">{r + 1}</span>}
                  {showFile && <span className="chess-coord chess-coord--file">{FILES[c]}</span>}
                  {target && !piece && <span className="chess-dot" aria-hidden="true" />}
                  {target && piece && <span className="chess-ring" aria-hidden="true" />}
                  {piece && <StauntonPiece piece={piece} />}
                </button>
              );
            })
          )}
        </div>
      </div>

      {solvedStory && (
        <div className="chess-story" role="status">
          <div className="chess-story__title">The Gold Coin Game · S. Levitsky vs. F. Marshall</div>
          <p className="chess-story__body">
            Breslau, July 20, 1912. After <strong>23… Qg3!!</strong>, spectators reportedly showered the board with gold coins — every capture loses (<strong>24. hxg3 Ne2#</strong>, <strong>24. fxg3 Ne2+ 25. Kh1 Rxf1#</strong>, or <strong>24. Qxg3 Ne2+ 25. Kh1 Nxg3+</strong>).
          </p>
        </div>
      )}

      <div className="chess-bar">
        <div className="chess-actions">
          {showBranches && (
            <div className="chess-branches">
              {[['g5-g3', 'Qxg3'], ['f2-g3', 'fxg3'], ['h2-g3', 'hxg3']].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  className={`chess-ctrl-btn chess-ctrl-btn--mini ${moveKeys[1] === k ? 'is-active' : ''}`}
                  onClick={() => tryHistoricLine(k)}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}
          <button type="button" className="chess-ctrl-btn" onClick={handleHint} disabled={game.turn !== 'b' || gameStatus === 'checkmate'}>
            HINT
          </button>
          <button type="button" className="chess-ctrl-btn" onClick={handleUndo} disabled={!history.length}>
            UNDO
          </button>
          <button type="button" className="chess-ctrl-btn" onClick={handleReset} disabled={!history.length && !selected}>
            RESET
          </button>
        </div>
      </div>
    </div>
  );
}
