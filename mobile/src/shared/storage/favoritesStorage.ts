import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Article } from "@shared/api/newsApi";

const KEY = "favorites_articles_v1";

export const favoritesStorage = {
  async save(articles: Article[]) {
    try {
      const json = JSON.stringify(articles);
      await AsyncStorage.setItem(KEY, json);
    } catch {
      // опускаем для простоты; в реальном приложении можно логировать
    }
  },
  async load(): Promise<Article[]> {
    try {
      const value = await AsyncStorage.getItem(KEY);
      if (!value) return [];
      return JSON.parse(value);
    } catch {
      return [];
    }
  }
};


