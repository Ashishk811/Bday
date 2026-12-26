import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { GameId } from '../../data/games';

export interface GamesState {
  openGame: GameId | null;
  /** Best results of this visit. More is better for cake, less is better for candles and balloons. */
  bestCake: number | null;
  bestCandleSeconds: number | null;
  bestPopSeconds: number | null;
}

const initialState: GamesState = { openGame: null, bestCake: null, bestCandleSeconds: null, bestPopSeconds: null };

const gamesSlice = createSlice({
  name: 'games',
  initialState,
  reducers: {
    gameOpened: (state, action: PayloadAction<GameId>) => {
      state.openGame = action.payload;
    },
    gameClosed: (state) => {
      state.openGame = null;
    },
    cakeScored: (state, action: PayloadAction<number>) => {
      state.bestCake = Math.max(action.payload, state.bestCake ?? action.payload);
    },
    candlesBeaten: (state, action: PayloadAction<number>) => {
      state.bestCandleSeconds = Math.min(action.payload, state.bestCandleSeconds ?? action.payload);
    },
    balloonsPopped: (state, action: PayloadAction<number>) => {
      state.bestPopSeconds = Math.min(action.payload, state.bestPopSeconds ?? action.payload);
    },
  },
});

export const { gameOpened, gameClosed, cakeScored, candlesBeaten, balloonsPopped } = gamesSlice.actions;
export default gamesSlice.reducer;
