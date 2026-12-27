import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../services/api.js";

export const fetchInterviews = createAsyncThunk("interviews/fetch", async () => {
  const { data } = await api.get("/interviews");
  return data.interviews;
});

export const startInterview = createAsyncThunk("interviews/start", async (payload) => {
  const { data } = await api.post("/interviews", payload);
  return data.interview;
});

export const submitInterview = createAsyncThunk("interviews/submit", async ({ id, answers, durationSeconds }) => {
  const { data } = await api.post(`/interviews/${id}/submit`, { answers, durationSeconds });
  return data.interview;
});

export const uploadRecording = createAsyncThunk("interviews/recording", async ({ id, blob }) => {
  const formData = new FormData();
  formData.append("recording", blob, "interview.webm");
  const { data } = await api.post(`/interviews/${id}/recording`, formData, { headers: { "Content-Type": "multipart/form-data" } });
  return data.interview;
});

export const fetchAIInterviewHistory = createAsyncThunk("interviews/fetchAIHistory", async () => {
  const { data } = await api.get("/interviews/v2", { params: { limit: 50 } });
  return data.interviews;
});

export const startAIInterview = createAsyncThunk("interviews/startAI", async (payload) => {
  const { data } = await api.post("/interviews/v2", payload);
  return data.interview;
});

export const restoreAIInterview = createAsyncThunk("interviews/restoreAI", async (id) => {
  const { data } = await api.get(`/interviews/v2/${id}/session`);
  return data;
});

export const fetchNextAIQuestion = createAsyncThunk("interviews/nextAIQuestion", async (id) => {
  const { data } = await api.get(`/interviews/v2/${id}/next`);
  return data;
});

export const submitAIAnswer = createAsyncThunk("interviews/submitAIAnswer", async ({ id, ...payload }) => {
  const { data } = await api.post(`/interviews/v2/${id}/answer`, payload);
  return data;
});

export const endAIInterview = createAsyncThunk("interviews/endAI", async ({ id, durationSeconds }) => {
  const { data } = await api.post(`/interviews/v2/${id}/end`, { durationSeconds });
  return data.interview;
});

export const saveAITranscript = createAsyncThunk("interviews/saveTranscript", async ({ id, transcript, questionId }) => {
  const { data } = await api.patch(`/interviews/v2/${id}/transcript`, { transcript, questionId });
  return data;
});

export const fetchInterviewReport = createAsyncThunk("interviews/fetchReport", async (id) => {
  const { data } = await api.get(`/interviews/v2/${id}/report`);
  return data;
});

export const fetchInterviewAnalytics = createAsyncThunk("interviews/fetchAnalytics", async () => {
  const { data } = await api.get("/interviews/v2/analytics");
  return data.analytics;
});

const interviewSlice = createSlice({
  name: "interviews",
  initialState: {
    items: [],
    active: null,
    currentQuestion: null,
    feedback: null,
    report: null,
    analytics: null,
    remainingSeconds: 0,
    status: "idle",
    error: null,
    transcriptSavedAt: null
  },
  reducers: {
    clearInterviewError: (state) => { state.error = null; },
    clearActiveInterview: (state) => {
      state.active = null;
      state.currentQuestion = null;
      state.feedback = null;
      state.report = null;
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchInterviews.fulfilled, (state, action) => {
      state.items = action.payload;
    });
    builder.addCase(startInterview.fulfilled, (state, action) => {
      state.active = action.payload;
    });
    builder.addCase(submitInterview.fulfilled, (state, action) => {
      state.items.unshift(action.payload);
      state.active = null;
    });
    builder.addCase(uploadRecording.fulfilled, (state, action) => {
      state.active = action.payload;
    });
    builder.addCase(fetchAIInterviewHistory.fulfilled, (state, action) => {
      state.items = action.payload;
    });
    builder.addCase(startAIInterview.fulfilled, (state, action) => {
      state.active = action.payload;
      state.currentQuestion = null;
      state.feedback = null;
      state.report = null;
    });
    builder.addCase(restoreAIInterview.fulfilled, (state, action) => {
      state.active = action.payload.interview;
      state.currentQuestion = null;
      state.feedback = null;
      state.report = null;
      state.remainingSeconds = action.payload.remainingSeconds;
    });
    builder.addCase(fetchNextAIQuestion.fulfilled, (state, action) => {
      state.currentQuestion = action.payload.nextQuestion;
      state.remainingSeconds = action.payload.remainingSeconds;
    });
    builder.addCase(submitAIAnswer.fulfilled, (state, action) => {
      state.active = action.payload.interview;
      state.feedback = action.payload.feedback;
      state.currentQuestion = null;
      if (action.payload.interview.status === "completed") state.report = action.payload.interview.report;
    });
    builder.addCase(endAIInterview.fulfilled, (state, action) => {
      state.active = action.payload;
      state.currentQuestion = null;
      state.report = action.payload.report;
      state.items = [action.payload, ...state.items.filter((item) => item._id !== action.payload._id)];
    });
    builder.addCase(saveAITranscript.fulfilled, (state, action) => {
      state.transcriptSavedAt = action.payload.transcriptUpdatedAt;
    });
    builder.addCase(fetchInterviewReport.fulfilled, (state, action) => {
      state.report = action.payload.report;
      state.active = action.payload.interview;
    });
    builder.addCase(fetchInterviewAnalytics.fulfilled, (state, action) => {
      state.analytics = action.payload;
    });
    builder.addMatcher(
      (action) => action.type.startsWith("interviews/") && action.type.endsWith("/pending") && !action.type.includes("saveTranscript"),
      (state) => { state.status = "loading"; state.error = null; }
    );
    builder.addMatcher(
      (action) => action.type.startsWith("interviews/") && action.type.endsWith("/fulfilled") && !action.type.includes("saveTranscript"),
      (state) => { state.status = "succeeded"; }
    );
    builder.addMatcher(
      (action) => action.type.startsWith("interviews/") && action.type.endsWith("/rejected"),
      (state, action) => { state.status = "failed"; state.error = action.error?.message || "Interview request failed"; }
    );
  }
});

export const { clearActiveInterview, clearInterviewError } = interviewSlice.actions;
export default interviewSlice.reducer;
