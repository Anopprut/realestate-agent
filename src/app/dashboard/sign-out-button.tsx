"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();

  return (
    <button
      onClick={async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.replace("/login");
        router.refresh();
      }}
      className="rounded-md border border-paper/20 px-3 py-1.5 text-xs font-medium text-paper/70 transition-colors hover:border-accent hover:text-accent"
    >
      ออกจากระบบ
    </button>
  );
}
