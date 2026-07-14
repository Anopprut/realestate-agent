"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateAgentProfile } from "../actions";
import type { AgentProfile } from "@/lib/get-agent";

const inputClass =
  "rounded-md border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent focus:ring-2 focus:ring-accent-soft";

export default function ProfileForm({ agent }: { agent: AgentProfile }) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <form
      action={(formData) => {
        setError(null);
        setSaved(false);
        startTransition(async () => {
          const result = await updateAgentProfile(formData);
          if (result?.error) {
            setError(result.error);
          } else {
            setSaved(true);
            router.refresh();
          }
        });
      }}
      className="flex flex-col gap-3"
    >
      <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
        ชื่อที่แสดง
        <input name="display_name" required defaultValue={agent.display_name} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
        เบอร์โทร
        <input name="phone" defaultValue={agent.phone ?? ""} className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
        LINE ID (Basic ID ของ LINE OA เช่น @abcde)
        <input
          name="line_id"
          defaultValue={agent.line_id ?? ""}
          placeholder="@youraccount"
          className={inputClass}
        />
        <span className="font-normal text-ink-faint">
          ใส่แล้วปุ่ม &ldquo;แชท LINE&rdquo; จะขึ้นในหน้าเว็บสาธารณะให้ลูกค้าคุยกับคุณโดยตรง
        </span>
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-ink-soft">
        แนะนำตัวสั้นๆ
        <textarea name="bio" rows={3} defaultValue={agent.bio ?? ""} className={`${inputClass} resize-none`} />
      </label>

      {error && <p className="text-sm text-bad">{error}</p>}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="self-start rounded-md bg-ink px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-accent-strong disabled:opacity-50"
        >
          {pending ? "กำลังบันทึก..." : "บันทึก"}
        </button>
        {saved && <span className="text-sm text-good">บันทึกแล้ว</span>}
      </div>
    </form>
  );
}
