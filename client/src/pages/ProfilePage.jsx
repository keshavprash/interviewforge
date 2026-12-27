import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PageHeader } from "../components/PageHeader.jsx";
import { updateProfile } from "../features/auth/authSlice.js";

export function ProfilePage() {
  const dispatch = useDispatch();
  const { user, status, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ name: "", targetRole: "", avatar: "", bio: "" });
  const [message, setMessage] = useState("");
  useEffect(() => { if (user) setForm({ name: user.name || "", targetRole: user.targetRole || "", avatar: user.avatar || "", bio: user.bio || "" }); }, [user]);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    try { await dispatch(updateProfile(form)).unwrap(); setMessage("Profile saved."); } catch { /* Redux exposes the request error below. */ }
  };

  return (
    <>
      <PageHeader title="Profile" subtitle="Keep your candidate identity and target role current." />
      <form onSubmit={submit} className="max-w-2xl rounded-xl bg-white p-6 shadow-soft dark:bg-slate-900">
        <div className="flex items-center gap-4"><div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-teal-100 text-2xl font-bold text-teal-800">{form.avatar ? <img src={form.avatar} alt="Profile avatar" className="h-full w-full object-cover" /> : form.name.charAt(0).toUpperCase() || "U"}</div><div><h2 className="text-xl font-semibold">{user?.email}</h2><p className="text-sm capitalize text-slate-500">{user?.role} account</p></div></div>
        {error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700" role="alert">{error}</p>}
        {message && <p className="mt-4 rounded-lg bg-teal-50 p-3 text-sm text-teal-700" role="status">{message}</p>}
        <div className="mt-6 grid gap-4 sm:grid-cols-2"><label className="text-sm">Full name<input required maxLength={80} className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><label className="text-sm">Target role<input maxLength={100} className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={form.targetRole} onChange={(event) => setForm({ ...form, targetRole: event.target.value })} placeholder="Frontend Engineer" /></label><label className="text-sm sm:col-span-2">Avatar URL<input type="url" className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={form.avatar} onChange={(event) => setForm({ ...form, avatar: event.target.value })} placeholder="https://…" /></label><label className="text-sm sm:col-span-2">Professional summary<textarea maxLength={500} className="mt-1 min-h-32 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} /></label></div>
        <button disabled={status === "loading"} className="mt-5 rounded-lg bg-teal-700 px-5 py-3 font-medium text-white disabled:opacity-50">{status === "loading" ? "Saving…" : "Save profile"}</button>
      </form>
    </>
  );
}
