import { getAgentProfile } from "@/lib/get-agent";
import SignOutButton from "./sign-out-button";
import NavLink from "./nav-link";

// Every dashboard page needs a live DB read behind the session-gated
// proxy — never statically prerender any of it.
export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const agent = await getAgentProfile();

  return (
    <div className="min-h-screen bg-paper">
      <header className="bg-navy">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <nav className="flex items-center gap-6 text-sm font-medium">
            <NavLink href="/dashboard">ทรัพย์</NavLink>
            <NavLink href="/dashboard/leads">ลีด</NavLink>
            <NavLink href="/dashboard/bookings">นัดดูบ้าน</NavLink>
            <NavLink href="/dashboard/profile">โปรไฟล์</NavLink>
          </nav>
          <div className="flex items-center gap-3 text-sm text-paper/50">
            <span className="hidden sm:inline">{agent.display_name}</span>
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
    </div>
  );
}
