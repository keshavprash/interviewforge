import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api.js";

export const fetchChallenges = createAsyncThunk("coding/challenges", async () => {
  const { data } = await api.get("/coding/challenges");
  return data.challenges;
});

export const submitCode = createAsyncThunk("coding/submit", async ({ id, language, code }) => {
  const { data } = await api.post(`/coding/challenges/${id}/submit`, { language, code });
  return data.submission;
});

export const fetchLeaderboard = createAsyncThunk("coding/leaderboard", async () => {
  const { data } = await api.get("/coding/leaderboard");
  return data.leaders;
});

const codingSlice = createSlice({
  name: "coding",
  initialState: { challenges: [], leaderboard: [], lastSubmission: null, status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchChallenges.fulfilled, (state, action) => {
      state.challenges = action.payload;
    });
    builder.addCase(fetchLeaderboard.fulfilled, (state, action) => {
      state.leaderboard = action.payload;
    });
    builder.addCase(submitCode.fulfilled, (state, action) => {
      state.lastSubmission = action.payload;
    });
    builder.addMatcher(
      (action) => action.type.startsWith("coding/") && action.type.endsWith("/pending"),
      (state) => { state.status = "loading"; state.error = null; }
    );
    builder.addMatcher(
      (action) => action.type.startsWith("coding/") && action.type.endsWith("/fulfilled"),
      (state) => { state.status = "succeeded"; }
    );
    builder.addMatcher(
      (action) => action.type.startsWith("coding/") && action.type.endsWith("/rejected"),
      (state, action) => { state.status = "failed"; state.error = action.error.message; }
    );
  }
});

export default codingSlice.reducer;
