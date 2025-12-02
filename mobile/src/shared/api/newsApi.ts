import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Для упрощения используем публичный API newsapi.org.
// Если API_KEY не указан, используются mock-данные для демонстрации.

const API_KEY = process.env.EXPO_PUBLIC_NEWS_API_KEY;

export interface Article {
  id: string;
  title: string;
  description: string;
  url: string;
  urlToImage?: string;
  content?: string;
  author?: string;
  publishedAt: string;
}

export interface PaginatedArticlesResponse {
  articles: Article[];
  totalResults: number;
}

// Mock-данные для демонстрации, если API_KEY не указан
// Используем реальные placeholder-изображения, которые работают
const mockArticles: Article[] = [
  {
    id: "1",
    title: "Технологии искусственного интеллекта развиваются стремительно",
    description: "Новые достижения в области машинного обучения открывают новые возможности для бизнеса и науки.",
    url: "https://example.com/article1",
    urlToImage: "https://picsum.photos/400/200?random=1",
    content: "Полный текст статьи о развитии искусственного интеллекта...",
    author: "Иван Иванов",
    publishedAt: new Date().toISOString()
  },
  {
    id: "2",
    title: "Космические миссии: новые открытия на Марсе",
    description: "Учёные обнаружили признаки возможной жизни на красной планете.",
    url: "https://example.com/article2",
    urlToImage: "https://picsum.photos/400/200?random=2",
    content: "Детальный отчёт о последних находках марсохода...",
    author: "Мария Петрова",
    publishedAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: "3",
    title: "Экология: переход на возобновляемые источники энергии",
    description: "Страны по всему миру увеличивают инвестиции в солнечную и ветровую энергетику.",
    url: "https://example.com/article3",
    urlToImage: "https://picsum.photos/400/200?random=3",
    content: "Анализ трендов в области экологически чистой энергии...",
    author: "Алексей Сидоров",
    publishedAt: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: "4",
    title: "Медицина: прорыв в лечении редких заболеваний",
    description: "Новая терапия показала высокую эффективность в клинических испытаниях.",
    url: "https://example.com/article4",
    urlToImage: "https://picsum.photos/400/200?random=4",
    content: "Подробности о новом методе лечения...",
    author: "Елена Козлова",
    publishedAt: new Date(Date.now() - 259200000).toISOString()
  },
  {
    id: "5",
    title: "Спорт: чемпионат мира по футболу 2024",
    description: "Финал турнира обещает быть захватывающим зрелищем.",
    url: "https://example.com/article5",
    urlToImage: "https://picsum.photos/400/200?random=5",
    content: "Обзор матчей и прогнозы экспертов...",
    author: "Дмитрий Волков",
    publishedAt: new Date(Date.now() - 345600000).toISOString()
  }
];

// Функция для фильтрации mock-данных
function filterMockArticles(
  articles: Article[],
  q?: string,
  from?: string,
  to?: string
): Article[] {
  let filtered = [...articles];

  if (q) {
    const query = q.toLowerCase();
    filtered = filtered.filter(
      (a) =>
        a.title.toLowerCase().includes(query) ||
        a.description.toLowerCase().includes(query)
    );
  }

  if (from) {
    const fromDate = new Date(from);
    filtered = filtered.filter((a) => new Date(a.publishedAt) >= fromDate);
  }

  if (to) {
    const toDate = new Date(to);
    filtered = filtered.filter((a) => new Date(a.publishedAt) <= toDate);
  }

  return filtered;
}

// Кастомный baseQuery, который возвращает mock-данные, если нет API_KEY
const customBaseQuery = async (args: any, api: any, extraOptions: any) => {
  if (!API_KEY) {
    // Возвращаем mock-данные без реального запроса
    return { data: { mock: true } };
  }

  // Если есть ключ, делаем обычный запрос
  return fetchBaseQuery({
    baseUrl: "https://newsapi.org/v2",
    prepareHeaders: (headers) => {
      headers.set("X-Api-Key", API_KEY);
      return headers;
    }
  })(args, api, extraOptions);
};

export const newsApi = createApi({
  reducerPath: "newsApi",
  baseQuery: customBaseQuery,
  endpoints: (builder) => ({
    getTopHeadlines: builder.query<
      PaginatedArticlesResponse,
      { page: number; pageSize: number; q?: string; from?: string; to?: string }
    >({
      query: ({ page, pageSize, q, from, to }) => {
        const params = new URLSearchParams({
          country: "us",
          page: String(page),
          pageSize: String(pageSize)
        });
        if (q) params.append("q", q);
        if (from) params.append("from", from);
        if (to) params.append("to", to);

        return {
          url: `/top-headlines?${params.toString()}`
        };
      },
      transformResponse: (response: any, meta, arg): PaginatedArticlesResponse => {
        // Если это mock-ответ (нет API_KEY), используем mock-данные
        if (!API_KEY || (response as any)?.mock) {
          const filtered = filterMockArticles(mockArticles, arg.q, arg.from, arg.to);
          const start = (arg.page - 1) * arg.pageSize;
          const end = start + arg.pageSize;
          const paginated = filtered.slice(start, end);

          return {
            articles: paginated,
            totalResults: filtered.length
          };
        }

        // Обычная обработка ответа от NewsAPI
        const articles =
          response.articles?.map((a: any, index: number) => ({
            id: `${a.url || index}`,
            title: a.title,
            description: a.description,
            url: a.url,
            urlToImage: a.urlToImage,
            content: a.content,
            author: a.author,
            publishedAt: a.publishedAt
          })) ?? [];

        return {
          articles,
          totalResults: response.totalResults ?? articles.length
        };
      }
    })
  })
});

export const { useGetTopHeadlinesQuery } = newsApi;


