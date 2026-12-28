import { BarChart3, Bell, ClipboardList, Code2, FileText, LayoutDashboard, LogOut, Moon, Settings, Shield, Sun, UserRound, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { io } from "socket.io-client";
import { useDispatch, useSelector } from "react-redux";
import { fetchMe, logout } from "../features/auth/authSlice.js";
import { fetchNotifications, pushNotification } from "../features/notifications/notificationSlice.js";
import { Protected } from "../components/Protected.jsx";
import { getAuthToken } from "../services/api.js";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/resumes", label: "Resumes", icon: FileText },
  { to: "/interviews", label: "Interviews", icon: Users },
  { to: "/coding", label: "Coding", icon: Code2 },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/reports", label: "Reports", icon: ClipboardList },
  { to: "/profile", label: "Profile", icon: UserRound },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/admin", label: "Admin", icon: Shield, adminOnly: true }
];

export function AppLayout() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const userId = user?.id;
  const { items: notifications, unreadCount } = useSelector((state) => state.notifications);
  const [dark, setDark] = useState(() => window.localStorage.getItem("theme") === "dark");
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  // If auth fails, fetchMe will clear auth state in the reducer.
  // Protected() ensures the user is redirected to /login.

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    window.localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    const syncTheme = () => setDark(window.localStorage.getItem("theme") === "dark");
    window.addEventListener("themechange", syncTheme);
    return () => window.removeEventListener("themechange", syncTheme);
  }, []);

  useEffect(() => {
    if (!userId) return undefined;
    dispatch(fetchNotifications());
    const socket = io(import.meta.env.VITE_SOCKET_URL || (import.meta.env.PROD ? window.location.origin : "http://localhost:5000"), { withCredentials: true, auth: { token: getAuthToken() } });
    socket.on("notification", (payload) => dispatch(pushNotification(payload)));
    return () => socket.disconnect();
  }, [dispatch, userId]);

  return (
    <Protected>
      <div className="min-h-screen bg-slate-50 text-ink dark:bg-slate-950 dark:text-slate-100">
        <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:block">
          <div className="mb-8">
            <p className="text-lg font-bold">InterviewOS</p>
            <p className="text-xs text-slate-500">AI preparation workspace</p>
          </div>
          <nav className="space-y-1">
            {navItems
              .filter((item) => !item.adminOnly || user?.role === "admin")
              .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-md px-3 py-2 text-sm ${isActive ? "bg-teal-700 text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`
                  }
                >
                  <item.icon size={18} />
                  {item.label}
                </NavLink>
              ))}
          </nav>
        </aside>
        <main className="lg:pl-64">
          <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
            <div>
              <p className="text-sm text-slate-500">Welcome back</p>
              <strong>{user?.name}</strong>
            </div>
            <div className="flex items-center gap-2">
              <button className="rounded-md border p-2 dark:border-slate-700" onClick={() => setDark((value) => !value)} title="Toggle theme">
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button className="relative rounded-md border p-2 dark:border-slate-700" onClick={() => setShowNotifications((value) => !value)} title="Notifications" aria-expanded={showNotifications}>
                <Bell size={18} />
                {unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] text-white">{Math.min(9, unreadCount)}</span>}
              </button>
              <button className="rounded-md border p-2 dark:border-slate-700" onClick={() => dispatch(logout())} title="Log out">
                <LogOut size={18} />
              </button>
            </div>
          </header>
          <nav className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 lg:hidden" aria-label="Primary navigation">
            {navItems.filter((item) => !item.adminOnly || user?.role === "admin").map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm ${isActive ? "bg-teal-700 text-white" : "text-slate-600 dark:text-slate-300"}`}>
                <item.icon size={16} /> {item.label}
              </NavLink>
            ))}
          </nav>
          {showNotifications && <div className="mx-4 mt-4 rounded-lg border border-slate-200 bg-white p-3 shadow-soft dark:border-slate-700 dark:bg-slate-900" role="status">
            <p className="mb-2 text-sm font-semibold">Notifications</p>
            {notifications.length ? notifications.map((item) => <p className="border-t border-slate-100 py-2 text-sm dark:border-slate-800" key={item._id || item.id}><strong>{item.title}</strong>: {item.body}</p>) : <p className="text-sm text-slate-500">No notifications yet.</p>}
            <NavLink to="/notifications" onClick={() => setShowNotifications(false)} className="mt-2 inline-block text-sm font-medium text-teal-700">View all notifications</NavLink>
          </div>}
          {notifications[0] && <div className="mx-4 mt-4 rounded-md bg-teal-700 px-4 py-2 text-sm text-white">{notifications[0].title}: {notifications[0].body}</div>}
          <div className="mx-auto max-w-7xl p-4 sm:p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </Protected>
  );
}
