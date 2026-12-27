import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { InterviewReport } from "../components/interview/InterviewReport.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { clearActiveInterview, fetchAIInterviewHistory, fetchInterviewReport } from "../features/interviews/interviewSlice.js";

export function ReportsPage() {
  const dispatch = useDispatch();
  const { items, active, report, status, error } = useSelector((state) => state.interviews);
  const completed = items.filter((item) => item.status === "completed");
  useEffect(() => { dispatch(clearActiveInterview()); dispatch(fetchAIInterviewHistory()); }, [dispatch]);
  return (
    <>
      <PageHeader title="Reports" subtitle="Review completed interview outcomes and coaching scores." />
      {status === "loading" && !items.length && <p className="mb-4 text-sm text-slate-500">Loading reports…</p>}
      {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {report && <div className="mb-6"><InterviewReport report={report} interview={active} /><button onClick={() => dispatch(clearActiveInterview())} className="mt-3 rounded-lg border px-4 py-2 text-sm">Close report</button></div>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{completed.map((interview) => <article className="rounded-xl bg-white p-5 shadow-soft dark:bg-slate-900" key={interview._id}><div className="flex justify-between gap-3"><div><h2 className="font-semibold capitalize">{interview.type.replace("_", " ")}</h2><p className="text-sm text-slate-500">{interview.role}</p></div><strong className="text-3xl text-teal-700">{interview.report?.overallScore || 0}</strong></div><p className="mt-4 text-xs text-slate-500">{new Date(interview.createdAt).toLocaleDateString()}</p><button className="mt-4 text-sm font-medium text-teal-700" onClick={() => dispatch(fetchInterviewReport(interview._id))}>Open detailed report</button></article>)}</div>
      {status !== "loading" && !completed.length && !error && <p className="text-sm text-slate-500">Complete an interview to create your first report.</p>}
    </>
  );
}
