import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "../layouts/AppLayout.jsx";

const AdminPage = lazy(() => import("../pages/AdminPage.jsx").then(({ AdminPage }) => ({ default: AdminPage })));
const AuthPage = lazy(() => import("../pages/AuthPage.jsx").then(({ AuthPage }) => ({ default: AuthPage })));
const CodingPage = lazy(() => import("../pages/CodingPage.jsx").then(({ CodingPage }) => ({ default: CodingPage })));
const DashboardPage = lazy(() => import("../pages/DashboardPage.jsx").then(({ DashboardPage }) => ({ default: DashboardPage })));
const InterviewPage = lazy(() => import("../pages/InterviewPage.jsx").then(({ InterviewPage }) => ({ default: InterviewPage })));
const OAuthSuccessPage = lazy(() => import("../pages/OAuthSuccessPage.jsx").then(({ OAuthSuccessPage }) => ({ default: OAuthSuccessPage })));
const ResetPasswordPage = lazy(() => import("../pages/ResetPasswordPage.jsx").then(({ ResetPasswordPage }) => ({ default: ResetPasswordPage })));
const ResumePage = lazy(() => import("../pages/ResumePage.jsx").then(({ ResumePage }) => ({ default: ResumePage })));
const ProfilePage = lazy(() => import("../pages/ProfilePage.jsx").then(({ ProfilePage }) => ({ default: ProfilePage })));
const SettingsPage = lazy(() => import("../pages/SettingsPage.jsx").then(({ SettingsPage }) => ({ default: SettingsPage })));
const AnalyticsPage = lazy(() => import("../pages/AnalyticsPage.jsx").then(({ AnalyticsPage }) => ({ default: AnalyticsPage })));
const ReportsPage = lazy(() => import("../pages/ReportsPage.jsx").then(({ ReportsPage }) => ({ default: ReportsPage })));
const LandingPage = lazy(() => import("../pages/LandingPage.jsx").then(({ LandingPage }) => ({ default: LandingPage })));
const PracticeLandingPage = lazy(() => import("../pages/PracticeLandingPage.jsx").then(({ PracticeLandingPage }) => ({ default: PracticeLandingPage })));
const NotificationsPage = lazy(() => import("../pages/NotificationsPage.jsx").then(({ NotificationsPage }) => ({ default: NotificationsPage })));

const load = (element) => <Suspense fallback={<div className="p-6 text-slate-400">Loading...</div>}>{element}</Suspense>;

export const router = createBrowserRouter([
  { path: "/", element: load(<LandingPage />) },
  { path: "/practice", element: load(<PracticeLandingPage />) },
  { path: "/login", element: load(<AuthPage mode="login" />) },
  { path: "/register", element: load(<AuthPage mode="register" />) },
  { path: "/forgot-password", element: load(<AuthPage mode="forgot" />) },
  { path: "/reset-password/:token", element: load(<ResetPasswordPage />) },
  { path: "/oauth/success", element: load(<OAuthSuccessPage />) },
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { path: "dashboard", element: load(<DashboardPage />) },
      { path: "resumes", element: load(<ResumePage />) },
      { path: "interviews", element: load(<InterviewPage />) },
      { path: "coding", element: load(<CodingPage />) },
      { path: "analytics", element: load(<AnalyticsPage />) },
      { path: "reports", element: load(<ReportsPage />) },
      { path: "profile", element: load(<ProfilePage />) },
      { path: "settings", element: load(<SettingsPage />) },
      { path: "notifications", element: load(<NotificationsPage />) },
      { path: "admin", element: load(<AdminPage />) },
      { path: "*", element: <Navigate to="/dashboard" replace /> }
    ]
  }
]);
