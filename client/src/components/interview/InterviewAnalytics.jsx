import { ScoreLineChart } from "../ScoreLineChart.jsx";

export function InterviewAnalytics({ analytics, compact = false }) {
  if (!analytics) return <div className="rounded-xl bg-white p-5 text-sm text-slate-500 dark:bg-slate-900">Complete an interview to unlock performance analytics.</div>;
  return (
    <section className="rounded-xl bg-white p-5 shadow-soft dark:bg-slate-900" aria-labelledby="analytics-title">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 id="analytics-title" className="font-semibold">Interview performance</h2><p className="text-sm text-slate-500">Score trends across completed sessions</p></div><div className="flex gap-5 text-sm"><span><strong className="block text-xl text-teal-700">{analytics.averageScore || 0}</strong>Average</span><span><strong className={`block text-xl ${(analytics.progress || 0) >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{(analytics.progress || 0) > 0 ? "+" : ""}{analytics.progress || 0}</strong>Progress</span></div></div>
      <div className={compact ? "mt-4 h-52" : "mt-4 h-72"}>
        <ScoreLineChart data={analytics.trends || []} dataKey="overall" secondaryKey="technical" label="Overall and technical interview score trends" />
      </div>
    </section>
  );
}
