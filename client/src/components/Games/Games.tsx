import type { ReactNode } from 'react';
import { useAppDispatch } from '../../app/hooks';
import { gameList, type GameId } from '../../data/games';
import { gameOpened } from '../../features/games/gamesSlice';
import './Games.css';
import { Balloon, Broccoli, CakeSlice, FacedCandle, ShyGift } from './sprites';

const art: Record<GameId, ReactNode> = {
  catch: (
    <>
      <CakeSlice className="game-art__cake" />
      <Broccoli className="game-art__broccoli" />
    </>
  ),
  candles: (
    <>
      <FacedCandle lit hue="#c9a9f0" />
      <FacedCandle lit={false} hue="#f0b5d6" />
      <FacedCandle lit hue="#f7dfa8" />
    </>
  ),
  gift: <ShyGift tired={false} />,
  pop: (
    <>
      <Balloon hue="#8f6acb" />
      <Balloon hue="#d9569a" mood="panic" />
      <Balloon hue="#e0a43a" />
    </>
  ),
};

export function Games() {
  const dispatch = useAppDispatch();
  return (
    <section id="games" className="section games" tabIndex={-1} aria-labelledby="games-title">
      <div className="section__inner">
        <h2 id="games-title" className="section__title">
          Birthday Games
        </h2>
        <p className="section__lead">Four extremely important tests of birthday skill. Pick one.</p>
        <div className="games__grid">
          {gameList.map(({ id, title, blurb }) => (
            <button key={id} type="button" className={`game-card game-card--${id}`} onClick={() => dispatch(gameOpened(id))}>
              <span className={`game-art game-art--${id}`} aria-hidden="true">
                {art[id]}
              </span>
              <span className="game-card__title">{title}</span>
              <span className="game-card__blurb">{blurb}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
