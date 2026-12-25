import { combineReducers, configureStore } from '@reduxjs/toolkit';
import experience from '../features/experience/experienceSlice';
import gallery from '../features/gallery/gallerySlice';
import games from '../features/games/gamesSlice';
import music from '../features/music/musicSlice';
import ui from '../features/ui/uiSlice';
import { api } from '../services/api';

const rootReducer = combineReducers({ experience, gallery, games, music, ui, [api.reducerPath]: api.reducer });

export type RootState = ReturnType<typeof rootReducer>;

export const createStore = (preloadedState?: Partial<RootState>) =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault().concat(api.middleware),
    preloadedState,
  });

export type AppStore = ReturnType<typeof createStore>;
export type AppDispatch = AppStore['dispatch'];
