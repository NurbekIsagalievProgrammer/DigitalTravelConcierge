import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AuthState {
  isAuthenticated: boolean;
  lastAuthMethod?: "biometric" | "manual";
}

const initialState: AuthState = {
  isAuthenticated: false
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthenticated(state, action: PayloadAction<{ method: AuthState["lastAuthMethod"] }>) {
      state.isAuthenticated = true;
      state.lastAuthMethod = action.payload.method;
    },
    logout(state) {
      state.isAuthenticated = false;
      state.lastAuthMethod = undefined;
    }
  }
});

export const { setAuthenticated, logout } = authSlice.actions;
export default authSlice.reducer;


