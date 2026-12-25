import { useState } from 'react';
import { giftGame } from '../../data/games';
import { GameResult } from './GameResult';
import { GiftBox, ShyGift, Sock } from './sprites';

const start = { x: 50, y: 56 };

/** Somewhere clearly different from where it is now, and always fully inside the arena. */
function hop(from: { x: number; y: number }) {
  let next = from;
  while (Math.hypot(next.x - from.x, next.y - from.y) < 32) {
    next = { x: 18 + Math.random() * 64, y: 34 + Math.random() * 46 };
  }
  return next;
}

export default function ShyGiftGame() {
  const [dodges, setDodges] = useState(0);
  const [place, setPlace] = useState(start);
  const [layer, setLayer] = useState(-1);
  const tired = dodges >= giftGame.dodges.length;

  const restart = () => {
    setDodges(0);
    setPlace(start);
    setLayer(-1);
  };

  const dodge = () => {
    setDodges((n) => n + 1);
    setPlace(dodges + 1 >= giftGame.dodges.length ? start : hop(place));
  };

  if (layer >= giftGame.layers.length) {
    return (
      <div className="game">
        <div className="arena">
          <GameResult headline={giftGame.reveal.title} text={giftGame.reveal.text} onAgain={restart}>
            <Sock className="gift-game__sock" />
          </GameResult>
        </div>
      </div>
    );
  }

  if (layer >= 0) {
    return (
      <div className="game">
        <div className="arena gift-game__layers">
          <p className="game__intro" aria-live="polite">
            {giftGame.layers[layer]}
          </p>
          <button key={layer} type="button" className="gift-game__layer" onClick={() => setLayer(layer + 1)} autoFocus>
            <GiftBox style={{ width: `${7.5 - layer * 3}rem` }} />
            <span>Open this one too</span>
          </button>
        </div>
      </div>
    );
  }

  const line = dodges === 0 ? giftGame.intro : tired ? giftGame.caught : giftGame.dodges[dodges - 1];
  return (
    <div className="game">
      <div className="arena gift-game">
        <p className="gift-game__line" aria-live="polite">
          {line}
        </p>
        <button
          type="button"
          className="gift-game__gift"
          data-tired={tired}
          style={{ left: `${place.x}%`, top: `${place.y}%` }}
          aria-label={tired ? 'Open the gift' : 'Catch the gift'}
          // A mouse only has to come close. A finger has to try to tap it.
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse' && !tired) dodge();
          }}
          onClick={() => (tired ? setLayer(0) : dodge())}
        >
          <ShyGift tired={tired} />
        </button>
      </div>
    </div>
  );
}
