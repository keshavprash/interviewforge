import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login, register } from "../features/auth/authSlice.js";
import { api, API_BASE_URL } from "../services/api.js";

export function AuthPage({ mode }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const authStatus = useSelector((state) => state.auth.status);
  const isRegister = mode === "register";
  const isForgot = mode === "forgot";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  const [googleEnabled, setGoogleEnabled] = useState(false);

  useEffect(() => {
    api.get("/auth/providers")
      .then(({ data }) => setGoogleEnabled(Boolean(data.google)))
      .catch(() => setGoogleEnabled(false));
    if (searchParams.get("oauth") === "failed") setError("Google sign-in was not completed. Please try again or use email and password.");
  }, [searchParams]);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      if (isForgot) {
        const { data } = await api.post("/auth/forgot-password", { email: form.email });
        setMessage(data.message);
        setResetUrl(data.resetUrl || "");
        return;
      }
      await dispatch(isRegister ? register(form) : login(form)).unwrap();
      navigate("/dashboard");
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Authentication failed");
    }
  };

  return (
    <main className="grid min-h-screen bg-slate-950 text-white lg:grid-cols-[1.1fr_0.9fr]">
      <section className="flex flex-col justify-between bg-gradient-to-br from-teal-950 via-slate-900 to-cyan-950 p-8">
        <div className="text-xl font-bold">InterviewOS</div>
        <div className="max-w-2xl pb-10">
          <h1 className="text-4xl font-bold sm:text-6xl">Practice interviews with evidence, not guesswork.</h1>
          <p className="mt-4 max-w-xl text-slate-200">Resume ATS checks, mock interview scoring, coding challenges, and progress analytics in one candidate workspace.</p>
        </div>
      </section>
      <section className="flex items-center justify-center p-6">
        <form className="w-full max-w-md rounded-lg bg-white p-6 text-ink shadow-soft" onSubmit={submit}>
          <h2 className="text-2xl font-semibold">{isForgot ? "Reset password" : isRegister ? "Create account" : "Sign in"}</h2>
          {error && <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {message && <p className="mt-3 rounded-md bg-teal-50 p-3 text-sm text-teal-800">{message}</p>}
          {resetUrl && <a className="mt-3 block text-sm font-medium text-teal-700" href={resetUrl}>Open local reset link</a>}
          {isRegister && <input className="mt-5 w-full rounded-md border p-3" aria-label="Full name" autoComplete="name" required maxLength={80} placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />}
          <input className="mt-4 w-full rounded-md border p-3" aria-label="Email" autoComplete="email" required placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          {!isForgot && <input className="mt-4 w-full rounded-md border p-3" aria-label="Password" autoComplete={isRegister ? "new-password" : "current-password"} required minLength={8} placeholder="Password (minimum 8 characters)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />}
          <button disabled={authStatus === "loading"} className="mt-5 w-full rounded-md bg-teal-700 px-4 py-3 font-medium text-white disabled:cursor-wait disabled:opacity-60" type="submit">{authStatus === "loading" ? "Please wait…" : isForgot ? "Send reset link" : isRegister ? "Register" : "Login"}</button>
          {!isForgot && googleEnabled && <a className="mt-3 block rounded-md border px-4 py-3 text-center text-sm" href={`${API_BASE_URL}/auth/google`}>Continue with Google</a>}
          {!isRegister && !isForgot && <Link className="mt-3 block text-center text-sm font-medium text-teal-700" to="/forgot-password">Forgot password?</Link>}
          <p className="mt-4 text-center text-sm text-slate-600">
            {isRegister || isForgot ? "Already registered?" : "New here?"}{" "}
            <Link className="font-medium text-teal-700" to={isRegister || isForgot ? "/login" : "/register"}>{isRegister || isForgot ? "Login" : "Create account"}</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
