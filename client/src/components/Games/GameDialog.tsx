import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { lazy, Suspense, useLayoutEffect, useRef } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { gameList, type GameId } from '../../data/games';
import { gameClosed } from '../../features/games/gamesSlice';
import { lockScroll } from '../../services/scrollService';
import './GameDialog.css';

// Each game is downloaded only when someone opens it.
const games = {
  catch: lazy(() => import('./CatchTheCake')),
  candles: lazy(() => import('./TrickCandles')),
  gift: lazy(() => import('./ShyGiftGame')),
  exam: lazy(() => import('./BirthdayExam')),
};

function Dialog({ id }: { id: GameId }) {
  const dispatch = useAppDispatch();
  const dialog = useRef<HTMLDialogElement>(null);
  const Game = games[id];
  const { title } = gameList.find((g) => g.id === id)!;
  const close = () => dispatch(gameClosed());

  useLayoutEffect(() => {
    const element = dialog.current;
    const opener = document.activeElement as HTMLElement | null;
    element?.showModal();
    const unlock = lockScroll();
    return () => {
      unlock();
      element?.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <motion.dialog
      ref={dialog}
      className="game-dialog"
      aria-labelledby="game-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <motion.div
        className="game-dialog__panel"
        initial={{ y: 40, scale: 0.94 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="game-dialog__header">
          <h2 id="game-title">{title}</h2>
          <button type="button" className="round-button" aria-label="Close game" onClick={close}>
            <X aria-hidden />
          </button>
        </header>
        <ErrorBoundary fallback={<p className="game__intro">This game did not load. Close it, check your connection and try again.</p>}>
          <Suspense fallback={<p className="game__intro">Setting the table…</p>}>
            <Game />
          </Suspense>
        </ErrorBoundary>
      </motion.div>
    </motion.dialog>
  );
}

export function GameDialog() {
  const open = useAppSelector((s) => s.games.openGame);
  return <AnimatePresence>{open && <Dialog key={open} id={open} />}</AnimatePresence>;
}
