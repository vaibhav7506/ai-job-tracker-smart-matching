import { useMemo, useState } from "react";
import { api } from "../lib/api";

type AuthUser = { id: string; email: string };

export function AuthPage(props: { onAuthed: (token: string, user: AuthUser) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const title = useMemo(() => (mode === "login" ? "Welcome back" : "Create your account"), [mode]);

  const submit = async () => {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      const path = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await api.post(path, { email, password });
      props.onAuthed(res.data.token, res.data.user);
    } catch (e: any) {
      setError(e?.response?.data?.error || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="p-6 border-b bg-white">
          <h1 className="text-xl font-extrabold text-blue-700">AI Job Matcher</h1>
          <p className="text-sm text-gray-500 mt-1">{title}</p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 bg-gray-100 rounded-xl p-1 mb-6">
            <button
              className={`py-2 rounded-lg text-sm font-bold transition ${
                mode === "login" ? "bg-white shadow text-blue-700" : "text-gray-600 hover:text-gray-800"
              }`}
              onClick={() => setMode("login")}
              type="button"
            >
              Login
            </button>
            <button
              className={`py-2 rounded-lg text-sm font-bold transition ${
                mode === "register" ? "bg-white shadow text-blue-700" : "text-gray-600 hover:text-gray-800"
              }`}
              onClick={() => setMode("register")}
              type="button"
            >
              Sign up
            </button>
          </div>

          <label className="block text-sm font-semibold text-gray-700">Email</label>
          <input
            className="mt-1 w-full border rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />

          <label className="block text-sm font-semibold text-gray-700 mt-4">Password</label>
          <input
            className="mt-1 w-full border rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder={mode === "register" ? "At least 6 characters" : "Your password"}
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />

          {error && (
            <div className="mt-4 text-sm text-red-700 bg-red-50 border border-red-100 rounded-xl p-3">
              {error}
            </div>
          )}

          <button
            className="mt-6 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-extrabold py-3 rounded-xl transition"
            onClick={submit}
            disabled={loading || !email.trim() || !password}
            type="button"
          >
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
          </button>

          <p className="text-xs text-gray-400 mt-4">
            Your Adzuna API key stays on the backend (never exposed to the browser).
          </p>
        </div>
      </div>
    </div>
  );
}

