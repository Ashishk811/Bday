import { createSlice } from '@reduxjs/toolkit';

export interface ExperienceState {
  introCompleted: boolean;
  /** True once the visitor has moved past the hero into the day itself. */
  experienceStarted: boolean;
  surpriseUnlocked: boolean;
}

const initialState: ExperienceState = {
  introCompleted: false,
  experienceStarted: false,
  surpriseUnlocked: false,
};

const experienceSlice = createSlice({
  name: 'experience',
  initialState,
  reducers: {
    introFinished: (state) => {
      state.introCompleted = true;
    },
    experienceBegan: (state) => {
      state.experienceStarted = true;
    },
    surpriseOpened: (state) => {
      state.surpriseUnlocked = true;
    },
    surpriseReset: (state) => {
      state.surpriseUnlocked = false;
    },
  },
});

export const { introFinished, experienceBegan, surpriseOpened, surpriseReset } = experienceSlice.actions;
export default experienceSlice.reducer;
