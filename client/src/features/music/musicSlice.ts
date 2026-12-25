import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type PlaybackState = 'idle' | 'loading' | 'playing' | 'paused' | 'unavailable';

export interface MusicState {
  /** The visitor's wish: should music be on? */
  enabled: boolean;
  playback: PlaybackState;
  volume: number;
}

const initialState: MusicState = { enabled: false, playback: 'idle', volume: 0.6 };

const musicSlice = createSlice({
  name: 'music',
  initialState,
  reducers: {
    musicToggled: (state) => {
      if (state.playback !== 'unavailable') state.enabled = !state.enabled;
    },
    playbackChanged: (state, action: PayloadAction<PlaybackState>) => {
      state.playback = action.payload;
      if (action.payload === 'unavailable') state.enabled = false;
    },
    volumeChanged: (state, action: PayloadAction<number>) => {
      state.volume = Math.min(1, Math.max(0, action.payload));
    },
  },
});

export const { musicToggled, playbackChanged, volumeChanged } = musicSlice.actions;
export default musicSlice.reducer;
