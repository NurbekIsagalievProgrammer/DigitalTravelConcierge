import reducer, {
  setAuthenticated,
  logout
} from "../src/processes/auth/model/authSlice";

describe("authSlice", () => {
  it("should handle initial state", () => {
    const state = reducer(undefined, { type: "unknown" });
    expect(state.isAuthenticated).toBe(false);
  });

  it("should set authenticated with method", () => {
    const state = reducer(
      undefined,
      setAuthenticated({ method: "biometric" })
    );
    expect(state.isAuthenticated).toBe(true);
    expect(state.lastAuthMethod).toBe("biometric");
  });

  it("should logout", () => {
    const authed = reducer(
      undefined,
      setAuthenticated({ method: "manual" })
    );
    const state = reducer(authed, logout());
    expect(state.isAuthenticated).toBe(false);
    expect(state.lastAuthMethod).toBeUndefined();
  });
});


