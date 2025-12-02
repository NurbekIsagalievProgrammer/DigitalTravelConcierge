import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Article } from "@shared/api/newsApiRtk";

interface FavoritesState {
  items: Record<string, Article>;
}

const initialState: FavoritesState = {
  items: {}
};

const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    toggleFavorite(state, action: PayloadAction<Article>) {
      const article = action.payload;
      if (state.items[article.id]) {
        delete state.items[article.id];
      } else {
        state.items[article.id] = article;
      }
    },
    setFavorites(state, action: PayloadAction<Article[]>) {
      state.items = action.payload.reduce<Record<string, Article>>((acc, a) => {
        acc[a.id] = a;
        return acc;
      }, {});
    }
  }
});

export const { toggleFavorite, setFavorites } = favoritesSlice.actions;
export default favoritesSlice.reducer;


