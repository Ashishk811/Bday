import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { albums, type Album } from '../../data/galleryData';

export interface GalleryState {
  /** Which set the viewer is stepping through: the Memories or the Gallery. */
  album: Album;
  selectedIndex: number;
  lightboxOpen: boolean;
  /** Which way the last step went, so photographs slide in from the matching side. */
  direction: 1 | -1;
}

const initialState: GalleryState = { album: 'memories', selectedIndex: 0, lightboxOpen: false, direction: 1 };

const gallerySlice = createSlice({
  name: 'gallery',
  initialState,
  reducers: {
    lightboxOpened: (state, { payload }: PayloadAction<{ album: Album; index: number }>) => {
      if (payload.index < 0 || payload.index >= albums[payload.album].length) return;
      state.album = payload.album;
      state.selectedIndex = payload.index;
      state.direction = 1;
      state.lightboxOpen = true;
    },
    lightboxClosed: (state) => {
      state.lightboxOpen = false;
    },
    photoStepped: (state, action: PayloadAction<1 | -1>) => {
      const total = albums[state.album].length;
      state.direction = action.payload;
      state.selectedIndex = (state.selectedIndex + action.payload + total) % total;
    },
  },
});

export const { lightboxOpened, lightboxClosed, photoStepped } = gallerySlice.actions;
export default gallerySlice.reducer;
