import { useEffect } from 'react';
import { useAppSelector, useReducedMotionPreference } from '../app/hooks';
import { Background } from '../components/Background/Background';
import { BirthdayLetter } from '../components/BirthdayLetter/BirthdayLetter';
import { Footer } from '../components/Footer/Footer';
import { Gallery } from '../components/Gallery/Gallery';
import { Lightbox } from '../components/Gallery/Lightbox';
import { GameDialog } from '../components/Games/GameDialog';
import { Games } from '../components/Games/Games';
import { Hero } from '../components/Hero/Hero';
import { Loader } from '../components/Loader/Loader';
import { MemoryCards } from '../components/MemoryCards/MemoryCards';
import { MusicPlayer } from '../components/MusicPlayer/MusicPlayer';
import { Navbar } from '../components/Navbar/Navbar';
import { Surprise } from '../components/Surprise/Surprise';
import { Wishes } from '../components/Wishes/Wishes';
import { useActiveSection } from '../hooks/useActiveSection';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useSmoothScroll } from '../hooks/useSmoothScroll';

export function BirthdayPage() {
  const introCompleted = useAppSelector((s) => s.experience.introCompleted);
  const reduced = useReducedMotionPreference();
  const mouse = useMediaQuery('(pointer: fine)');

  useActiveSection();
  useSmoothScroll(mouse && !reduced);

  useEffect(() => {
    // The next Tab press starts at the page itself, not at the invitation that just closed.
    if (introCompleted) document.getElementById('home')?.focus({ preventScroll: true });
  }, [introCompleted]);

  return (
    <div className={reduced ? 'calm' : undefined}>
      <Background />
      <Loader />
      {/* While the invitation is showing, the page behind it cannot be reached by accident. */}
      <div inert={!introCompleted}>
        <a className="skip-link" href="#birthday">
          Skip to the celebration
        </a>
        <Navbar />
        <main>
          <Hero />
          <Wishes />
          <MemoryCards />
          <Gallery />
          <BirthdayLetter />
          <Games />
          <Surprise />
        </main>
        <Footer />
        <MusicPlayer />
      </div>
      <Lightbox />
      <GameDialog />
    </div>
  );
}
