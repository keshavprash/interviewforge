import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api.js";

export const fetchResumes = createAsyncThunk("resumes/fetch", async () => {
  const { data } = await api.get("/resumes");
  return data.resumes;
});

export const uploadResume = createAsyncThunk("resumes/upload", async (file) => {
  const formData = new FormData();
  formData.append("resume", file);
  const { data } = await api.post("/resumes", formData, { headers: { "Content-Type": "multipart/form-data" } });
  return data.resume;
});

const resumeSlice = createSlice({
  name: "resumes",
  initialState: { items: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchResumes.fulfilled, (state, action) => {
      state.items = action.payload;
      state.status = "succeeded";
      state.error = null;
    });
    builder.addCase(uploadResume.fulfilled, (state, action) => {
      state.items.unshift(action.payload);
      state.status = "succeeded";
      state.error = null;
    });
    builder.addMatcher(
      (action) => ["resumes/fetch/pending", "resumes/upload/pending"].includes(action.type),
      (state) => { state.status = "loading"; state.error = null; }
    );
    builder.addMatcher(
      (action) => ["resumes/fetch/rejected", "resumes/upload/rejected"].includes(action.type),
      (state, action) => { state.status = "failed"; state.error = action.error?.message || "Resume request failed"; }
    );
  }
});

export default resumeSlice.reducer;
