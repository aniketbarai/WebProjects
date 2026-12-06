import { useCallback, useEffect, useRef, useState } from 'react';

const GAMES = [
  { id: 'memory', num: '01', label: 'Memory Match', blurb: 'Flip cards to pair all 8 dev glyphs in the fewest moves.' },
  { id: 'slide', num: '02', label: '8-Puzzle Slide', blurb: 'Slide tiles into 01–08 order. Supports tap, click, or arrow keys.' },
  { id: 'pattern', num: '03', label: 'Pattern Lock', blurb: 'Watch the glowing sequence and replay it from memory.' },
];

/* Safe localStorage helper */
function readBest(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? num : null;
  } catch {
    return null;
  }
}

function writeBest(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch { /* Ignore storage quota / privacy mode */ }
}

/* ==========================================================================
   GAME 1: MEMORY MATCH (4x4 3D flip card puzzle)
   ========================================================================== */
const MEMORY_PAIRS = [
  { id: 'code', label: 'Code', mark: '</>', color: '#ff4d00' },
  { id: 'react', label: 'React', mark: '⚛', color: '#0ea5e9' },
  { id: 'js', label: 'JS', mark: 'JS', color: '#eab308' },
  { id: 'node', label: 'Node', mark: '⬢', color: '#22c55e' },
  { id: 'db', label: 'DB', mark: '⛁', color: '#10b981' },
  { id: 'ai', label: 'AI', mark: '✦', color: '#a855f7' },
  { id: 'git', label: 'Git', mark: '⎇', color: '#f43f5e' },
  { id: 'py', label: 'Py', mark: 'PY', color: '#3b82f6' },
];

