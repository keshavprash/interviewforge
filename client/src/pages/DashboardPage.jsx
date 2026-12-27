import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MetricCard } from "../components/MetricCard.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { InterviewAnalytics } from "../components/interview/InterviewAnalytics.jsx";
import { fetchDashboard } from "../features/dashboard/dashboardSlice.js";
import { ScoreLineChart } from "../components/ScoreLineChart.jsx";

export function DashboardPage() {
  const dispatch = useDispatch();
  const { data, status, error } = useSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);

  const resumeScores = data?.resumeScores || [];
  const interviews = data?.interviews || [];
  const submissions = data?.submissions || [];

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Track resume quality, interview performance, and coding consistency." />
      {status === "loading" && !data && <p className="mb-4 text-sm text-slate-500">Loading your dashboard…</p>}
      {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Latest ATS score" value={resumeScores.at(-1)?.score || 0} />
        <MetricCard label="Mock interviews" value={interviews.length} tone="blue" />
        <MetricCard label="Code submissions" value={submissions.length} tone="coral" />
      </div>
      <section className="mt-6 rounded-lg bg-white p-5 shadow-soft dark:bg-slate-900">
        <h2 className="mb-4 font-semibold">Resume Score History</h2>
        <div className="h-72">
          <ScoreLineChart data={resumeScores} dataKey="score" label="Resume ATS score history" />
        </div>
      </section>
      <div className="mt-6"><InterviewAnalytics analytics={data?.interviewAnalytics} /></div>
      <section className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg bg-white p-5 shadow-soft dark:bg-slate-900">
          <h2 className="mb-3 font-semibold">Learning Recommendations</h2>
          {(data?.recommendations || []).map((item) => <p key={item} className="border-b border-slate-100 py-3 text-sm dark:border-slate-800">{item}</p>)}
          {data && !data.recommendations?.length && <p className="text-sm text-slate-500">Complete an activity to receive recommendations.</p>}
        </div>
        <div className="rounded-lg bg-white p-5 shadow-soft dark:bg-slate-900">
          <h2 className="mb-3 font-semibold">Recent Coding Performance</h2>
          {submissions.slice(0, 5).map((submission) => <p key={submission._id} className="py-2 text-sm">{submission.challenge?.title}: {submission.score}%</p>)}
          {data && !submissions.length && <p className="text-sm text-slate-500">No coding submissions yet.</p>}
        </div>
      </section>
    </>
  );
}
