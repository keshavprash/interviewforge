import { configureStore } from "@reduxjs/toolkit";
import adminReducer from "../features/admin/adminSlice.js";
import authReducer from "../features/auth/authSlice.js";
import codingReducer from "../features/coding/codingSlice.js";
import dashboardReducer from "../features/dashboard/dashboardSlice.js";
import interviewReducer from "../features/interviews/interviewSlice.js";
import notificationReducer from "../features/notifications/notificationSlice.js";
import resumeReducer from "../features/resume/resumeSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    resumes: resumeReducer,
    interviews: interviewReducer,
    coding: codingReducer,
    admin: adminReducer,
    notifications: notificationReducer
  }
});
