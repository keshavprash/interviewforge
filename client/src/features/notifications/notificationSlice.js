import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api.js";

export const fetchNotifications = createAsyncThunk("notifications/fetch", async () => {
  const { data } = await api.get("/notifications");
  return data;
});

export const markAllNotificationsRead = createAsyncThunk("notifications/readAll", async () => {
  await api.patch("/notifications/read-all");
});

export const markNotificationRead = createAsyncThunk("notifications/readOne", async (id) => {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data.notification;
});

const makeId = () => {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `notif_${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

const notificationSlice = createSlice({
  name: "notifications",
  initialState: { items: [], unreadCount: 0, status: "idle", error: null },
  reducers: {
    pushNotification: (state, action) => {
      const item = { id: action.payload._id || makeId(), ...action.payload };
      state.items = state.items.filter((existing) => (existing._id || existing.id) !== (item._id || item.id));
      state.items.unshift(item);
      state.items = state.items.slice(0, 5);
      if (!item.readAt) state.unreadCount += 1;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.items = action.payload.notifications;
        state.unreadCount = action.payload.unreadCount;
        state.status = "succeeded";
      })
      .addCase(fetchNotifications.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const index = state.items.findIndex((item) => item._id === action.payload._id);
        if (index >= 0 && !state.items[index].readAt) state.unreadCount = Math.max(0, state.unreadCount - 1);
        if (index >= 0) state.items[index] = action.payload;
      })
      .addCase(markAllNotificationsRead.fulfilled, (state) => {
        const readAt = new Date().toISOString();
        state.items.forEach((item) => { item.readAt ||= readAt; });
        state.unreadCount = 0;
      });
  }
});

export const { pushNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
