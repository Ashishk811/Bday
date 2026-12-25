import type { Howl } from 'howler';
import type { PlaybackState } from '../features/music/musicSlice';

const FADE_MS = 900;

/**
 * Owns the Howler instance, which must stay out of Redux because it cannot be serialised.
 * Howler itself is downloaded the first time someone presses play.
 */
class MusicService {
  private howl: Howl | null = null;
  private pauseTimer: ReturnType<typeof setTimeout> | undefined;
  private wanted = false;
  private volume = 0.6;

  async play(src: string, onState: (state: PlaybackState) => void) {
    this.wanted = true;
    clearTimeout(this.pauseTimer);

    if (!this.howl) {
      onState('loading');
      const { Howl } = await import('howler');
      this.howl ??= new Howl({
        src: [src],
        loop: true,
        volume: 0,
        onplay: () => onState('playing'),
        onloaderror: () => {
          this.dispose();
          onState('unavailable');
        },
      });
      if (!this.wanted) {
        onState('paused');
        return;
      }
    }
    if (this.howl.playing()) onState('playing');
    else this.howl.play();
    this.howl.fade(this.howl.volume(), this.volume, FADE_MS);
  }

  pause(onState: (state: PlaybackState) => void) {
    this.wanted = false;
    if (!this.howl) return;
    this.howl.fade(this.howl.volume(), 0, FADE_MS);
    onState('paused');
    clearTimeout(this.pauseTimer);
    this.pauseTimer = setTimeout(() => this.howl?.pause(), FADE_MS + 50);
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (this.wanted) this.howl?.volume(volume);
  }

  dispose() {
    clearTimeout(this.pauseTimer);
    this.wanted = false;
    this.howl?.unload();
    this.howl = null;
  }
}

export const musicService = new MusicService();
