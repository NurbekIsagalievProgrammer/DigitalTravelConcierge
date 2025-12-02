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

const API_KEY = process.env.NEXT_PUBLIC_NEWS_API_KEY;

// Mock-данные для демонстрации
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

export async function fetchTopHeadlines(params: {
  page: number;
  pageSize: number;
  q?: string;
}): Promise<PaginatedArticlesResponse> {
  // Если нет API_KEY, возвращаем mock-данные
  if (!API_KEY) {
    let filtered = mockArticles;
    if (params.q) {
      const query = params.q.toLowerCase();
      filtered = mockArticles.filter(
        (a) =>
          a.title.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query)
      );
    }
    const start = (params.page - 1) * params.pageSize;
    const end = start + params.pageSize;
    return {
      articles: filtered.slice(start, end),
      totalResults: filtered.length
    };
  }

  const search = new URLSearchParams({
    country: "us",
    page: String(params.page),
    pageSize: String(params.pageSize)
  });
  if (params.q) search.append("q", params.q);

  const res = await fetch(
    `https://newsapi.org/v2/top-headlines?${search.toString()}`,
    {
      headers: {
        "X-Api-Key": API_KEY
      }
    }
  );

  if (!res.ok) {
    throw new Error("Failed to load news");
  }

  const json = await res.json();
  const articles =
    json.articles?.map((a: any, index: number) => ({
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
    totalResults: json.totalResults ?? articles.length
  };
}


