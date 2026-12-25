import { useEffect, useReducer, useRef, useState, type PointerEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { catchGame } from '../../data/games';
import { cakeScored } from '../../features/games/gamesSlice';
import { GameResult } from './GameResult';
import { pick } from './pick';
import { AlarmClock, Broccoli, CakeSlice, Email, GiftBox, Laddu, Plate } from './sprites';

const kinds = {
  cake: { points: 2, Art: CakeSlice, weight: 5 },
  laddu: { points: 4, Art: Laddu, weight: 2 },
  gift: { points: 5, Art: GiftBox, weight: 1 },
  broccoli: { points: -3, Art: Broccoli, weight: 3 },
  alarm: { points: -4, Art: AlarmClock, weight: 1.5 },
  email: { points: -2, Art: Email, weight: 1.5 },
} as const;

type Kind = keyof typeof kinds;
const bag = (Object.keys(kinds) as Kind[]).flatMap((k) => Array<Kind>(kinds[k].weight * 2).fill(k));

const SECONDS = 30;
/** Everything is measured in percent of the arena, so the game is the same on every screen. */
const PLATE_Y = 88;
const PLATE_REACH = 13;

interface Falling {
  id: number;
  kind: Kind;
  x: number;
  y: number;
  speed: number;
  turn: number;
}

const newGame = () => ({
  left: SECONDS,
  score: 0,
  items: [] as Falling[],
  untilNext: 0.3,
  nextId: 0,
  x: 50,
  keys: 0,
  remark: '',
  mood: 0,
});

export default function CatchTheCake() {
  const dispatch = useAppDispatch();
  const best = useAppSelector((s) => s.games.bestCake);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'over'>('ready');
  const game = useRef(newGame());
  const arena = useRef<HTMLDivElement>(null);
  const [, redraw] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    if (phase !== 'playing') return;
    let frame = 0;
    let last = performance.now();

    const step = (now: number) => {
      // A paused tab must not drop thirty cakes at once when it comes back.
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      const g = game.current;
      g.left -= delta;
      if (g.left <= 0) {
        dispatch(cakeScored(g.score));
        setPhase('over');
        return;
      }

      const heat = 1 - g.left / SECONDS;
      g.x = Math.min(94, Math.max(6, g.x + g.keys * 95 * delta));
      g.untilNext -= delta;
      if (g.untilNext <= 0) {
        g.items.push({
          id: g.nextId++,
          kind: pick(bag),
          x: 8 + Math.random() * 84,
          y: -10,
          speed: 32 + heat * 30 + Math.random() * 12,
          turn: (Math.random() - 0.5) * 120,
        });
        g.untilNext = 0.72 - heat * 0.34;
      }
      g.items = g.items.filter((item) => {
        const before = item.y;
        item.y += item.speed * delta;
        const caught = before < PLATE_Y && item.y >= PLATE_Y - 5 && Math.abs(item.x - g.x) < PLATE_REACH;
        if (caught) {
          g.score += kinds[item.kind].points;
          g.mood = Math.sign(kinds[item.kind].points);
          g.remark = pick(catchGame.remarks[item.kind], g.remark);
        }
        return !caught && item.y < 112;
      });
      redraw();
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    const onKey = (event: KeyboardEvent) => {
      const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!direction) return;
      event.preventDefault();
      if (event.type === 'keydown') game.current.keys = direction;
      else if (game.current.keys === direction) game.current.keys = 0;
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
    };
  }, [phase, dispatch]);

  const start = () => {
    game.current = newGame();
    setPhase('playing');
  };

  const follow = (event: PointerEvent) => {
    const box = arena.current?.getBoundingClientRect();
    if (box) game.current.x = Math.min(94, Math.max(6, ((event.clientX - box.left) / box.width) * 100));
  };

  const g = game.current;
  return (
    <div className="game">
      {phase !== 'over' && (
        <div className="game__bar">
          <span>
            Points <b>{g.score}</b>
          </span>
          <span>
            Time <b>{Math.ceil(g.left)}</b>
          </span>
        </div>
      )}
      <div ref={arena} className="arena catch" data-playing={phase === 'playing'} onPointerMove={follow} onPointerDown={follow}>
        {phase === 'ready' && (
          <div className="game__start">
            <p className="game__intro">{catchGame.intro}</p>
            <p className="game__hint">Slide your finger or mouse, or use the arrow keys.</p>
            <button type="button" className="button button--main" onClick={start}>
              Start catching
            </button>
          </div>
        )}
        {phase === 'over' && (
          <GameResult
            headline={`${g.score} points`}
            text={catchGame.results.find((r) => g.score >= r.from)!.text}
            note={best !== null && best > g.score ? `Your best today is ${best}.` : 'That is your best today.'}
            onAgain={start}
          />
        )}
        {phase === 'playing' && (
          <>
            <p className="catch__remark" data-mood={g.mood} aria-live="polite">
              {g.remark}
            </p>
            {g.items.map((item) => {
              const { Art } = kinds[item.kind];
              return (
                <Art
                  key={item.id}
                  className="catch__item"
                  style={{ left: `${item.x}%`, top: `${item.y}%`, rotate: `${(item.y / 100) * item.turn}deg` }}
                />
              );
            })}
            <Plate className="catch__plate" style={{ left: `${g.x}%`, top: `${PLATE_Y}%` }} />
          </>
        )}
      </div>
    </div>
  );
}
