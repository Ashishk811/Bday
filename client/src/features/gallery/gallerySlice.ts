import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface GalleryState {
  selectedIndex: number;
  lightboxOpen: boolean;
  /** Which way the last step went, so photographs slide in from the matching side. */
  direction: 1 | -1;
  total: number;
}

const initialState: GalleryState = { selectedIndex: 0, lightboxOpen: false, direction: 1, total: 10 };

const gallerySlice = createSlice({
  name: 'gallery',
  initialState,
  reducers: {
    lightboxOpened: (state, action: PayloadAction<number>) => {
      if (action.payload < 0 || action.payload >= state.total) return;
      state.selectedIndex = action.payload;
      state.direction = 1;
      state.lightboxOpen = true;
    },
    lightboxClosed: (state) => {
      state.lightboxOpen = false;
    },
    photoStepped: (state, action: PayloadAction<1 | -1>) => {
      state.direction = action.payload;
      state.selectedIndex = (state.selectedIndex + action.payload + state.total) % state.total;
    },
  },
});

export const { lightboxOpened, lightboxClosed, photoStepped } = gallerySlice.actions;
export default gallerySlice.reducer;
