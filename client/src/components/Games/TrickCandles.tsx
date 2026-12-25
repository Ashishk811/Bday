import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { candleGame } from '../../data/games';
import { candlesBeaten } from '../../features/games/gamesSlice';
import { GameResult } from './GameResult';
import { pick } from './pick';
import { FacedCandle } from './sprites';

const COUNT = 7;
const hues = ['#c9a9f0', '#f0b5d6', '#f7dfa8', '#a9c8f0', '#f0b5d6', '#c9a9f0', '#f7dfa8'];
const allLit = () => Array<boolean>(COUNT).fill(true);

export default function TrickCandles() {
  const dispatch = useAppDispatch();
  const best = useAppSelector((s) => s.games.bestCandleSeconds);
  const [lit, setLit] = useState(allLit);
  const [remark, setRemark] = useState<string>(candleGame.intro);
  const [time, setTime] = useState<number | null>(null);
  const timers = useRef<Array<ReturnType<typeof setTimeout> | undefined>>([]);
  const lights = useRef(allLit());
  const startedAt = useRef<number | null>(null);
  const puffs = useRef(0);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clearTimers, []);

  const blow = useCallback(
    (index: number) => {
      if (!lights.current[index]) return;
      startedAt.current ??= performance.now();
      puffs.current += 1;
      lights.current[index] = false;
      setLit([...lights.current]);

      if (lights.current.every((on) => !on)) {
        clearTimers();
        const seconds = Math.round((performance.now() - startedAt.current) / 100) / 10;
        dispatch(candlesBeaten(seconds));
        // Enjoy the darkness for a moment before the applause.
        timers.current[0] = setTimeout(() => setTime(seconds), 700);
        return;
      }
      // The candles get tired as well, so patience always wins in the end.
      const rest = 1700 + Math.random() * 1700 + puffs.current * 70;
      timers.current[index] = setTimeout(() => {
        lights.current[index] = true;
        setLit([...lights.current]);
        setRemark((previous) => pick(candleGame.remarks, previous));
      }, rest);
    },
    [dispatch],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const n = Number(event.key);
      if (n >= 1 && n <= COUNT) blow(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [blow]);

  const restart = () => {
    clearTimers();
    lights.current = allLit();
    startedAt.current = null;
    puffs.current = 0;
    setLit(allLit());
    setTime(null);
    setRemark(candleGame.intro);
  };

  if (time !== null) {
    return (
      <div className="game">
        <div className="arena">
          <GameResult
            headline={`Darkness in ${time} seconds`}
            text={candleGame.win.find((w) => time <= w.within)!.text}
            note={best !== null && best < time ? `Your best today is ${best} seconds.` : 'That is your best today.'}
            onAgain={restart}
          />
        </div>
      </div>
    );
  }

  const out = lit.filter((on) => !on).length;
  return (
    <div className="game">
      <div className="game__bar">
        <span>
          Out <b>{out}</b> of {COUNT}
        </span>
        <span className="game__keys">Keys 1 to 7 work too</span>
      </div>
      <div className="arena candles" data-dark={out === COUNT}>
        <p className="candles__remark" aria-live="polite">
          {remark}
        </p>
        <div className="candles__row">
          {lit.map((on, i) => (
            <button
              key={i}
              type="button"
              className="candles__candle"
              // Reacts on the press itself: every fraction of a second counts here.
              onPointerDown={() => blow(i)}
              onClick={() => blow(i)}
              aria-label={`Candle ${i + 1}, ${on ? 'lit' : 'out'}`}
            >
              <FacedCandle lit={on} hue={hues[i]!} />
            </button>
          ))}
        </div>
        <div className="candles__cake" aria-hidden="true" />
      </div>
    </div>
  );
}
