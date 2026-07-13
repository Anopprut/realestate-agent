import { redirect } from "next/navigation";
import { getAgentForCurrentUser } from "@/lib/get-agent";
import ProfileForm from "./profile-form";

export default async function ProfilePage() {
  const agent = await getAgentForCurrentUser();
  if (!agent) redirect("/dashboard");

  return (
    <div className="max-w-md">
      <h1 className="mb-6 font-display text-lg font-semibold text-ink">โปรไฟล์นายหน้า</h1>
      <div className="rounded-xl border border-line bg-surface p-5 shadow-soft">
        <ProfileForm agent={agent} />
      </div>
    </div>
  );
}
