import { useState } from "react";
import { useSelector } from "react-redux";
import { PageHeader } from "../components/PageHeader.jsx";
import { api } from "../services/api.js";

export function SettingsPage() {
  const user = useSelector((state) => state.auth.user);
  const [dark, setDark] = useState(() => window.localStorage.getItem("theme") === "dark");
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [status, setStatus] = useState("idle");
  const [feedback, setFeedback] = useState("");
  const updateTheme = (enabled) => { setDark(enabled); window.localStorage.setItem("theme", enabled ? "dark" : "light"); window.dispatchEvent(new window.Event("themechange")); };
  const changePassword = async (event) => {
    event.preventDefault(); setStatus("loading"); setFeedback("");
    try { const { data } = await api.patch("/users/password", passwords); setFeedback(data.message); setPasswords({ currentPassword: "", newPassword: "" }); setStatus("succeeded"); }
    catch (error) { setFeedback(error.message); setStatus("failed"); }
  };
  return (
    <>
      <PageHeader title="Settings" subtitle="Control appearance and account security." />
      <div className="grid max-w-3xl gap-5">
        <section className="rounded-xl bg-white p-6 shadow-soft dark:bg-slate-900"><label className="flex items-center justify-between gap-4"><span><strong className="block">Dark theme</strong><span className="text-sm text-slate-500">Persist this preference on this device.</span></span><input type="checkbox" checked={dark} onChange={(event) => updateTheme(event.target.checked)} className="h-5 w-5 accent-teal-700" /></label></section>
        <form onSubmit={changePassword} className="rounded-xl bg-white p-6 shadow-soft dark:bg-slate-900"><h2 className="font-semibold">Change password</h2>{user?.provider !== "local" ? <p className="mt-2 text-sm text-slate-500">Password changes are managed by your OAuth provider.</p> : <><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-sm">Current password<input required minLength={8} type="password" autoComplete="current-password" className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} /></label><label className="text-sm">New password<input required minLength={8} type="password" autoComplete="new-password" className="mt-1 w-full rounded-lg border p-3 dark:border-slate-700 dark:bg-slate-950" value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} /></label></div>{feedback && <p role="status" className={`mt-4 text-sm ${status === "failed" ? "text-rose-600" : "text-teal-700"}`}>{feedback}</p>}<button disabled={status === "loading"} className="mt-4 rounded-lg bg-teal-700 px-5 py-2.5 text-white disabled:opacity-50">{status === "loading" ? "Updating…" : "Update password"}</button></>}</form>
      </div>
    </>
  );
}
