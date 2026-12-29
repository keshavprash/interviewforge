import { Link } from "react-router-dom";

const options = [
  ["Mock interviews", "Answer role-based questions and review your interview reports."],
  ["Coding practice", "Read coding challenges and draft solutions in the editor. Automatic execution is currently unavailable."],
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
        <h1 className="text-4xl font-bold sm:text-5xl">Practice job interviews with a clear plan</h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-300">Prepare for a job interview by practicing specific answers, checking your resume, and reviewing feedback after each mock session. Create a free account to save your progress.</p>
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
        <section className="mt-16 max-w-3xl">
          <h2 className="text-2xl font-semibold">A simple interview preparation routine</h2>
          <ol className="mt-6 list-decimal space-y-4 pl-6 text-slate-300">
            <li><strong className="text-white">Choose a role and difficulty.</strong> Focus questions on the position you want.</li>
            <li><strong className="text-white">Answer out loud.</strong> For experience questions, describe the situation, your task, the action you took, and the result.</li>
            <li><strong className="text-white">Review the feedback.</strong> Look for missing examples, unclear reasoning, and outcomes you can measure.</li>
            <li><strong className="text-white">Repeat the weak areas.</strong> Compare later reports with earlier sessions to see what improved.</li>
          </ol>
        </section>
      </section>
    </main>
  );
}
