"use client";

import React, { useEffect, useMemo } from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store, RootState } from "./store";
import { setFavorites } from "@features/favorites/model/favoritesSlice";

const FAVORITES_KEY = "web_favorites_articles_v1";

const selectFavoritesItems = (s: RootState) => s.favorites.items;

const FavoritesBootstrap: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const dispatch = useDispatch();
  const favoritesItems = useSelector(selectFavoritesItems);
  const favorites = useMemo(
    () => Object.values(favoritesItems),
    [favoritesItems]
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      dispatch(setFavorites(parsed));
    } catch {
      // ignore
    }
  }, [dispatch]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  return <>{children}</>;
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  return (
    <Provider store={store}>
      <FavoritesBootstrap>{children}</FavoritesBootstrap>
    </Provider>
  );
};


