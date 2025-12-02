import React from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "@app/App";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@app/store";
import { toggleFavorite } from "@features/favorites/model/favoritesSlice";
import { format } from "date-fns";

type Props = NativeStackScreenProps<RootStackParamList, "Favorites">;

export const FavoritesPage: React.FC<Props> = ({ navigation }) => {
  const favorites = useSelector((state: RootState) =>
    Object.values(state.favorites.items)
  );
  const dispatch = useDispatch();

  return (
    <View style={{ flex: 1 }}>
      {favorites.length === 0 ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            padding: 16
          }}
        >
          <Text style={{ textAlign: "center" }}>
            У вас пока нет избранных статей.
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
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
                <TouchableOpacity
                  onPress={() => dispatch(toggleFavorite(item))}
                >
                  <Text style={{ fontSize: 18 }}>★</Text>
                </TouchableOpacity>
              </View>
              <Text style={{ marginTop: 4, fontSize: 12, color: "#999" }}>
                {format(new Date(item.publishedAt), "dd.MM.yyyy HH:mm")}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};


