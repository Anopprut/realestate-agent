import PropertyForm from "../property-form";

export default function NewPropertyPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 font-display text-lg font-semibold text-ink">เพิ่มทรัพย์ใหม่</h1>
      <PropertyForm mode="new" />
    </div>
  );
}
