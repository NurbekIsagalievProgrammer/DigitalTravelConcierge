import React, { useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "@app/App";
import { useGetTopHeadlinesQuery } from "@shared/api/newsApi";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@app/store";
import { toggleFavorite } from "@features/favorites/model/favoritesSlice";
import { WebView } from "react-native-webview";
import { format } from "date-fns";

type Props = NativeStackScreenProps<RootStackParamList, "ArticleDetails">;

export const ArticleDetailsPage: React.FC<Props> = ({ route }) => {
  const { articleId } = route.params;
  const dispatch = useDispatch();
  const favorites = useSelector((state: RootState) => state.favorites.items);

  // В реальном приложении лучше получать статью по id из стора/RTK Query кэша.
  const { data } = useGetTopHeadlinesQuery({
    page: 1,
    pageSize: 50
  });

  const article =
    data?.articles.find((a) => a.id === articleId) ?? favorites[articleId];

  const isFavorite = !!(article && favorites[article.id]);

  const formattedDate = useMemo(
    () =>
      article ? format(new Date(article.publishedAt), "dd.MM.yyyy HH:mm") : "",
    [article]
  );

  if (!article) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 16
        }}
      >
        <Text>Статья не найдена</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, padding: 16 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: "700", flex: 1 }}>
          {article.title}
        </Text>
        <TouchableOpacity onPress={() => dispatch(toggleFavorite(article))}>
          <Text style={{ fontSize: 22, marginLeft: 12 }}>
            {isFavorite ? "★" : "☆"}
          </Text>
        </TouchableOpacity>
      </View>

      {article.author ? (
        <Text style={{ marginBottom: 4, color: "#555" }}>
          Автор: {article.author}
        </Text>
      ) : null}
      <Text style={{ marginBottom: 8, fontSize: 12, color: "#999" }}>
        {formattedDate}
      </Text>

      {article.description ? (
        <Text style={{ marginBottom: 12 }}>{article.description}</Text>
      ) : null}

      {article.content ? (
        <Text style={{ marginBottom: 12 }}>{article.content}</Text>
      ) : null}

      <Text style={{ fontWeight: "600", marginBottom: 8 }}>
        Оригинал статьи:
      </Text>
      <View style={{ height: 400, borderRadius: 8, overflow: "hidden" }}>
        <WebView source={{ uri: article.url }} />
      </View>
    </ScrollView>
  );
};


