import React, { useEffect, useMemo } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Provider } from "react-redux";
import { StatusBar } from "expo-status-bar";
import { store } from "@app/store";
import { NewsListPage } from "@pages/news-list";
import { ArticleDetailsPage } from "@pages/article-details";
import { FavoritesPage } from "@pages/favorites";
import { AuthGate } from "@processes/auth/AuthGate";
import { FileCenterPage } from "@pages/file-center";
import { favoritesStorage } from "@shared/storage/favoritesStorage";
import { setFavorites } from "@features/favorites/model/favoritesSlice";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@app/store";
import { setupNotifications } from "@shared/notifications/notifications";
import { Platform } from "react-native";

export type RootStackParamList = {
  NewsList: undefined;
  ArticleDetails: { articleId: string };
  Favorites: undefined;
  FileCenter: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Мемоизированный селектор для избранного
const selectFavoritesItems = (state: RootState) => state.favorites.items;

const Bootstrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useDispatch();
  // Получаем объект избранного
  const favoritesItems = useSelector(selectFavoritesItems);
  // Мемоизируем массив значений, чтобы избежать лишних перерендеров
  const favorites = useMemo(
    () => Object.values(favoritesItems),
    [favoritesItems]
  );

  useEffect(() => {
    (async () => {
      const favorites = await favoritesStorage.load();
      dispatch(setFavorites(favorites));
    })();
  }, [dispatch]);

  // Сохранение избранного при изменении
  useEffect(() => {
    favoritesStorage.save(favorites);
  }, [favorites]);

  // Регистрация push-уведомлений (только на мобильных платформах)
  useEffect(() => {
    if (Platform.OS !== "web") {
      setupNotifications().catch(() => {
        // в демо-версии просто игнорируем ошибки
      });
    }
  }, []);

  return <>{children}</>;
};

export default function App() {
  return (
    <Provider store={store}>
      <AuthGate>
        <Bootstrap>
          <NavigationContainer>
            <StatusBar style="dark" />
            <Stack.Navigator>
              <Stack.Screen
                name="NewsList"
                component={NewsListPage}
                options={{ title: "Новости" }}
              />
              <Stack.Screen
                name="ArticleDetails"
                component={ArticleDetailsPage}
                options={{ title: "Статья" }}
              />
              <Stack.Screen
                name="Favorites"
                component={FavoritesPage}
                options={{ title: "Избранное" }}
              />
              <Stack.Screen
                name="FileCenter"
                component={FileCenterPage}
                options={{ title: "Файлы" }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </Bootstrap>
      </AuthGate>
    </Provider>
  );
}


