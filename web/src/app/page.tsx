"use client";

import React, { useState } from "react";
import { useGetTopHeadlinesQuery, newsApi } from "@shared/api/newsApiRtk";
import { format } from "date-fns";
import { Button } from "@shared/ui/button";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "./store";
import { toggleFavorite } from "@features/favorites/model/favoritesSlice";
import Link from "next/link";

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [refreshTimestamp, setRefreshTimestamp] = useState(Date.now());
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);
  const { data, isLoading, isFetching, error, refetch } = useGetTopHeadlinesQuery(
    {
      page: 1,
      pageSize: 20,
      q: search || undefined,
      from: dateFrom || undefined,
      to: dateTo || undefined,
      // Добавляем timestamp для принудительного обновления
      _t: refreshTimestamp
    } as any,
    {
      // Принудительно перезапрашиваем при изменении параметров
      refetchOnMountOrArgChange: true
    }
  );

  const favorites = useSelector((s: RootState) => s.favorites.items);
  const dispatch = useDispatch();

  const articles = data?.articles ?? [];

  return (
    <main className="min-h-screen mx-auto max-w-3xl p-4 space-y-4">
      <header className="flex items-center justify-between border-b pb-3 mb-4">
        <h1 className="text-xl font-semibold">Новости (web)</h1>
        <div className="flex items-center gap-2">
          <Link href="/favorites">
            <Button variant="outline">Избранное ({Object.keys(favorites).length})</Button>
          </Link>
          <Button
            variant="outline"
            onClick={async () => {
              // Инвалидируем кэш и принудительно перезапрашиваем
              dispatch(newsApi.util.invalidateTags(["News"]));
              setRefreshTimestamp(Date.now());
              // Явно вызываем refetch для визуальной обратной связи
              await refetch();
              // Показываем сообщение об успешном обновлении
              setRefreshMessage("Данные обновлены");
              setTimeout(() => setRefreshMessage(null), 2000);
            }}
            disabled={isFetching}
          >
            {isFetching ? "Обновление..." : "Обновить"}
          </Button>
        </div>
      </header>

      <div className="space-y-2 mb-4">
        <div className="flex gap-2">
          <input
            className="flex-1 border rounded-md px-3 py-2 text-sm"
            placeholder="Поиск по заголовку или ключевым словам"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                refetch();
              }
            }}
          />
          <Button
            onClick={() => {
              refetch();
            }}
            disabled={isFetching}
          >
            {isFetching ? "Поиск..." : "Найти"}
          </Button>
        </div>
        <div className="flex gap-2">
          <input
            type="date"
            className="flex-1 border rounded-md px-3 py-2 text-sm"
            placeholder="От даты (YYYY-MM-DD)"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />
          <input
            type="date"
            className="flex-1 border rounded-md px-3 py-2 text-sm"
            placeholder="До даты (YYYY-MM-DD)"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />
          <Button
            variant="outline"
            onClick={() => {
              setDateFrom("");
              setDateTo("");
              refetch();
            }}
            disabled={isFetching}
          >
            Сбросить
          </Button>
        </div>
      </div>

      {isLoading && (
        <div className="text-center text-sm text-gray-500 py-8">
          Загрузка новостей...
        </div>
      )}
      {error && (
        <div className="text-center py-8 space-y-2">
          <p className="text-sm text-red-600">Ошибка загрузки новостей</p>
          <Button variant="outline" onClick={() => refetch()}>
            Повторить
          </Button>
        </div>
      )}
      {!isLoading && !error && articles.length === 0 && (
        <div className="text-center text-sm text-gray-500 py-8">
          Новости не найдены.
        </div>
      )}

      <ul className="space-y-3">
        {articles.map((article) => {
          const isFavorite = !!favorites[article.id];
          return (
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
                    aria-label="Добавить в избранное"
                  >
                    {isFavorite ? "★" : "☆"}
                  </button>
                </div>
                {article.description && (
                  <p className="text-sm text-gray-600 mt-1">
                    {article.description}
                  </p>
                )}
                <p className="text-xs text-gray-400 mt-2">
                  {format(new Date(article.publishedAt), "dd.MM.yyyy HH:mm")}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      {isFetching && !isLoading && (
        <div className="text-center text-xs text-gray-400">Обновление списка...</div>
      )}

      {refreshMessage && (
        <div className="fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg">
          {refreshMessage}
        </div>
      )}
    </main>
  );
}

