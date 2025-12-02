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

describe("favoritesSlice", () => {
  it("should handle initial state", () => {
    const state = reducer(undefined, { type: "unknown" });
    expect(state.items).toEqual({});
  });

  it("should toggle favorite add", () => {
    const state = reducer(undefined, toggleFavorite(article as any));
    expect(state.items["1"]).toBeDefined();
  });

  it("should toggle favorite remove", () => {
    const initial = reducer(undefined, toggleFavorite(article as any));
    const state = reducer(initial, toggleFavorite(article as any));
    expect(state.items["1"]).toBeUndefined();
  });

  it("should set favorites list", () => {
    const state = reducer(
      undefined,
      setFavorites([article] as any)
    );
    expect(Object.keys(state.items)).toContain("1");
  });
});


