import reducer, {
  toggleFavorite,
  setFavorites
} from "../src/features/favorites/model/favoritesSlice";

const article = {
  id: "1",
  title: "Test",
  description: "Desc",
  url: "https://example.com",
  publishedAt: new Date().toISOString()
};

describe("web favoritesSlice", () => {
  it("should handle initial state", () => {
    const state = reducer(undefined, { type: "unknown" });
    expect(state.items).toEqual({});
  });

  it("should toggle favorite add/remove", () => {
    const added = reducer(undefined, toggleFavorite(article as any));
    expect(added.items["1"]).toBeDefined();
    const removed = reducer(added, toggleFavorite(article as any));
    expect(removed.items["1"]).toBeUndefined();
  });

  it("should set favorites list", () => {
    const state = reducer(
      undefined,
      setFavorites([article] as any)
    );
    expect(Object.keys(state.items)).toContain("1");
  });
});


