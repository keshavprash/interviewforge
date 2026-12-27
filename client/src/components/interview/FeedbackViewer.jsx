const Score = ({ label, value }) => (
  <div className="rounded-lg bg-slate-100 p-3 text-center dark:bg-slate-800"><div className="text-xl font-bold text-teal-700 dark:text-teal-400">{Math.round(value || 0)}</div><div className="text-xs text-slate-500">{label}</div></div>
);

export function FeedbackViewer({ feedback }) {
  if (!feedback) return null;
  const groups = [
    ["Strengths", feedback.strengths, "text-emerald-600"],
    ["Areas to improve", feedback.weaknesses, "text-amber-600"],
    ["Missing concepts", feedback.missingConcepts, "text-rose-600"],
    ["Next steps", feedback.suggestedImprovements, "text-blue-600"]
  ];
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900" aria-labelledby="feedback-title">
      <h3 id="feedback-title" className="font-semibold">AI answer feedback</h3>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <Score label="Overall" value={feedback.scores?.overall} /><Score label="Technical" value={feedback.scores?.technical} /><Score label="Communication" value={feedback.scores?.communication} /><Score label="Confidence" value={feedback.scores?.confidence} /><Score label="Completeness" value={feedback.scores?.completeness} /><Score label="Relevance" value={feedback.scores?.relevance} />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {groups.map(([title, items, tone]) => <div key={title}><h4 className={`text-sm font-semibold ${tone}`}>{title}</h4><ul className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-300">{items?.length ? items.map((item) => <li key={item}>• {item}</li>) : <li>• No items identified.</li>}</ul></div>)}
      </div>
    </section>
  );
}
