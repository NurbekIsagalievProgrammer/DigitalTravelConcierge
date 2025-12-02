"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../store";
import { useGetTopHeadlinesQuery } from "@shared/api/newsApiRtk";
import { Button } from "@shared/ui/button";
import { format } from "date-fns";
import { toggleFavorite } from "@features/favorites/model/favoritesSlice";

export default function ArticlePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = decodeURIComponent(params.id);

  const favorites = useSelector((s: RootState) => s.favorites.items);
  const dispatch = useDispatch();
  const { data } = useGetTopHeadlinesQuery({
    page: 1,
    pageSize: 50
  });

  const article =
    data?.articles.find((a) => a.id === id) ?? favorites[id];
  const isFavorite = !!favorites[article?.id];

  if (!article) {
    return (
      <main className="min-h-screen mx-auto max-w-3xl p-4 space-y-4">
        <div className="text-center text-sm text-gray-500">
          Статья не найдена.
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          Назад
        </Button>
      </main>
    );
  }

  return (
    <main className="min-h-screen mx-auto max-w-3xl p-4 space-y-4">
      <header className="flex items-center justify-between border-b pb-3 mb-4">
        <h1 className="text-xl font-semibold flex-1">{article.title}</h1>
        <div className="flex items-center gap-2">
          <button
            className="text-2xl"
            onClick={() => dispatch(toggleFavorite(article))}
            aria-label={isFavorite ? "Удалить из избранного" : "Добавить в избранное"}
          >
            {isFavorite ? "★" : "☆"}
          </button>
          <Button variant="outline" onClick={() => router.back()}>
            Назад
          </Button>
        </div>
      </header>

      <div className="space-y-3">
        {article.author && (
          <p className="text-sm text-gray-700">Автор: {article.author}</p>
        )}
        <p className="text-xs text-gray-500">
          {format(new Date(article.publishedAt), "dd.MM.yyyy HH:mm")}
        </p>
        {article.description && (
          <p className="text-sm text-gray-800">{article.description}</p>
        )}
      </div>

      <div className="mt-4">
        <p className="font-semibold mb-2">Оригинал статьи:</p>
        <div className="w-full h-[600px] border rounded-lg overflow-hidden bg-gray-50">
          <iframe
            src={article.url}
            title={article.title}
            className="w-full h-full border-0"
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
            onError={() => {
              console.warn("Не удалось загрузить iframe (возможно, сайт блокирует встраивание)");
            }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Если статья не отображается, сайт может блокировать встраивание.{" "}
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            Открыть в новой вкладке
          </a>
        </p>
      </div>
    </main>
  );
}


