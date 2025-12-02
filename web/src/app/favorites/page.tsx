"use client";

import React, { useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../store";
import Link from "next/link";
import { Button } from "@shared/ui/button";
import { toggleFavorite } from "@features/favorites/model/favoritesSlice";
import { format } from "date-fns";

const selectFavoritesItems = (s: RootState) => s.favorites.items;

export default function FavoritesPage() {
  const favoritesItems = useSelector(selectFavoritesItems);
  const favorites = useMemo(
    () => Object.values(favoritesItems),
    [favoritesItems]
  );
  const dispatch = useDispatch();

  return (
    <main className="min-h-screen mx-auto max-w-3xl p-4 space-y-4">
      <header className="flex items-center justify-between border-b pb-3 mb-4">
        <h1 className="text-xl font-semibold">Избранные новости (web)</h1>
        <Link href="/">
          <Button variant="outline">Назад к списку</Button>
        </Link>
      </header>

      {favorites.length === 0 ? (
        <div className="text-center text-sm text-gray-500">
          У вас пока нет избранных статей.
        </div>
      ) : (
        <ul className="space-y-3">
          {favorites.map((article) => (
            <li
              key={article.id}
              className="border rounded-lg p-3 hover:bg-secondary cursor-pointer flex gap-3"
            >
              {article.urlToImage && (
                <img
                  src={article.urlToImage}
                  alt={article.title}
                  className="w-24 h-24 object-cover rounded-md"
                />
              )}
              <div className="flex-1">
                <div className="flex justify-between gap-2">
                  <Link href={`/article/${encodeURIComponent(article.id)}`}>
                    <h2 className="font-semibold">{article.title}</h2>
                  </Link>
                  <button
                    className="text-xl"
                    onClick={() => dispatch(toggleFavorite(article))}
                  >
                    ★
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  {format(new Date(article.publishedAt), "dd.MM.yyyy HH:mm")}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}


