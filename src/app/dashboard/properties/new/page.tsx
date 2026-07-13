import { redirect } from "next/navigation";
import { getAgentForCurrentUser } from "@/lib/get-agent";
import PropertyForm from "../property-form";

export default async function NewPropertyPage() {
  const agent = await getAgentForCurrentUser();
  if (!agent) redirect("/dashboard");

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 font-display text-lg font-semibold text-ink">เพิ่มทรัพย์ใหม่</h1>
      <PropertyForm mode="new" agentId={agent.id} />
    </div>
  );
}
