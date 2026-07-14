"use client";

import { useTransition } from "react";
import { logout } from "../login/actions";

export default function SignOutButton() {
  const [pending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => logout())}
      disabled={pending}
      className="rounded-md border border-paper/20 px-3 py-1.5 text-xs font-medium text-paper/70 transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
    >
      ออกจากระบบ
    </button>
  );
}
