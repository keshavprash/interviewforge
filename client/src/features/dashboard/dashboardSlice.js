import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api.js";

export const fetchDashboard = createAsyncThunk("dashboard/fetch", async () => {
  const { data } = await api.get("/dashboard");
  return data;
});

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState: { data: null, status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchDashboard.pending, (state) => {
      state.status = "loading";
    });
    builder.addCase(fetchDashboard.fulfilled, (state, action) => {
      state.data = action.payload;
      state.status = "succeeded";
      state.error = null;
    });
    builder.addCase(fetchDashboard.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.error.message;
    });
  }
});

export default dashboardSlice.reducer;
