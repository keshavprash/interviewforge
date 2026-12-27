import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api.js";

export const fetchAdmin = createAsyncThunk("admin/fetch", async () => {
  const [analytics, users, questions, catalog] = await Promise.all([api.get("/admin/analytics"), api.get("/admin/users"), api.get("/admin/questions"), api.get("/admin/catalog")]);
  return { metrics: analytics.data.metrics, users: users.data.users, questions: questions.data.questions, catalog: catalog.data.entries };
});

export const updateUserRole = createAsyncThunk("admin/updateRole", async ({ id, role }) => {
  const { data } = await api.patch(`/admin/users/${id}/role`, { role });
  return data.user;
});

export const createQuestion = createAsyncThunk("admin/createQuestion", async (payload) => {
  const { data } = await api.post("/admin/questions", payload);
  return data.question;
});

export const createCatalogEntry = createAsyncThunk("admin/createCatalog", async (payload) => {
  const { data } = await api.post("/admin/catalog", payload);
  return data.entry;
});

export const updateCatalogEntry = createAsyncThunk("admin/updateCatalog", async ({ id, ...updates }) => {
  const { data } = await api.patch(`/admin/catalog/${id}`, updates);
  return data.entry;
});

const adminSlice = createSlice({
  name: "admin",
  initialState: { metrics: {}, users: [], questions: [], catalog: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdmin.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchAdmin.fulfilled, (state, action) => { Object.assign(state, action.payload); state.status = "succeeded"; })
      .addCase(fetchAdmin.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })
      .addCase(updateUserRole.fulfilled, (state, action) => {
        const index = state.users.findIndex((user) => user._id === action.payload._id);
        if (index >= 0) state.users[index] = action.payload;
      })
      .addCase(createQuestion.fulfilled, (state, action) => { state.questions.unshift(action.payload); });
    builder.addCase(createCatalogEntry.fulfilled, (state, action) => { state.catalog.push(action.payload); state.metrics.catalogEntries = (state.metrics.catalogEntries || 0) + 1; });
    builder.addCase(updateCatalogEntry.fulfilled, (state, action) => { const index = state.catalog.findIndex((item) => item._id === action.payload._id); if (index >= 0) state.catalog[index] = action.payload; });
    builder.addMatcher(
      (action) => ["admin/updateRole/rejected", "admin/createQuestion/rejected", "admin/createCatalog/rejected", "admin/updateCatalog/rejected"].includes(action.type),
      (state, action) => { state.error = action.error.message; }
    );
  }
});

export default adminSlice.reducer;
