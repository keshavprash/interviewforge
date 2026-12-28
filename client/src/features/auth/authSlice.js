import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api.js";

export const login = createAsyncThunk("auth/login", async (payload) => {
  const { data } = await api.post("/auth/login", payload);
  if (data.token) window.sessionStorage.setItem("interviewos_token", data.token);
  return data.user;
});


export const register = createAsyncThunk("auth/register", async (payload) => {
  const { data } = await api.post("/auth/register", payload);
  if (data.token) window.sessionStorage.setItem("interviewos_token", data.token);
  return data.user;
});


export const fetchMe = createAsyncThunk("auth/me", async (_payload, { rejectWithValue }) => {

  try {
    const { data } = await api.get("/auth/me");
    return data.user;
  } catch (err) {
    // Ensure the rejection reason is consistent for UI.
    const message = err?.response?.data?.message || err?.message || "Authentication failed";
    return rejectWithValue(message);
  }
});




export const logout = createAsyncThunk("auth/logout", async () => {
  try {
    await api.post("/auth/logout");
  } catch {
    // Clearing the local session must not depend on the API being reachable.
  } finally {
    window.sessionStorage.removeItem("interviewos_token");
  }
});

export const updateProfile = createAsyncThunk("auth/updateProfile", async (payload) => {
  const { data } = await api.patch("/users/profile", payload);
  return data.user;
});

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, status: "idle", hydrated: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "succeeded";
        state.hydrated = true;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "succeeded";
        state.hydrated = true;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = "succeeded";
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        state.hydrated = true;
      })
      .addCase(fetchMe.rejected, (state, action) => {
        state.user = null;
        state.hydrated = true;
        state.status = "failed";

        state.error = action.payload || action.error?.message || null;
      })



      .addCase(logout.fulfilled, (state) => {
        state.user = null;
      })
      .addMatcher(
        (action) => ["auth/login/pending", "auth/register/pending", "auth/updateProfile/pending"].includes(action.type),
        (state) => { state.status = "loading"; state.error = null; }
      )
      .addMatcher(
        (action) => ["auth/login/rejected", "auth/register/rejected", "auth/updateProfile/rejected"].includes(action.type),
        (state, action) => { state.status = "failed"; state.error = action.error?.message || "Authentication failed"; }
      );
  }
});

export default authSlice.reducer;
