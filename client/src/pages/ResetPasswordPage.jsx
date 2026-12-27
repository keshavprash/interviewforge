import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api.js";

export function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      navigate("/dashboard");
    } catch (err) {
      setError(err?.response?.data?.message || "Password reset failed");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
      <form className="w-full max-w-md rounded-lg bg-white p-6 shadow-soft" onSubmit={submit}>
        <h1 className="text-2xl font-semibold text-ink">Create new password</h1>
        {error && <p className="mt-3 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <input className="mt-5 w-full rounded-md border p-3" minLength={8} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" />
        <button className="mt-5 w-full rounded-md bg-teal-700 px-4 py-3 font-medium text-white">Update password</button>
      </form>
    </main>
  );
}
