import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PageHeader } from "../components/PageHeader.jsx";
import { fetchChallenges, fetchLeaderboard, submitCode } from "../features/coding/codingSlice.js";
import { api } from "../services/api.js";

export function CodingPage() {

  const dispatch = useDispatch();
  const { challenges, leaderboard, lastSubmission, status, error } = useSelector((state) => state.coding);
  const [selected, setSelected] = useState(null);
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("// Write your solution here");

  const [judge0Status, setJudge0Status] = useState(null);

  useEffect(() => {
    dispatch(fetchChallenges());
    dispatch(fetchLeaderboard());

    // Judge0 is optional: show user-friendly warning and disable execution when unavailable.
    api
      .post("/coding/healthcheck")
      .then(({ data }) => setJudge0Status(data))
      .catch(() => setJudge0Status({ ok: true, judge0: { executionEnabled: false, baseUrl: "", configured: false } }));

  }, [dispatch]);


  const active = selected || challenges[0];

  useEffect(() => {
    if (active?.starterCode?.[language]) setCode(active.starterCode[language]);
  }, [active, language]);

  return (
    <>
      <PageHeader title="Coding Assessment" subtitle="Practice problems, submit code, evaluate tests, and climb the leaderboard." />
      {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {status === "loading" && !challenges.length && <p className="mb-4 text-sm text-slate-500">Loading coding challenges…</p>}
      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-3">
          {challenges.map((challenge) => (
            <button className={`w-full rounded-lg p-4 text-left shadow-soft ${active?._id === challenge._id ? "bg-teal-700 text-white" : "bg-white dark:bg-slate-900"}`} key={challenge._id} onClick={() => setSelected(challenge)}>
              <strong>{challenge.title}</strong>
              <p className="text-sm opacity-75">{challenge.difficulty} • {challenge.tags?.join(", ")}</p>
            </button>
          ))}
          {!challenges.length && status !== "loading" && <p className="rounded-lg bg-white p-4 text-sm text-slate-500 dark:bg-slate-900">No challenges are available.</p>}
          <div className="rounded-lg bg-white p-4 shadow-soft dark:bg-slate-900">
            <h2 className="mb-3 font-semibold">Leaderboard</h2>
            {leaderboard.map((row, index) => <p className="py-1 text-sm" key={row._id}>{index + 1}. {row.user.name} - {row.score}</p>)}
            {!leaderboard.length && <p className="text-sm text-slate-500">No ranked submissions yet.</p>}
          </div>
        </aside>
        {active && (
          <section className="rounded-lg bg-white p-5 shadow-soft dark:bg-slate-900">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div><h2 className="text-xl font-semibold">{active.title}</h2><p className="text-sm text-slate-500">{active.description}</p></div>
              <select className="rounded-md border p-2 dark:bg-slate-950" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="javascript">JavaScript</option><option value="python">Python</option><option value="cpp">C++</option><option value="java">Java</option>
              </select>
            </div>
            <textarea className="h-96 w-full rounded-md bg-slate-950 p-4 font-mono text-sm text-slate-100" value={code} onChange={(e) => setCode(e.target.value)} />
            <div className="mt-4 flex items-center gap-3">
              <button
                className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-5 py-3 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={status === "loading" || (judge0Status && judge0Status?.judge0?.executionEnabled === false)}
                onClick={() => dispatch(submitCode({ id: active._id, language, code }))}

              >
                <Send size={18} /> {status === "loading" ? "Submitting…" : lastSubmission?.judge0Unavailable ? "Judge0 offline" : "Run & Submit"}
              </button>
              {lastSubmission?.judge0Unavailable && (
                <p className="text-sm text-amber-700">
                  Code execution is temporarily disabled because the Judge0 service is unavailable at{" "}
                  <span className="font-mono">{lastSubmission.judge0UnavailableBaseUrl || "localhost:23500"}</span>.
                  You can still use the rest of the platform; when Judge0 is running, code execution will resume.
                </p>

              )}
              {lastSubmission && !lastSubmission?.judge0Unavailable && (
                <p className="text-sm">Result: {lastSubmission.status} ({lastSubmission.passedTests}/{lastSubmission.totalTests})</p>
              )}

            </div>
          </section>
        )}
      </div>
    </>
  );
}
