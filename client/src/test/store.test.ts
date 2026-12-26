import { describe, expect, it } from 'vitest';
import { galleryPhotos } from '../data/galleryData';
import { createStore } from '../app/store';
import { experienceBegan, introFinished, surpriseOpened, surpriseReset } from '../features/experience/experienceSlice';
import { lightboxClosed, lightboxOpened, photoStepped } from '../features/gallery/gallerySlice';
import { balloonsPopped, cakeScored, candlesBeaten, gameClosed, gameOpened } from '../features/games/gamesSlice';
import { musicToggled, playbackChanged, volumeChanged } from '../features/music/musicSlice';
import { activeSectionChanged, mobileNavSet, reducedMotionSet } from '../features/ui/uiSlice';

describe('experience', () => {
  it('moves from the intro to the surprise and back for a replay', () => {
    const store = createStore();
    store.dispatch(introFinished());
    store.dispatch(experienceBegan());
    store.dispatch(surpriseOpened());
    expect(store.getState().experience).toEqual({ introCompleted: true, experienceStarted: true, surpriseUnlocked: true });
    store.dispatch(surpriseReset());
    expect(store.getState().experience.surpriseUnlocked).toBe(false);
  });
});

describe('gallery', () => {
  it('opens a photograph and wraps around in both directions', () => {
    const store = createStore();
    store.dispatch(lightboxOpened({ album: 'memories', index: 9 }));
    store.dispatch(photoStepped(1));
    expect(store.getState().gallery).toMatchObject({ selectedIndex: 0, lightboxOpen: true, direction: 1 });
    store.dispatch(photoStepped(-1));
    expect(store.getState().gallery).toMatchObject({ selectedIndex: 9, direction: -1 });
    store.dispatch(lightboxClosed());
    expect(store.getState().gallery.lightboxOpen).toBe(false);
  });

  it('steps through the album that was opened', () => {
    const store = createStore();
    store.dispatch(lightboxOpened({ album: 'gallery', index: 0 }));
    store.dispatch(photoStepped(-1));
    expect(store.getState().gallery).toMatchObject({ album: 'gallery', selectedIndex: galleryPhotos.length - 1 });
  });

  it('ignores a photograph that does not exist', () => {
    const store = createStore();
    store.dispatch(lightboxOpened({ album: 'memories', index: 10 }));
    expect(store.getState().gallery.lightboxOpen).toBe(false);
  });
});

describe('music', () => {
  it('starts silent, toggles, and keeps the volume in range', () => {
    const store = createStore();
    expect(store.getState().music.enabled).toBe(false);
    store.dispatch(musicToggled());
    expect(store.getState().music.enabled).toBe(true);
    store.dispatch(volumeChanged(3));
    expect(store.getState().music.volume).toBe(1);
  });

  it('cannot be switched on when there is no audio file', () => {
    const store = createStore();
    store.dispatch(playbackChanged('unavailable'));
    store.dispatch(musicToggled());
    expect(store.getState().music).toMatchObject({ enabled: false, playback: 'unavailable' });
  });
});

describe('games', () => {
  it('keeps the best results: most cake, fewest seconds', () => {
    const store = createStore();
    store.dispatch(gameOpened('catch'));
    expect(store.getState().games.openGame).toBe('catch');
    [-5, 20, 8].forEach((points) => store.dispatch(cakeScored(points)));
    [9.5, 4.2, 12].forEach((seconds) => store.dispatch(candlesBeaten(seconds)));
    [31.2, 24.8].forEach((seconds) => store.dispatch(balloonsPopped(seconds)));
    store.dispatch(gameClosed());
    expect(store.getState().games).toEqual({ openGame: null, bestCake: 20, bestCandleSeconds: 4.2, bestPopSeconds: 24.8 });
  });
});

describe('interface', () => {
  it('tracks the section, the menu and the motion preference', () => {
    const store = createStore();
    store.dispatch(activeSectionChanged('gallery'));
    store.dispatch(mobileNavSet(true));
    store.dispatch(reducedMotionSet(true));
    expect(store.getState().ui).toEqual({
      activeSection: 'gallery',
      mobileNavOpen: true,
      preferences: { reducedMotion: true },
    });
  });
});
