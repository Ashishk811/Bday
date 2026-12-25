import { useEffect, useRef, type ReactNode } from 'react';
import { useAppDispatch } from '../../app/hooks';
import { gameClosed } from '../../features/games/gamesSlice';

interface GameResultProps {
  headline: string;
  text: string;
  note?: string;
  children?: ReactNode;
  onAgain: () => void;
}

export function GameResult({ headline, text, note, children, onAgain }: GameResultProps) {
  const dispatch = useAppDispatch();
  const again = useRef<HTMLButtonElement>(null);
  useEffect(() => again.current?.focus({ preventScroll: true }), []);
  return (
    <div className="game-result" role="status">
      {children}
      <p className="game-result__headline">{headline}</p>
      <p className="game-result__text">{text}</p>
      {note && <p className="game-result__note">{note}</p>}
      <div className="game-result__actions">
        <button ref={again} type="button" className="button button--main" onClick={onAgain}>
          Play again
        </button>
        <button type="button" className="button button--glass" onClick={() => dispatch(gameClosed())}>
          Pick another game
        </button>
      </div>
    </div>
  );
}
