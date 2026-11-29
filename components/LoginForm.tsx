"use client";

import { useState, type FormEvent } from "react";

export default function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok || !data.authenticated) {
        setError(data.error || "Login gagal.");
        return;
      }
      onSuccess();
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-7 border border-slate-200">
        <div className="mb-6">
          <div className="text-xl font-bold tracking-tight text-slate-900">D.U.G Press</div>
          <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded bg-blue-600 text-white">
            Admin CMS
          </span>
          <p className="text-sm text-slate-500 mt-3">
            Masuk untuk mengelola katalog, foto, artikel, dan SEO website D.U.G Press.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password Admin
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password..."
              required
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Memproses..." : "Masuk ke CMS"}
          </button>
        </form>
      </div>
    </div>
  );
}
