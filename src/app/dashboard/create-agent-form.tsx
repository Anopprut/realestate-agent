"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createAgentProfile } from "./actions";

export default function CreateAgentForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <form
      action={(formData) => {
        startTransition(async () => {
          const result = await createAgentProfile(formData);
          if (result?.error) {
            setError(result.error);
          } else {
            router.refresh();
          }
        });
      }}
      className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-6 shadow-soft"
    >
      <input
        name="display_name"
        required
        placeholder="เช่น สมชาย ใจดี, นายหน้าอิสระ"
        className="rounded-md border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent focus:ring-2 focus:ring-accent-soft"
      />
      {error && <p className="text-sm text-bad">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-md bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-accent-strong disabled:opacity-50"
      >
        {pending ? "กำลังสร้าง..." : "เริ่มต้นใช้งาน"}
      </button>
    </form>
  );
}
