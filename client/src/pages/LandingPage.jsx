import { ArrowRight, BarChart3, Code2, FileSearch, Mic2 } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  [FileSearch, "ATS resume analysis", "Find missing skills and turn vague bullets into measurable evidence."],
  [Mic2, "AI interview practice", "Run persistent voice-enabled sessions with contextual follow-ups."],
  [Code2, "Coding challenges", "Read role-relevant problems and draft solutions in the editor."],
  [BarChart3, "Progress analytics", "Track scores, reports, practice time, and improvement trends."]
];

export function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5" aria-label="Public navigation">
        <Link to="/" className="text-xl font-bold">InterviewOS</Link>
        <div className="flex items-center gap-3"><Link to="/practice" className="px-3 py-2 text-sm">Practice guide</Link><Link to="/login" className="px-3 py-2 text-sm">Sign in</Link><Link to="/register" className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium">Create account</Link></div>
      </nav>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div><p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-teal-300">Practice with evidence</p><h1 className="text-5xl font-bold leading-tight sm:text-6xl">Prepare for job interviews with focused practice.</h1><p className="mt-6 max-w-2xl text-lg text-slate-300">Use role-based mock interview questions, review your resume, work through coding challenges, and track your progress in one place.</p><div className="mt-8 flex flex-wrap gap-3"><Link to="/register" className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-3 font-medium">Start preparing <ArrowRight size={18} /></Link><Link to="/practice" className="rounded-lg border border-slate-600 px-5 py-3 font-medium">Explore practice guide</Link></div></div>
        <div className="grid gap-4 sm:grid-cols-2">{features.map(([Icon, title, body]) => <article key={title} className="rounded-2xl border border-slate-800 bg-slate-900 p-5"><Icon className="text-teal-400" /><h2 className="mt-4 font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-400">{body}</p></article>)}</div>
      </section>
    </main>
  );
}