function createShuffledDeck() {
  const deck = [...MEMORY_PAIRS, ...MEMORY_PAIRS].map((item, idx) => ({
    ...item,
    uid: `${item.id}-${idx}`,
  }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function formatClock(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function MemoryMatchGame() {
  const [deck, setDeck] = useState(createShuffledDeck);
  const [flipped, setFlipped] = useState([]); // array of uids (max 2)
  const [matched, setMatched] = useState(() => new Set());
  const [wrong, setWrong] = useState([]);
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [best, setBest] = useState(() => (typeof window !== 'undefined' ? readBest('ab-game-mem-best') : null));
  const timerRef = useRef(null);
  const mismatchRef = useRef(null);

  const won = matched.size === MEMORY_PAIRS.length;

  useEffect(() => {
    if (!running || won) return undefined;
    timerRef.current = window.setInterval(() => setElapsed(t => t + 1), 1000);
    return () => clearInterval(timerRef.current);
  }, [running, won]);

  useEffect(() => () => {
    clearInterval(timerRef.current);
    clearTimeout(mismatchRef.current);
  }, []);

  const reset = useCallback(() => {
    clearTimeout(mismatchRef.current);
    clearInterval(timerRef.current);
    setDeck(createShuffledDeck());
    setFlipped([]);
    setMatched(new Set());
    setWrong([]);
    setMoves(0);
    setStreak(0);
    setElapsed(0);
    setRunning(false);
  }, []);

  function flipCard(card) {
    if (won || wrong.length > 0) return;
    if (matched.has(card.id) || flipped.includes(card.uid) || flipped.length >= 2) return;
    if (!running) setRunning(true);

    const nextFlipped = [...flipped, card.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const first = deck.find(c => c.uid === nextFlipped[0]);
      if (first && first.id === card.id) {
        const nextMatched = new Set(matched);
        nextMatched.add(card.id);
        setMatched(nextMatched);
        setStreak(s => s + 1);
        setFlipped([]);
        if (nextMatched.size === MEMORY_PAIRS.length) {
          setRunning(false);
          if (best === null || nextMoves < best) {
            setBest(nextMoves);
            writeBest('ab-game-mem-best', nextMoves);
          }
        }
      } else {
        setStreak(0);
        setWrong(nextFlipped);
        mismatchRef.current = window.setTimeout(() => {
          setFlipped([]);
          setWrong([]);
        }, 620);
      }
    }
  }

  const stars = moves <= 12 ? '★★★' : moves <= 18 ? '★★☆' : '★☆☆';

  return (
    <div className="arcade-stage">
      <div className="arcade-hud eyebrow">
        <div className="arcade-stat"><span>MOVES</span><strong>{moves}</strong></div>
        <div className="arcade-stat"><span>PAIRS</span><strong>{matched.size}/{MEMORY_PAIRS.length}</strong></div>
        <div className="arcade-stat"><span>TIME</span><strong>{formatClock(elapsed)}</strong></div>
        <div className="arcade-stat"><span>BEST</span><strong>{best ?? '—'}</strong></div>
        {streak >= 2 && !won && <span className="arcade-badge">{streak}× STREAK</span>}
        <button type="button" className="arcade-reset eyebrow" onClick={reset}>
          RESTART ↻
        </button>
      </div>

      <div className="mem-grid" role="grid" aria-label="4 by 4 memory match puzzle">
        {deck.map(card => {
          const isMatched = matched.has(card.id);
          const isUp = isMatched || flipped.includes(card.uid);
          const isWrong = wrong.includes(card.uid);
          return (
            <button
              key={card.uid}
              type="button"
              className={`mem-card${isUp ? ' is-flipped' : ''}${isMatched ? ' is-matched' : ''}${isWrong ? ' is-wrong' : ''}`}
              style={{ '--card-tint': card.color }}
              onClick={() => flipCard(card)}
              aria-pressed={isUp}
              aria-label={isUp ? `${card.label} card${isMatched ? ', matched' : ''}` : 'Hidden card'}
            >
              <span className="mem-card__inner">
                <span className="mem-card__face mem-card__back" aria-hidden="true">
                  <span className="mem-card__dot" />
                </span>
                <span className="mem-card__face mem-card__front" aria-hidden="true">
                  <strong className="font-display">{card.mark}</strong>
                  <small className="eyebrow">{card.label}</small>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {won && (
        <div className="arcade-win" role="status" aria-live="polite">
          <span className="arcade-win__stars" aria-hidden="true">{stars}</span>
          <p className="font-display">
            Cleared in <strong>{moves}</strong> moves ({formatClock(elapsed)})!
          </p>
          <button type="button" className="arcade-win__btn eyebrow" onClick={reset}>
            PLAY AGAIN ↻
          </button>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   GAME 2: 8-PUZZLE SLIDE (3x3 guaranteed-solvable sliding tile puzzle)
   ========================================================================== */
const SOLVED_BOARD = [1, 2, 3, 4, 5, 6, 7, 8, 0];

function getNeighbors(zeroIdx) {
  const row = Math.floor(zeroIdx / 3);
  const col = zeroIdx % 3;
  const list = [];
  if (row > 0) list.push(zeroIdx - 3);
  if (row < 2) list.push(zeroIdx + 3);
  if (col > 0) list.push(zeroIdx - 1);
  if (col < 2) list.push(zeroIdx + 1);
  return list;
}

function isBoardSolved(board) {
  return board.every((val, i) => val === SOLVED_BOARD[i]);
}

// Shuffle strictly via legal blank swaps so every single board is 100% solvable.
function createSolvableBoard(steps = 56) {
  const board = [...SOLVED_BOARD];
  let zero = 8;
  let prev = -1;
  for (let i = 0; i < steps; i++) {
    const options = getNeighbors(zero).filter(n => n !== prev);
    const pick = options[Math.floor(Math.random() * options.length)];
    [board[zero], board[pick]] = [board[pick], board[zero]];
    prev = zero;
    zero = pick;
  }
  if (isBoardSolved(board)) {
    [board[8], board[7]] = [board[7], board[8]];
    [board[7], board[4]] = [board[4], board[7]];
  }
  return board;
}

function SlidePuzzleGame() {
  const [board, setBoard] = useState(() => createSolvableBoard(48));
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState(() => (typeof window !== 'undefined' ? readBest('ab-game-slide-best') : null));

  const won = moves > 0 && isBoardSolved(board);
  const inPlace = board.reduce((acc, v, i) => (v !== 0 && v === i + 1 ? acc + 1 : acc), 0);

  const shuffle = useCallback(() => {
    setBoard(createSolvableBoard(52));
    setMoves(0);
  }, []);

  const moveIndex = useCallback((tileIdx) => {
    setBoard(current => {
      if (isBoardSolved(current)) return current;
      const zero = current.indexOf(0);
      if (!getNeighbors(zero).includes(tileIdx)) return current;
      const next = [...current];
      [next[zero], next[tileIdx]] = [next[tileIdx], next[zero]];
      setMoves(m => {
        const nextM = m + 1;
        if (isBoardSolved(next)) {
          setBest(prevBest => {
            if (prevBest === null || nextM < prevBest) {
              writeBest('ab-game-slide-best', nextM);
              return nextM;
            }
            return prevBest;
          });
        }
        return nextM;
      });
      return next;
    });
  }, []);

  function handleKeyDown(event) {
    const zero = board.indexOf(0);
    const row = Math.floor(zero / 3);
    const col = zero % 3;
    let target = -1;
    // Arrow pushes a tile into the blank space in the pressed direction.
    if (event.key === 'ArrowUp' && row < 2) target = zero + 3;
    else if (event.key === 'ArrowDown' && row > 0) target = zero - 3;
    else if (event.key === 'ArrowLeft' && col < 2) target = zero + 1;
    else if (event.key === 'ArrowRight' && col > 0) target = zero - 1;
    if (target >= 0) {
      event.preventDefault();
      moveIndex(target);
    }
  }

  return (
    <div className="arcade-stage">
      <div className="arcade-hud eyebrow">
        <div className="arcade-stat"><span>MOVES</span><strong>{moves}</strong></div>
        <div className="arcade-stat"><span>SOLVED</span><strong>{inPlace}/8</strong></div>
        <div className="arcade-stat"><span>BEST</span><strong>{best ?? '—'}</strong></div>
        <button type="button" className="arcade-reset eyebrow" onClick={shuffle}>
          SHUFFLE ↻
        </button>
      </div>

      <div
        className="slide-grid"
        role="grid"
        tabIndex={0}
        aria-label="3 by 3 sliding tile puzzle. Tap a tile next to the empty space or use arrow keys."
        onKeyDown={handleKeyDown}
      >
        {board.map((value, idx) => {
          if (value === 0) {
            return <div key="blank" className="slide-slot" aria-hidden="true" />;
          }
          const zero = board.indexOf(0);
          const movable = getNeighbors(zero).includes(idx) && !won;
          const correct = value === idx + 1;
          return (
            <button
              key={value}
              type="button"
              className={`slide-tile font-display${movable ? ' is-movable' : ''}${correct ? ' is-correct' : ''}`}
              onClick={() => moveIndex(idx)}
              aria-label={`Tile ${value}${correct ? ', in right position' : ''}${movable ? ', movable' : ''}`}
            >
              <span className="slide-tile__num">0{value}</span>
              {correct && <i className="slide-tile__dot" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {won ? (
        <div className="arcade-win" role="status" aria-live="polite">
          <span className="arcade-win__stars" aria-hidden="true">✦</span>
          <p className="font-display">Puzzle solved in <strong>{moves}</strong> moves!</p>
          <button type="button" className="arcade-win__btn eyebrow" onClick={shuffle}>
            NEW BOARD ↻
          </button>
        </div>
      ) : (
        <p className="arcade-tip eyebrow">GREEN DOT = RIGHT POSITION · USE TAP OR ARROW KEYS</p>
      )}
    </div>
  );
}

/* ==========================================================================
   GAME 3: PATTERN LOCK (3x3 neural sequence memory game)
   ========================================================================== */
const PAD_TONES = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3, 784.0];

function playTone(index, enabled) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = playTone.ctx || (playTone.ctx = new AudioCtx());
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = PAD_TONES[index] || 440;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch { /* Ignore unsupported Web Audio */ }
}

function PatternLockGame() {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'watching' | 'input' | 'clear' | 'over'
  const [sequence, setSequence] = useState([]);
  const [step, setStep] = useState(0);
  const [litPad, setLitPad] = useState(-1);
  const [errorPad, setErrorPad] = useState(-1);
  const [soundOn, setSoundOn] = useState(false);
  const [best, setBest] = useState(() => (typeof window !== 'undefined' ? readBest('ab-game-pat-best') : null));
  const timersRef = useRef([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const playSequence = useCallback((seq, withSound) => {
    clearTimers();
    setPhase('watching');
    setStep(0);
    setErrorPad(-1);
    const speed = Math.max(290, 520 - seq.length * 18);
    seq.forEach((pad, idx) => {
      const onTimer = window.setTimeout(() => {
        setLitPad(pad);
        playTone(pad, withSound);
      }, 360 + idx * (speed + 140));
      const offTimer = window.setTimeout(() => {
        setLitPad(-1);
      }, 360 + idx * (speed + 140) + speed);
      timersRef.current.push(onTimer, offTimer);
    });
    const doneTimer = window.setTimeout(() => {
      setLitPad(-1);
      setPhase('input');
    }, 360 + seq.length * (speed + 140) + 60);
    timersRef.current.push(doneTimer);
  }, [clearTimers]);

  const startGame = useCallback(() => {
    const first = [Math.floor(Math.random() * 9)];
    setSequence(first);
    playSequence(first, soundOn);
  }, [playSequence, soundOn]);

  function pressPad(pad) {
    if (phase !== 'input') return;
    setLitPad(pad);
    playTone(pad, soundOn);
    const offTimer = window.setTimeout(() => setLitPad(cur => (cur === pad ? -1 : cur)), 210);
    timersRef.current.push(offTimer);

    if (pad !== sequence[step]) {
      setErrorPad(pad);
      setPhase('over');
      const cleared = sequence.length - 1;
      if (cleared > 0 && (best === null || cleared > best)) {
        setBest(cleared);
        writeBest('ab-game-pat-best', cleared);
      }
      return;
    }

    const nextStep = step + 1;
    if (nextStep === sequence.length) {
      const level = sequence.length;
      if (best === null || level > best) {
        setBest(level);
        writeBest('ab-game-pat-best', level);
      }
      setPhase('clear');
      const nextSeq = [...sequence, Math.floor(Math.random() * 9)];
      setSequence(nextSeq);
      const nextTimer = window.setTimeout(() => playSequence(nextSeq, soundOn), 680);
      timersRef.current.push(nextTimer);
    } else {
      setStep(nextStep);
    }
  }

  const statusText =
    phase === 'idle' ? 'PRESS START TO BEGIN' :
    phase === 'watching' ? 'WATCH THE PATTERN…' :
    phase === 'input' ? `YOUR TURN (${step}/${sequence.length})` :
    phase === 'clear' ? 'ROUND CLEAR! ✦' :
    `MISSED AT ROUND ${sequence.length}`;

  return (
    <div className="arcade-stage">
      <div className="arcade-hud eyebrow">
        <div className="arcade-stat"><span>ROUND</span><strong>{sequence.length || 0}</strong></div>
        <div className="arcade-stat"><span>BEST</span><strong>{best ?? '—'}</strong></div>
        <button
          type="button"
          className={`arcade-reset eyebrow${soundOn ? ' is-on' : ''}`}
          aria-pressed={soundOn}
          onClick={() => setSoundOn(s => !s)}
        >
          {soundOn ? 'SFX ON ♪' : 'SFX OFF'}
        </button>
        <button type="button" className="arcade-reset arcade-reset--accent eyebrow" onClick={startGame}>
          {phase === 'idle' ? 'START ▶' : 'RETRY ↻'}
        </button>
      </div>

      <div className={`pat-grid${phase === 'watching' ? ' is-locked' : ''}`} role="group" aria-label="3 by 3 pattern lock pads">
        {Array.from({ length: 9 }, (_, pad) => (
          <button
            key={pad}
            type="button"
            className={`pat-pad eyebrow${litPad === pad ? ' is-lit' : ''}${errorPad === pad ? ' is-error' : ''}`}
            onClick={() => pressPad(pad)}
            disabled={phase !== 'input'}
            aria-label={`Pad ${pad + 1}`}
          >
            <span>0{pad + 1}</span>
          </button>
        ))}
      </div>

      <p className={`arcade-tip eyebrow${phase === 'clear' ? ' is-good' : phase === 'over' ? ' is-bad' : ''}`} role="status" aria-live="polite">
        {statusText}
      </p>
    </div>
  );
}

/* ==========================================================================
   MAIN PUZZLE ARCADE SHELL (replaces the old "How I ship a product" card)
   ========================================================================== */
export default function PuzzleArcade() {
  const [activeGame, setActiveGame] = useState('memory');
  const current = GAMES.find(g => g.id === activeGame) || GAMES[0];

  return (
    <section className="arcade" aria-labelledby="arcade-title" data-reveal>
      <div className="arcade__head">
        <div>
          <span className="eyebrow arcade__eyebrow">
            <i aria-hidden="true" /> PLAYGROUND · MINI GAMES
          </span>
          <h3 id="arcade-title" className="arcade__title font-display">
            Take a quick <em className="font-serif">brain break.</em>
          </h3>
          <p className="arcade__blurb">{current.blurb}</p>
        </div>

        <div className="arcade__tabs" role="tablist" aria-label="Choose a mini puzzle game">
          {GAMES.map(game => {
            const active = game.id === activeGame;
            return (
              <button
                key={game.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`arcade__tab eyebrow${active ? ' is-active' : ''}`}
                onClick={() => setActiveGame(game.id)}
              >
                <span>{game.num}</span> {game.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="arcade__body">
        {activeGame === 'memory' && <MemoryMatchGame />}
        {activeGame === 'slide' && <SlidePuzzleGame />}
        {activeGame === 'pattern' && <PatternLockGame />}
      </div>
    </section>
  );
}
