import { Link } from "react-router-dom";

const options = [
  ["Mock interviews", "Answer role-based questions and review your interview reports."],
  ["Coding practice", "Work through coding challenges and track your progress."],
  ["Resume review", "Upload a resume and see suggestions for improving it."],
  ["Progress tracking", "Review your practice history, reports, and analytics."]
];

export function PracticeLandingPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <Link to="/" className="text-xl font-bold">InterviewOS</Link>
        <Link to="/login" className="text-sm text-teal-300">Sign in</Link>
      </nav>
      <section className="mx-auto max-w-5xl px-5 py-16">
        <h1 className="text-4xl font-bold sm:text-5xl">Interview practice in one place</h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-300">Prepare for job interviews with mock sessions, coding challenges, resume review, and progress reports. Create a free account to save your work.</p>
        <div className="mt-8 flex gap-3">
          <Link to="/register" className="rounded-lg bg-teal-600 px-5 py-3 font-medium">Start practicing</Link>
          <Link to="/login" className="rounded-lg border border-slate-600 px-5 py-3 font-medium">Continue practice</Link>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2">
          {options.map(([title, description]) => (
            <article key={title} className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-xl font-semibold">{title}</h2>
              <p className="mt-3 text-slate-300">{description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
