import confetti from 'canvas-confetti';
import { useEffect, useReducer, useRef, useState, type CSSProperties } from 'react';
import { useAppDispatch, useAppSelector, useReducedMotionPreference } from '../../app/hooks';
import { popGame } from '../../data/games';
import { balloonsPopped } from '../../features/games/gamesSlice';
import { GameResult } from './GameResult';
import { pick } from './pick';
import { Balloon } from './sprites';

const HUES = ['#8f6acb', '#d9569a', '#e0a43a', '#5b8fd6', '#4fa58a', '#e2725b'];
const GOLD = '#f0c04f';
/** Everything is measured in percent of the arena, so the game is the same on every screen. */
const TOP = -16;
const BOTTOM = 116;
const MOST_AT_ONCE = 8;
/** Blasts this close together (in seconds) count as a streak. */
const STREAK = 0.9;
const SHARDS = Array.from({ length: 10 }, (_, i) => i * 36);

interface Floating {
  id: number;
  hue: string;
  x: number;
  y: number;
  speed: number;
  size: number;
  sway: number;
}

interface Burst {
  id: number;
  hue: string;
  x: number;
  y: number;
  word: string;
}

const newGame = () => ({
  clock: 0,
  popped: 0,
  hits: 0,
  streak: 0,
  lastPop: -9,
  balloons: [] as Floating[],
  bursts: [] as Burst[],
  untilNext: 0,
  nextId: 0,
  remark: '',
});

