import { Suspense } from "react";
import Link from "next/link";
import LoginForm from "./login-form";

export default function LoginPage() {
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
          กรอกรหัสผ่านเพื่อเข้าสู่ระบบจัดการ
        </p>

        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
