"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { PropertyPhoto } from "@/lib/types";

export default function PhotoManager({
  propertyId,
  initialPhotos,
}: {
  propertyId: string;
  initialPhotos: PropertyPhoto[];
}) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);

    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.set("property_id", propertyId);
      formData.set("photo", file);

      const res = await fetch("/api/dashboard/photos", { method: "POST", body: formData });
      const body = await res.json();
      if (!res.ok) {
        setError(body.error ?? "อัพโหลดไม่สำเร็จ");
        continue;
      }
      setPhotos((prev) => [...prev, body.photo]);
    }

    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    router.refresh();
  }

  async function handleDelete(photoId: string) {
    if (!confirm("ลบรูปนี้ใช่ไหม?")) return;
    setPhotos((prev) => prev.filter((p) => p.id !== photoId));

    await fetch("/api/dashboard/photos", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId, propertyId }),
    });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {photos.map((photo) => (
            <div key={photo.id} className="group relative aspect-square overflow-hidden rounded-lg border border-line">
              <Image src={photo.url} alt="" fill className="object-cover" />
              <button
                type="button"
                onClick={() => handleDelete(photo.id)}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-xs text-paper opacity-0 transition-opacity group-hover:opacity-100"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <label className="flex w-fit cursor-pointer items-center gap-2 rounded-md border border-line px-3 py-2 text-xs font-medium text-ink-soft hover:border-accent hover:text-accent-strong">
        {uploading ? "กำลังอัพโหลด..." : "+ อัพโหลดรูป"}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={uploading}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
      </label>
      {error && <p className="text-xs text-bad">{error}</p>}
    </div>
  );
}
