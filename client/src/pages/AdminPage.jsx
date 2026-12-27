import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MetricCard } from "../components/MetricCard.jsx";
import { PageHeader } from "../components/PageHeader.jsx";
import { createCatalogEntry, createQuestion, fetchAdmin, updateCatalogEntry, updateUserRole } from "../features/admin/adminSlice.js";

export function AdminPage() {
  const dispatch = useDispatch();
  const { metrics, users, questions, catalog, status, error } = useSelector((state) => state.admin);
  const { user } = useSelector((state) => state.auth);
  const [question, setQuestion] = useState({ type: "technical", difficulty: "medium", role: "Software Developer", prompt: "", expectedKeywords: "", category: "", catalogEntries: [] });
  const [catalogForm, setCatalogForm] = useState({ kind: "category", name: "", description: "", parent: "" });

  useEffect(() => {
    if (user?.role === "admin") dispatch(fetchAdmin());
  }, [dispatch, user]);

  if (user?.role !== "admin") return <p>Admin access required.</p>;

  const submitQuestion = async (event) => {
    event.preventDefault();
    try {
      await dispatch(createQuestion({ ...question, expectedKeywords: question.expectedKeywords.split(",").map((item) => item.trim()).filter(Boolean) })).unwrap();
      setQuestion({ ...question, prompt: "", expectedKeywords: "" });
    } catch {
      // The slice renders the API failure.
    }
  };
  const submitCatalog = async (event) => {
    event.preventDefault();
    try { await dispatch(createCatalogEntry({ ...catalogForm, parent: catalogForm.parent || null })).unwrap(); setCatalogForm({ ...catalogForm, name: "", description: "" }); } catch { /* The slice renders the API failure. */ }
  };
  const categoryEntries = catalog.filter((item) => item.kind === "category");

  return (
    <>
      <PageHeader title="Admin Panel" subtitle="Manage users, interview questions, analytics, and reports." />
      {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {status === "loading" && !users.length && <p className="mb-4 text-sm text-slate-500">Loading administration data…</p>}
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard label="Users" value={metrics.users || 0} />
        <MetricCard label="Resumes" value={metrics.resumes || 0} tone="blue" />
        <MetricCard label="Interviews" value={metrics.interviews || 0} tone="coral" />
        <MetricCard label="Catalog entries" value={metrics.catalogEntries || 0} />
      </div>
      <section className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="rounded-lg bg-white p-5 shadow-soft dark:bg-slate-900">
          <h2 className="mb-3 font-semibold">User Management</h2>
          {users.map((item) => <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 text-sm dark:border-slate-800" key={item._id}><span>{item.name}<span className="block text-xs text-slate-500">{item.email}</span></span><select aria-label={`Role for ${item.name}`} className="rounded-md border p-2 dark:bg-slate-950" value={item.role} onChange={(event) => dispatch(updateUserRole({ id: item._id, role: event.target.value }))}><option value="user">User</option><option value="admin">Admin</option></select></div>)}
          {!users.length && status !== "loading" && <p className="text-sm text-slate-500">No users found.</p>}
        </div>
        <div className="rounded-lg bg-white p-5 shadow-soft dark:bg-slate-900">
          <h2 className="mb-3 font-semibold">Question Bank</h2>
          {questions.map((item) => <p className="border-b border-slate-100 py-3 text-sm dark:border-slate-800" key={item._id}>{item.type} • {item.prompt}</p>)}
          {!questions.length && status !== "loading" && <p className="text-sm text-slate-500">No interview questions found.</p>}
        </div>
      </section>
      <section className="mt-6 grid gap-5 lg:grid-cols-2"><form onSubmit={submitCatalog} className="rounded-lg bg-white p-5 shadow-soft dark:bg-slate-900"><h2 className="font-semibold">Add category, exam, role, or company</h2><div className="mt-4 grid gap-3 sm:grid-cols-2"><select aria-label="Catalog type" className="rounded-md border p-3 dark:bg-slate-950" value={catalogForm.kind} onChange={(event) => setCatalogForm({ ...catalogForm, kind: event.target.value, parent: "" })}><option value="category">Category</option><option value="exam">Exam</option><option value="role">Role</option><option value="company">Company</option></select><input required maxLength={120} aria-label="Catalog name" className="rounded-md border p-3 dark:bg-slate-950" placeholder="Name" value={catalogForm.name} onChange={(event) => setCatalogForm({ ...catalogForm, name: event.target.value })} />{catalogForm.kind !== "category" && <select aria-label="Parent category" className="rounded-md border p-3 dark:bg-slate-950" value={catalogForm.parent} onChange={(event) => setCatalogForm({ ...catalogForm, parent: event.target.value })}><option value="">No parent category</option>{categoryEntries.map((item) => <option value={item._id} key={item._id}>{item.name}</option>)}</select>}<textarea maxLength={500} aria-label="Catalog description" className="rounded-md border p-3 sm:col-span-2 dark:bg-slate-950" placeholder="Description" value={catalogForm.description} onChange={(event) => setCatalogForm({ ...catalogForm, description: event.target.value })} /></div><button className="mt-4 rounded-md bg-teal-700 px-5 py-2.5 text-white">Add catalog entry</button></form><div className="rounded-lg bg-white p-5 shadow-soft dark:bg-slate-900"><h2 className="font-semibold">Interview catalog</h2><div className="mt-3 max-h-80 space-y-2 overflow-auto">{catalog.map((item) => <div className="flex items-center justify-between gap-3 rounded-md border p-3 text-sm dark:border-slate-700" key={item._id}><span><strong>{item.name}</strong><span className="block capitalize text-slate-500">{item.kind}{item.parent?.name ? ` · ${item.parent.name}` : ""}</span></span><button onClick={() => dispatch(updateCatalogEntry({ id: item._id, active: !item.active }))} className={`rounded px-2 py-1 text-xs ${item.active ? "bg-teal-50 text-teal-700" : "bg-slate-100 text-slate-500"}`}>{item.active ? "Active" : "Inactive"}</button></div>)}</div></div></section>
      <form onSubmit={submitQuestion} className="mt-6 rounded-lg bg-white p-5 shadow-soft dark:bg-slate-900"><h2 className="font-semibold">Add interview question</h2><div className="mt-4 grid gap-3 md:grid-cols-3"><select aria-label="Question type" className="rounded-md border p-3 dark:bg-slate-950" value={question.type} onChange={(event) => setQuestion({ ...question, type: event.target.value })}><option value="hr">HR</option><option value="technical">Technical</option><option value="behavioral">Behavioral</option><option value="system_design">System design</option><option value="custom">Custom</option></select><select aria-label="Question difficulty" className="rounded-md border p-3 dark:bg-slate-950" value={question.difficulty} onChange={(event) => setQuestion({ ...question, difficulty: event.target.value })}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select><select aria-label="Question category" className="rounded-md border p-3 dark:bg-slate-950" value={question.category} onChange={(event) => setQuestion({ ...question, category: event.target.value, catalogEntries: [] })}><option value="">General question bank</option>{categoryEntries.filter((item) => item.active).map((item) => <option value={item._id} key={item._id}>{item.name}</option>)}</select><input aria-label="Target role" className="rounded-md border p-3 dark:bg-slate-950" value={question.role} onChange={(event) => setQuestion({ ...question, role: event.target.value })} /><select multiple aria-label="Question exam role or company contexts" className="min-h-24 rounded-md border p-3 dark:bg-slate-950" value={question.catalogEntries} onChange={(event) => setQuestion({ ...question, catalogEntries: Array.from(event.target.selectedOptions, (option) => option.value) })}>{catalog.filter((item) => item.active && item.kind !== "category" && (!question.category || String(item.parent?._id || item.parent || "") === question.category)).map((item) => <option value={item._id} key={item._id}>{item.name} ({item.kind})</option>)}</select><textarea required maxLength={2000} aria-label="Question prompt" className="rounded-md border p-3 md:col-span-2 dark:bg-slate-950" placeholder="Question prompt" value={question.prompt} onChange={(event) => setQuestion({ ...question, prompt: event.target.value })} /><input aria-label="Expected keywords" className="rounded-md border p-3 dark:bg-slate-950" placeholder="Keywords, comma-separated" value={question.expectedKeywords} onChange={(event) => setQuestion({ ...question, expectedKeywords: event.target.value })} /></div><button className="mt-4 rounded-md bg-teal-700 px-5 py-2.5 text-white">Add question</button></form>
    </>
  );
}
