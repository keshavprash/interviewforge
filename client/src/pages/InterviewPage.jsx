import { Clock3, History, LoaderCircle, Play, Radio, Send, Square, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FeedbackViewer } from "../components/interview/FeedbackViewer.jsx";
import { InterviewAnalytics } from "../components/interview/InterviewAnalytics.jsx";
import { InterviewReport } from "../components/interview/InterviewReport.jsx";
import { TranscriptPanel } from "../components/interview/TranscriptPanel.jsx";
import { VoiceControls } from "../components/interview/VoiceControls.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import {
  endAIInterview,
  clearActiveInterview,
  fetchAIInterviewHistory,
  fetchInterviewAnalytics,
  fetchInterviewReport,
  fetchNextAIQuestion,
  restoreAIInterview,
  saveAITranscript,
  startAIInterview,
  submitAIAnswer,
  uploadRecording
} from "../features/interviews/interviewSlice.js";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition.js";
import { useSpeechSynthesis } from "../hooks/useSpeechSynthesis.js";
import { api } from "../services/api.js";

const formatTime = (seconds) => `${String(Math.floor(Math.max(0, seconds) / 60)).padStart(2, "0")}:${String(Math.max(0, seconds) % 60).padStart(2, "0")}`;

export function InterviewPage() {
  const dispatch = useDispatch();
  const { items, active, currentQuestion, feedback, report, analytics, remainingSeconds, transcriptSavedAt, status, error } = useSelector((state) => state.interviews);
  const [config, setConfig] = useState({ type: "technical", role: "Software Developer", difficulty: "medium", categories: "", customInstructions: "", questionCount: 5, timeLimitSeconds: 1800, categoryId: "", contextIds: [] });
  const [catalog, setCatalog] = useState([]);
  const [transcript, setTranscript] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [localError, setLocalError] = useState("");
  const [recorder, setRecorder] = useState(null);
  const answerStartedAtRef = useRef(Date.now());
  const timerEndedRef = useRef(false);
  const chunksRef = useRef([]);

  const appendTranscript = useCallback((text) => {
    setTranscript((current) => `${current} ${text}`.trim());
  }, []);
  const recognition = useSpeechRecognition({ onTranscript: appendTranscript });
  const speech = useSpeechSynthesis();

  useEffect(() => {
    dispatch(fetchAIInterviewHistory());
    dispatch(fetchInterviewAnalytics());
    api.get("/catalog").then(({ data }) => setCatalog(data.entries)).catch(() => setCatalog([]));
    const persistedId = window.localStorage.getItem("activeAIInterviewId");
    if (persistedId) {
      dispatch(restoreAIInterview(persistedId)).unwrap()
        .then((session) => {
          if (["active", "draft", "paused"].includes(session.interview.status)) dispatch(fetchNextAIQuestion(persistedId));
          else window.localStorage.removeItem("activeAIInterviewId");
        })
        .catch(() => window.localStorage.removeItem("activeAIInterviewId"));
    }
  }, [dispatch]);

  useEffect(() => {
    setSecondsLeft(remainingSeconds || 0);
    timerEndedRef.current = false;
  }, [remainingSeconds, active?._id]);

  useEffect(() => {
    if (!active || active.status === "completed" || secondsLeft <= 0) return undefined;
    const timer = window.setInterval(() => setSecondsLeft((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [active, secondsLeft]);

  useEffect(() => {
    if (!active?._id || active.status === "completed" || remainingSeconds <= 0 || secondsLeft !== 0 || timerEndedRef.current) return;
    timerEndedRef.current = true;
    recognition.stop();
    speech.stop();
    dispatch(endAIInterview({ id: active._id, durationSeconds: active.timeLimitSeconds }))
      .then(() => {
        window.localStorage.removeItem("activeAIInterviewId");
        dispatch(fetchAIInterviewHistory());
        dispatch(fetchInterviewAnalytics());
      });
  }, [active, dispatch, recognition, remainingSeconds, secondsLeft, speech]);

  useEffect(() => {
    if (!active?._id || !currentQuestion?._id) return undefined;
    const timeout = window.setTimeout(() => {
      dispatch(saveAITranscript({ id: active._id, questionId: currentQuestion._id, transcript }));
    }, 1200);
    return () => window.clearTimeout(timeout);
  }, [active?._id, currentQuestion?._id, dispatch, transcript]);

  useEffect(() => {
    if (currentQuestion?._id) {
      answerStartedAtRef.current = Date.now();
      setTranscript(currentQuestion.transcript || currentQuestion.answer || "");
    }
  }, [currentQuestion?._id, currentQuestion?.answer, currentQuestion?.transcript]);

  const handleStart = async () => {
    setLocalError("");
    try {
      const interview = await dispatch(startAIInterview({
        ...config,
        categories: config.categories.split(",").map((item) => item.trim()).filter(Boolean)
      })).unwrap();
      window.localStorage.setItem("activeAIInterviewId", interview._id);
      setSecondsLeft(interview.timeLimitSeconds);
      await dispatch(fetchNextAIQuestion(interview._id)).unwrap();
    } catch (startError) {
      setLocalError(startError.message || "Could not start the interview.");
    }
  };

  const handleSubmitAnswer = async () => {
    if (!transcript.trim()) {
      setLocalError("Add or dictate an answer before submitting.");
      return;
    }
    recognition.stop();
    setLocalError("");
    try {
      const result = await dispatch(submitAIAnswer({
        id: active._id,
        questionId: currentQuestion._id,
        answer: transcript.trim(),
        transcript: transcript.trim(),
        responseDurationSeconds: Math.floor((Date.now() - answerStartedAtRef.current) / 1000)
      })).unwrap();
      setTranscript("");
      if (result.interview.status === "completed") {
        window.localStorage.removeItem("activeAIInterviewId");
        dispatch(fetchAIInterviewHistory());
        dispatch(fetchInterviewAnalytics());
      } else {
        await dispatch(fetchNextAIQuestion(active._id)).unwrap();
      }
    } catch (submitError) {
      setLocalError(submitError.message || "Could not submit the answer.");
    }
  };

  const handleEnd = async () => {
    recognition.stop();
    speech.stop();
    if (!active?._id) return;
    try {
      await dispatch(endAIInterview({ id: active._id, durationSeconds: Math.max(0, (active.timeLimitSeconds || 0) - secondsLeft) })).unwrap();
      window.localStorage.removeItem("activeAIInterviewId");
      dispatch(fetchAIInterviewHistory());
      dispatch(fetchInterviewAnalytics());
    } catch (endError) {
      setLocalError(endError.message || "Could not end the interview.");
    }
  };

  const toggleRecording = async () => {
    if (recorder?.state === "recording") {
      recorder.stop();
      setRecorder(null);
      return;
    }
    if (!active?._id || !window.MediaRecorder) {
      setLocalError("Audio recording is unavailable in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        if (blob.size) dispatch(uploadRecording({ id: active._id, blob }));
        stream.getTracks().forEach((track) => track.stop());
      };
      mediaRecorder.start();
      setRecorder(mediaRecorder);
    } catch {
      setLocalError("Microphone access is required to record audio.");
    }
  };

  const handleHistorySelect = async (interview) => {
    setLocalError("");
    if (["active", "draft", "paused"].includes(interview.status)) {
      try {
        window.localStorage.setItem("activeAIInterviewId", interview._id);
        await dispatch(restoreAIInterview(interview._id)).unwrap();
        await dispatch(fetchNextAIQuestion(interview._id)).unwrap();
      } catch (resumeError) {
        setLocalError(resumeError.message || "Could not resume this interview.");
      }
      return;
    }
    dispatch(fetchInterviewReport(interview._id));
  };

  const sessionActive = active && active.status !== "completed";
  const busy = status === "loading";
  const categoryEntries = catalog.filter((item) => item.kind === "category");
  const contextEntries = catalog.filter((item) => item.kind !== "category" && (!config.categoryId || String(item.parent || "") === config.categoryId));

  return (
    <>
      <PageHeader title="AI Interview Simulator" subtitle="Resume-aware interviews with live voice, contextual follow-ups, persistent sessions, and detailed coaching." />
      {!sessionActive && !report && (
        <section className="rounded-xl bg-white p-5 shadow-soft dark:bg-slate-900">
          <div className="mb-5 flex items-center gap-2"><Sparkles className="text-teal-600" size={20} /><h2 className="font-semibold">Configure your interview</h2></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <label className="text-sm">Interview type<select aria-label="Interview type" className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={config.type} onChange={(event) => setConfig({ ...config, type: event.target.value })}><option value="hr">HR</option><option value="technical">Technical</option><option value="behavioral">Behavioral</option><option value="system_design">System design</option><option value="custom">Custom</option></select></label>
            <label className="text-sm">Target role<input aria-label="Target role" className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={config.role} onChange={(event) => setConfig({ ...config, role: event.target.value })} /></label>
            <label className="text-sm">Difficulty<select aria-label="Difficulty" className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={config.difficulty} onChange={(event) => setConfig({ ...config, difficulty: event.target.value })}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
            <label className="text-sm">Time limit<select aria-label="Time limit" className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={config.timeLimitSeconds} onChange={(event) => setConfig({ ...config, timeLimitSeconds: Number(event.target.value) })}><option value={900}>15 minutes</option><option value={1800}>30 minutes</option><option value={2700}>45 minutes</option><option value={3600}>60 minutes</option></select></label>
            <label className="text-sm lg:col-span-2">Preparation category<select aria-label="Preparation category" className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={config.categoryId} onChange={(event) => setConfig({ ...config, categoryId: event.target.value, contextIds: [] })}><option value="">General interview preparation</option>{categoryEntries.map((item) => <option value={item._id} key={item._id}>{item.name}</option>)}</select></label>
            <label className="text-sm lg:col-span-2">Exam, role, or company focus <span className="text-slate-400">(optional)</span><select multiple aria-label="Interview contexts" className="mt-1 min-h-24 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={config.contextIds} onChange={(event) => setConfig({ ...config, contextIds: Array.from(event.target.selectedOptions, (option) => option.value) })}>{contextEntries.map((item) => <option value={item._id} key={item._id}>{item.name} ({item.kind})</option>)}</select></label>
            <label className="text-sm lg:col-span-2">Question categories <span className="text-slate-400">(comma-separated)</span><input className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" placeholder="APIs, system design, leadership" value={config.categories} onChange={(event) => setConfig({ ...config, categories: event.target.value })} /></label>
            <label className="text-sm">Core questions <span className="text-slate-400">(+ follow-ups)</span><select className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={config.questionCount} onChange={(event) => setConfig({ ...config, questionCount: Number(event.target.value) })}>{[3, 5, 7, 10].map((count) => <option key={count} value={count}>{count}</option>)}</select></label>
            <button type="button" disabled={busy || (config.type === "custom" && !config.customInstructions.trim() && !config.categoryId)} onClick={handleStart} className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 font-medium text-white hover:bg-teal-800 disabled:opacity-50">{busy ? <LoaderCircle className="animate-spin" size={18} /> : <Play size={18} />} Start AI interview</button>
            {config.type === "custom" && <label className="text-sm md:col-span-2 lg:col-span-4">Custom interview instructions<textarea className="mt-1 min-h-24 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={config.customInstructions} onChange={(event) => setConfig({ ...config, customInstructions: event.target.value })} placeholder="Describe the topics, role context, and skills you want the interviewer to assess." /></label>}
          </div>
          <p className="mt-4 text-xs text-slate-500">Questions automatically use skills detected from your latest uploaded resume when available.</p>
        </section>
      )}

      {(localError || error) && <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300" role="alert">{localError || error}</div>}

      {sessionActive && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900 p-4 text-white dark:bg-slate-800">
            <div><p className="text-xs uppercase tracking-wide text-slate-400">Live session</p><h2 className="font-semibold capitalize">{active.type.replace("_", " ")} · {active.role}</h2></div>
            <div className={`flex items-center gap-2 rounded-lg px-3 py-2 font-mono text-lg ${secondsLeft < 120 ? "bg-rose-600" : "bg-white/10"}`}><Clock3 size={18} /> {formatTime(secondsLeft)}</div>
            <button type="button" onClick={toggleRecording} className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm"><Radio className={recorder?.state === "recording" ? "animate-pulse text-rose-400" : ""} size={16} /> {recorder?.state === "recording" ? "Stop audio" : "Record session"}</button>
            <button type="button" onClick={handleEnd} className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-3 py-2 text-sm"><Square size={16} /> End interview</button>
          </div>

          {currentQuestion ? (
            <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
              <div className="space-y-4">
                <article className="rounded-xl bg-gradient-to-br from-teal-800 to-cyan-800 p-6 text-white shadow-soft">
                  <div className="mb-3 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-white/15 px-2 py-1 capitalize">{currentQuestion.category}</span><span className="rounded-full bg-white/15 px-2 py-1 capitalize">{active.difficulty}</span>{currentQuestion.parentQuestion && <span className="rounded-full bg-amber-400/20 px-2 py-1 text-amber-100">Contextual follow-up</span>}</div>
                  <p className="text-xl font-semibold leading-8">{currentQuestion.prompt}</p>
                </article>
                <VoiceControls recognition={recognition} speech={speech} question={currentQuestion.prompt} />
                <button type="button" disabled={busy || !transcript.trim()} onClick={handleSubmitAnswer} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-3 font-medium text-white hover:bg-orange-700 disabled:opacity-50">{busy ? <LoaderCircle className="animate-spin" size={18} /> : <Send size={18} />} Submit answer & continue</button>
              </div>
              <TranscriptPanel transcript={transcript} interimTranscript={recognition.interimTranscript} onChange={setTranscript} savedAt={transcriptSavedAt} />
            </div>
          ) : <div className="rounded-xl bg-white p-8 text-center dark:bg-slate-900"><LoaderCircle className="mx-auto animate-spin text-teal-600" /><p className="mt-3 text-sm text-slate-500">Preparing your next question…</p></div>}
          <FeedbackViewer feedback={feedback} />
        </section>
      )}

      {report && <div className="mt-6"><InterviewReport report={report} interview={active} /><button type="button" onClick={() => dispatch(clearActiveInterview())} className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium dark:border-slate-700">Start another interview</button></div>}
      <div className="mt-6"><InterviewAnalytics analytics={analytics} compact /></div>

      <section className="mt-6">
        <h2 className="mb-3 flex items-center gap-2 font-semibold"><History size={19} /> Interview history</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((interview) => (
            <button type="button" onClick={() => handleHistorySelect(interview)} className="rounded-xl bg-white p-5 text-left shadow-soft transition hover:-translate-y-0.5 dark:bg-slate-900" key={interview._id}>
              <div className="flex items-start justify-between"><div><h3 className="font-semibold capitalize">{interview.type.replace("_", " ")} interview</h3><p className="text-sm text-slate-500">{interview.role} · {interview.difficulty}</p></div><strong className="text-3xl text-teal-700 dark:text-teal-400">{interview.report?.overallScore || 0}</strong></div>
              <div className="mt-4 flex justify-between text-xs text-slate-500"><span>{new Date(interview.createdAt).toLocaleDateString()}</span><span className="capitalize">{interview.status}</span></div>
            </button>
          ))}
          {status !== "loading" && !items.length && <p className="text-sm text-slate-500">No interview sessions yet.</p>}
        </div>
      </section>
    </>
  );
}
