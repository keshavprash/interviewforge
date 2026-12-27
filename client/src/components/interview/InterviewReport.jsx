import { Download, Trophy } from "lucide-react";
import { FeedbackViewer } from "./FeedbackViewer.jsx";

export function InterviewReport({ report, interview }) {
  if (!report) return null;
  const feedback = {
    scores: { overall: report.overallScore, technical: report.technicalScore, communication: report.communicationScore, confidence: report.confidenceScore, completeness: report.completenessScore, relevance: report.relevanceScore },
    strengths: report.strengths,
    weaknesses: report.weaknesses,
    missingConcepts: report.missingConcepts,
    suggestedImprovements: report.suggestedImprovements || report.recommendations
  };
  return (
    <section id="interview-report" className="space-y-4 print:bg-white print:text-black">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-teal-800 to-cyan-700 p-6 text-white">
        <div><p className="text-sm text-teal-100">Interview report</p><h2 className="mt-1 text-2xl font-bold capitalize">{interview?.type?.replace("_", " ")} · {interview?.role}</h2></div>
        <div className="flex items-center gap-3"><Trophy size={30} /><strong className="text-4xl">{report.overallScore || 0}</strong></div>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 text-sm hover:bg-white/25"><Download size={16} /> Export PDF</button>
      </div>
      <FeedbackViewer feedback={feedback} />
    </section>
  );
}
