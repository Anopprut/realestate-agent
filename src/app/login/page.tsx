"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSent(true);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-navy px-6 text-paper">
      <Link
        href="/"
        className="mb-8 self-center text-xs font-medium text-paper/50 hover:text-paper/80"
      >
        ← กลับหน้าแรก
      </Link>

      <div className="w-full max-w-sm rounded-xl border border-paper/10 bg-surface p-7 shadow-soft-lg">
        <h1 className="mb-1.5 font-display text-xl font-semibold text-ink">
          เข้าสู่ระบบนายหน้า
        </h1>
        <p className="mb-6 text-sm leading-6 text-ink-soft">
          กรอกอีเมล ระบบจะส่งลิงก์เข้าสู่ระบบให้ — ไม่ต้องใช้รหัสผ่าน
        </p>

        {sent ? (
          <p className="rounded-md border border-good/30 bg-good-soft px-4 py-3 text-sm text-ink">
            ส่งลิงก์เข้าสู่ระบบไปที่ <strong>{email}</strong> แล้ว ไปเช็คอีเมลได้เลย
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="email"
              required
              placeholder="you@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-md border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent focus:ring-2 focus:ring-accent-soft"
            />
            {error && <p className="text-sm text-bad">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-ink px-3 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-accent-strong disabled:opacity-50"
            >
              {loading ? "กำลังส่ง..." : "ส่งลิงก์เข้าสู่ระบบ"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
