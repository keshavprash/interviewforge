import { CheckCheck } from "lucide-react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PageHeader } from "../components/PageHeader.jsx";
import { fetchNotifications, markAllNotificationsRead, markNotificationRead } from "../features/notifications/notificationSlice.js";

export function NotificationsPage() {
  const dispatch = useDispatch();
  const { items, unreadCount, status, error } = useSelector((state) => state.notifications);
  useEffect(() => { dispatch(fetchNotifications()); }, [dispatch]);
  return (
    <>
      <PageHeader title="Notifications" subtitle="Resume, interview, coding, and system updates." action={<button disabled={!unreadCount} onClick={() => dispatch(markAllNotificationsRead())} className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm disabled:opacity-50"><CheckCheck size={17} /> Mark all read</button>} />
      {status === "loading" && !items.length && <p className="text-sm text-slate-500">Loading notifications…</p>}
      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <div className="space-y-3">{items.map((item) => <button key={item._id || item.id} onClick={() => !item.readAt && item._id && dispatch(markNotificationRead(item._id))} className={`w-full rounded-xl border p-4 text-left ${item.readAt ? "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" : "border-teal-300 bg-teal-50 dark:border-teal-800 dark:bg-teal-950/40"}`}><div className="flex justify-between gap-4"><strong>{item.title}</strong><span className="text-xs text-slate-500">{item.createdAt ? new Date(item.createdAt).toLocaleString() : "Just now"}</span></div><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.body}</p></button>)}</div>
      {status !== "loading" && !items.length && !error && <p className="rounded-xl bg-white p-6 text-sm text-slate-500 dark:bg-slate-900">You have no notifications yet.</p>}
    </>
  );
}
