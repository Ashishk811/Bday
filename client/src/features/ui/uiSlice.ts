import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SectionId } from '../../data/sections';

export interface UiState {
  activeSection: SectionId;
  mobileNavOpen: boolean;
  preferences: {
    /** Follows the device's reduced-motion setting until the visitor chooses for themselves. */
    reducedMotion: boolean;
  };
}

export const initialUiState: UiState = {
  activeSection: 'home',
  mobileNavOpen: false,
  preferences: { reducedMotion: false },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: initialUiState,
  reducers: {
    activeSectionChanged: (state, action: PayloadAction<SectionId>) => {
      state.activeSection = action.payload;
    },
    mobileNavSet: (state, action: PayloadAction<boolean>) => {
      state.mobileNavOpen = action.payload;
    },
    reducedMotionSet: (state, action: PayloadAction<boolean>) => {
      state.preferences.reducedMotion = action.payload;
    },
  },
});

export const { activeSectionChanged, mobileNavSet, reducedMotionSet } = uiSlice.actions;
export default uiSlice.reducer;
