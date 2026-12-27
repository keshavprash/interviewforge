import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { InterviewAnalytics } from "../components/interview/InterviewAnalytics.jsx";
import { MetricCard } from "../components/MetricCard.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { fetchInterviewAnalytics } from "../features/interviews/interviewSlice.js";

export function AnalyticsPage() {
  const dispatch = useDispatch();
  const { analytics, status, error } = useSelector((state) => state.interviews);
  useEffect(() => { dispatch(fetchInterviewAnalytics()); }, [dispatch]);
  return (
    <>
      <PageHeader title="Analytics" subtitle="See how your interview practice changes over time." />
      {status === "loading" && !analytics && <p className="mb-4 text-sm text-slate-500">Loading analytics…</p>}
      {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <MetricCard label="Completed interviews" value={analytics?.totalInterviews || 0} />
        <MetricCard label="Average score" value={analytics?.averageScore || 0} tone="blue" />
        <MetricCard label="Practice minutes" value={analytics?.totalPracticeMinutes || 0} tone="coral" />
      </div>
      <InterviewAnalytics analytics={analytics} />
    </>
  );
}