export default function PopPopHooray() {
  const dispatch = useAppDispatch();
  const still = useReducedMotionPreference();
  const best = useAppSelector((s) => s.games.bestPopSeconds);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'boss' | 'boom' | 'over'>('ready');
  const [seconds, setSeconds] = useState(0);
  const game = useRef(newGame());
  const canvas = useRef<HTMLCanvasElement>(null);
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const active = phase === 'playing' || phase === 'boss';

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      const g = game.current;
      g.clock += delta;
      const fleeing = phase === 'boss';

      g.untilNext -= delta;
      if (!fleeing && g.untilNext <= 0 && g.balloons.length < MOST_AT_ONCE) {
        // Never right above the previous one, so two balloons do not hide each other.
        const previous = g.balloons.at(-1)?.x ?? 50;
        let x = previous;
        while (Math.abs(x - previous) < 18) x = 11 + Math.random() * 78;
        g.balloons.push({
          id: g.nextId++,
          hue: pick(HUES, g.balloons.at(-1)?.hue),
          x,
          y: BOTTOM,
          speed: 24 + (g.popped / popGame.goal) * 16 + Math.random() * 10,
          size: 0.85 + Math.random() * 0.35,
          sway: Math.random() * 6,
        });
        g.untilNext = 0.5;
      }

      g.balloons = g.balloons.filter((b) => {
        b.y -= b.speed * delta * (fleeing ? 4 : 1);
        if (b.y > TOP) return true;
        if (!fleeing) g.remark = pick(popGame.escaped, g.remark);
        return false;
      });
      redraw();
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [active, phase]);

  const pop = (id: number) => {
    const g = game.current;
    const balloon = g.balloons.find((b) => b.id === id);
    if (phase !== 'playing' || !balloon || g.popped >= popGame.goal) return;
    g.balloons = g.balloons.filter((b) => b !== balloon);
    g.popped += 1;
    g.streak = g.clock - g.lastPop < STREAK ? g.streak + 1 : 1;
    g.lastPop = g.clock;
    const word = g.streak > 2 ? `${g.streak} in a row!` : pick(popGame.bursts);
    // Only the newest few stay in the page; the older ones have already faded.
    g.bursts = [...g.bursts.slice(-5), { id: balloon.id, hue: balloon.hue, x: balloon.x, y: balloon.y, word }];
    // A new joke on every blast would be too quick to read.
    if (g.popped % 3 === 1) g.remark = pick(popGame.remarks, g.remark);
    if (g.popped >= popGame.goal) {
      g.remark = popGame.boss[0]!;
      setPhase('boss');
    }
    redraw();
  };

  const hitBoss = () => {
    const g = game.current;
    if (phase !== 'boss' || g.hits >= popGame.boss.length) return;
    g.hits += 1;
    if (g.hits < popGame.boss.length) {
      g.remark = popGame.boss[g.hits]!;
      redraw();
      return;
    }
    const time = Math.round(g.clock * 10) / 10;
    setSeconds(time);
    dispatch(balloonsPopped(time));
    setPhase('boom');
  };

  // The space bar blasts whichever balloon is closest to getting away.
  const blastNext = useRef(() => {});
  blastNext.current = () => {
    if (phase === 'boss') hitBoss();
    const next = game.current.balloons.filter((b) => b.y < 96).sort((a, b) => a.y - b.y)[0];
    if (next) pop(next.id);
  };
  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      const onOtherButton = (event.target as Element | null)?.closest?.('.game-dialog__header');
      if (event.key !== ' ' || onOtherButton) return;
      event.preventDefault();
      if (!event.repeat) blastNext.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  useEffect(() => {
    if (phase !== 'boom') return;
    const timer = setTimeout(() => setPhase('over'), 1000);
    return () => clearTimeout(timer);
  }, [phase]);

  // The dialog sits above the whole page, so its confetti needs a canvas inside it.
  const celebrating = phase === 'boom' || phase === 'over';
  useEffect(() => {
    if (!celebrating || still || !canvas.current) return;
    const fire = confetti.create(canvas.current, { resize: true });
    const colors = ['#8f6acb', '#d9569a', '#f0c04f', '#5b8fd6', '#fff9f3'];
    const throwFrom = (x: number, angle: number, particleCount: number) =>
      void fire({ colors, particleCount, angle, spread: 75, startVelocity: 38, origin: { x, y: 0.9 }, ticks: 240, scalar: 0.95 });
    void fire({ colors, particleCount: 130, spread: 360, startVelocity: 34, origin: { x: 0.5, y: 0.5 }, ticks: 240 });
    const timers = [1100, 1900, 2900].map((wait, i) =>
      setTimeout(() => {
        if (i !== 1) throwFrom(0.05, 65, 55);
        if (i !== 0) throwFrom(0.95, 115, 55);
      }, wait),
    );
    return () => {
      timers.forEach(clearTimeout);
      fire.reset();
    };
  }, [celebrating, still]);

  const start = () => {
    game.current = newGame();
    setPhase('playing');
  };

  const g = game.current;
  const fear = g.hits / popGame.boss.length;
  return (
    <div className="game">
      {active && (
        <div className="game__bar">
          <span>
            Blasted <b>{g.popped}</b> of {popGame.goal}
          </span>
          <span>
            Time <b>{Math.floor(g.clock)}</b>
          </span>
        </div>
      )}
      <div className={`arena pop${phase === 'over' ? ' pop--over' : ''}`} data-playing={active}>
        {phase === 'ready' && (
          <div className="game__start">
            <p className="game__intro">{popGame.intro}</p>
            <p className="game__hint">Tap or click the balloons, or press the space bar.</p>
            <button type="button" className="button button--main" onClick={start}>
              Start blasting
            </button>
          </div>
        )}
        {active && (
          <>
            <p className="pop__remark" aria-live="polite">
              {g.remark}
            </p>
            {g.balloons.map((b) => (
              <button
                key={b.id}
                type="button"
                tabIndex={-1}
                className="pop__balloon"
                aria-label="Balloon"
                style={{
                  left: `${b.x + (still ? 0 : Math.sin(g.clock * 1.7 + b.sway) * 2.5)}%`,
                  top: `${b.y}%`,
                  scale: b.size,
                }}
                // Reacts on the press itself, because the balloon has moved on by the time a click is complete.
                onPointerDown={() => pop(b.id)}
                onClick={() => pop(b.id)}
              >
                <Balloon hue={b.hue} mood={b.y < 30 ? 'smug' : g.popped > popGame.goal * 0.6 ? 'worried' : 'smug'} />
              </button>
            ))}
            {g.bursts.map((burst) => (
              <span
                key={burst.id}
                className="pop__burst"
                aria-hidden="true"
                style={{ left: `${burst.x}%`, top: `${burst.y}%`, '--hue': burst.hue, '--x': burst.x } as CSSProperties}
              >
                {SHARDS.map((angle, i) => (
                  <i key={angle} style={{ '--angle': `${angle + burst.id * 17}deg`, '--far': `${4 + (i % 3)}rem` } as CSSProperties} />
                ))}
                <b>{burst.word}</b>
              </span>
            ))}
            {phase === 'boss' && (
              <button
                type="button"
                className="pop__boss"
                aria-label="Blast the golden balloon"
                style={{ '--swell': 1 + g.hits * 0.13, '--fear': fear } as CSSProperties}
                onPointerDown={hitBoss}
                // A mouse or finger was already counted on the press. This is for keyboards and screen readers.
                onClick={(event) => event.detail === 0 && hitBoss()}
              >
                <span className="pop__swell">
                  <Balloon hue={GOLD} mood={fear < 0.3 ? 'smug' : fear < 0.6 ? 'worried' : 'panic'} />
                </span>
              </button>
            )}
          </>
        )}
        {phase === 'boom' && <p className="pop__boom">{popGame.boom}</p>}
        {phase === 'over' && (
          <GameResult
            headline={popGame.finale.title}
            text={popGame.finale.text}
            note={
              best !== null && best < seconds
                ? `Done in ${seconds} seconds. Your best today is ${best}.`
                : `Done in ${seconds} seconds, your best today.`
            }
            onAgain={start}
          />
        )}
        {celebrating && !still && <canvas ref={canvas} className="pop__confetti" aria-hidden="true" />}
      </div>
    </div>
  );
}
