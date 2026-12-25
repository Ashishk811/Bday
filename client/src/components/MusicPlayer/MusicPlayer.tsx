import { Music, Pause, Play, Volume1, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { musicToggled, playbackChanged, volumeChanged, type PlaybackState } from '../../features/music/musicSlice';
import { useGetConfigQuery } from '../../services/api';
import { musicService } from '../../services/musicService';
import './MusicPlayer.css';

const DEFAULT_TRACK = '/audio/birthday.mp3';

const statusText: Record<PlaybackState, string> = {
  idle: 'Play music',
  loading: 'Loading…',
  playing: 'Music playing',
  paused: 'Music paused',
  unavailable: 'No music added',
};

export function MusicPlayer() {
  const dispatch = useAppDispatch();
  const { enabled, playback, volume } = useAppSelector((s) => s.music);
  const { data: config, isLoading } = useGetConfigQuery();
  const [volumeOpen, setVolumeOpen] = useState(false);
  const sliderId = useId();
  // Without the API (for example on a static host) the standard file name still works.
  const track = config ? config.musicUrl : DEFAULT_TRACK;

  useEffect(() => {
    if (!isLoading && track === null) dispatch(playbackChanged('unavailable'));
  }, [isLoading, track, dispatch]);

  useEffect(() => {
    const report = (state: PlaybackState) => dispatch(playbackChanged(state));
    if (enabled && track) void musicService.play(track, report);
    else if (!enabled) musicService.pause(report);
  }, [enabled, track, dispatch]);

  useEffect(() => musicService.setVolume(volume), [volume]);
  useEffect(() => () => musicService.dispose(), []);

  const unavailable = playback === 'unavailable';
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div className="music" data-playback={playback} role="group" aria-label="Background music">
      <button
        type="button"
        className="music__toggle"
        onClick={() => dispatch(musicToggled())}
        disabled={unavailable}
        aria-label={enabled ? 'Pause music' : 'Play music'}
      >
        {unavailable ? <Music aria-hidden /> : enabled ? <Pause aria-hidden /> : <Play aria-hidden />}
      </button>
      <span className="music__bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="music__status" role="status">
        {statusText[playback]}
      </span>
      {!unavailable && (
        <>
          <button
            type="button"
            className="music__volume"
            aria-expanded={volumeOpen}
            aria-controls={sliderId}
            aria-label="Volume"
            onClick={() => setVolumeOpen((v) => !v)}
          >
            <VolumeIcon aria-hidden />
          </button>
          {volumeOpen && (
            <input
              id={sliderId}
              className="music__slider"
              type="range"
              min={0}
              max={100}
              value={Math.round(volume * 100)}
              aria-label="Music volume"
              onChange={(event) => dispatch(volumeChanged(Number(event.target.value) / 100))}
            />
          )}
        </>
      )}
    </div>
  );
}
