import { Check, FileText } from "lucide-react";

export function TranscriptPanel({ transcript, interimTranscript, onChange, savedAt }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900" aria-labelledby="transcript-title">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 id="transcript-title" className="flex items-center gap-2 font-semibold"><FileText size={18} /> Live transcript</h3>
        <span className="flex items-center gap-1 text-xs text-slate-500">{savedAt && <Check size={14} className="text-teal-600" />}{savedAt ? "Auto-saved" : "Changes save automatically"}</span>
      </div>
      <textarea value={transcript} onChange={(event) => onChange(event.target.value)} className="min-h-44 w-full resize-y rounded-lg border border-slate-200 p-3 text-sm leading-6 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-slate-700 dark:bg-slate-950" placeholder="Your spoken answer appears here. You can also type or correct it." aria-label="Interview answer transcript" />
      {interimTranscript && <p className="mt-2 text-sm italic text-slate-500" aria-live="polite">{interimTranscript}</p>}
    </section>
  );
}
