import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Image,
  Platform,
  Alert
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "@app/App";
import {
  useGetTopHeadlinesQuery,
  Article
} from "@shared/api/newsApi";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@app/store";
import { toggleFavorite } from "@features/favorites/model/favoritesSlice";
import { format } from "date-fns";
import { logout } from "@processes/auth/model/authSlice";
import { scheduleNewsNotification } from "@shared/notifications/notifications";

type Props = NativeStackScreenProps<RootStackParamList, "NewsList">;

const PAGE_SIZE = 20;

export const NewsListPage: React.FC<Props> = ({ navigation }) => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState<string | undefined>();
  const [dateTo, setDateTo] = useState<string | undefined>();

  const { data, isLoading, isFetching, error, refetch } =
    useGetTopHeadlinesQuery(
      {
        page,
        pageSize: PAGE_SIZE,
        q: search || undefined,
        from: dateFrom,
        to: dateTo
      },
      {
        // Перезапрашиваем при изменении параметров
        refetchOnMountOrArgChange: true
      }
    );

  const dispatch = useDispatch();
  const favorites = useSelector((state: RootState) => state.favorites.items);

  const articles = data?.articles ?? [];

  const loadMore = () => {
    if (!isFetching && articles.length >= PAGE_SIZE * page) {
      setPage((prev) => prev + 1);
    }
  };

  const onRefresh = useCallback(() => {
    setPage(1);
    refetch();
  }, [refetch]);

  const renderItem = ({ item }: { item: Article }) => {
    const isFavorite = !!favorites[item.id];
    return (
      <TouchableOpacity
        style={{
          padding: 12,
          borderBottomWidth: 1,
          borderBottomColor: "#eee"
        }}
        onPress={() =>
          navigation.navigate("ArticleDetails", { articleId: item.id })
        }
      >
        <View style={{ flexDirection: "row" }}>
          {item.urlToImage ? (
            <Image
              source={{ uri: item.urlToImage }}
              style={{
                width: 72,
                height: 72,
                borderRadius: 8,
                marginRight: 8,
                backgroundColor: "#e5e7eb"
              }}
            />
          ) : null}
          <View style={{ flex: 1 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between"
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  flex: 1,
                  marginRight: 8
                }}
              >
                {item.title}
              </Text>
              <TouchableOpacity onPress={() => dispatch(toggleFavorite(item))}>
                <Text style={{ fontSize: 18 }}>
                  {isFavorite ? "★" : "☆"}
                </Text>
              </TouchableOpacity>
            </View>
            {item.description ? (
              <Text style={{ marginTop: 4, color: "#555" }}>
                {item.description}
              </Text>
            ) : null}
            <Text style={{ marginTop: 4, fontSize: 12, color: "#999" }}>
              {format(new Date(item.publishedAt), "dd.MM.yyyy HH:mm")}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 12, borderBottomWidth: 1, borderBottomColor: "#eee" }}>
        <TextInput
          placeholder="Поиск по заголовку или ключевым словам"
          value={search}
          onChangeText={setSearch}
          style={{
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 8,
            marginBottom: 8
          }}
          returnKeyType="search"
          onSubmitEditing={() => {
            setPage(1);
            refetch();
          }}
        />
        <View
          style={{
            flexDirection: "row",
            marginTop: 8
          }}
        >
          <TextInput
            placeholder="От даты (YYYY-MM-DD)"
            value={dateFrom}
            onChangeText={setDateFrom}
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 6,
              marginRight: 4
            }}
          />
          <TextInput
            placeholder="До даты (YYYY-MM-DD)"
            value={dateTo}
            onChangeText={setDateTo}
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 6,
              marginLeft: 4
            }}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 8
          }}
        >
          <TouchableOpacity
            onPress={() => navigation.navigate("Favorites")}
          >
            <Text style={{ color: "#1d4ed8" }}>Избранное</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate("FileCenter")}
          >
            <Text style={{ color: "#1d4ed8" }}>Файлы</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => dispatch(logout())}
          >
            <Text style={{ color: "#b91c1c" }}>Выйти</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          onPress={async () => {
            setPage(1);
            // Форсируем перезапрос с новыми параметрами фильтров
            try {
              await refetch();
            } catch (err) {
              console.error("Ошибка применения фильтров:", err);
            }
          }}
          disabled={isFetching}
          style={{
            marginTop: 8,
            paddingVertical: 8,
            paddingHorizontal: 12,
            backgroundColor: isFetching ? "#94a3b8" : "#1d4ed8",
            borderRadius: 8,
            alignItems: "center"
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>
            {isFetching ? "Применение..." : "Применить фильтры"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={async () => {
            try {
              await scheduleNewsNotification();
            } catch (error: any) {
              console.error("Ошибка отправки уведомления:", error);
              // Показываем пользователю понятное сообщение
              if (Platform.OS === "web") {
                Alert.alert(
                  "Информация",
                  "Уведомления работают только на мобильных устройствах. Откройте приложение на iOS или Android."
                );
              } else {
                Alert.alert(
                  "Ошибка",
                  `Не удалось отправить уведомление: ${error?.message || "Неизвестная ошибка"}`
                );
              }
            }
          }}
          style={{
            marginTop: 4,
            paddingVertical: 8,
            paddingHorizontal: 12,
            backgroundColor: "#16a34a",
            borderRadius: 8,
            alignItems: "center"
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "600" }}>
            Отправить тестовое уведомление
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading && !data ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          <ActivityIndicator size="large" />
        </View>
      ) : error ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            padding: 16
          }}
        >
          <Text style={{ marginBottom: 12, textAlign: "center" }}>
            Ошибка загрузки новостей
          </Text>
          <TouchableOpacity
            onPress={() => refetch()}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              backgroundColor: "#1d4ed8",
              borderRadius: 8
            }}
          >
            <Text style={{ color: "#fff" }}>Повторить</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={articles}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl refreshing={isFetching} onRefresh={onRefresh} />
          }
          ListFooterComponent={
            isFetching ? (
              <View style={{ paddingVertical: 16 }}>
                <ActivityIndicator />
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
};


