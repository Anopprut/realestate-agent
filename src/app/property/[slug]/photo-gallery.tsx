"use client";

import { useState } from "react";
import Image from "next/image";

export default function PhotoGallery({
  photos,
  title,
}: {
  photos: { url: string }[];
  title: string;
}) {
  const [active, setActive] = useState(0);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-xl bg-line text-sm text-ink-faint">
        ไม่มีรูปภาพ
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-line">
        <Image src={photos[active].url} alt={title} fill className="object-cover" priority />
      </div>
      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {photos.map((photo, i) => (
            <button
              key={photo.url}
              onClick={() => setActive(i)}
              className={`relative h-16 w-20 flex-none overflow-hidden rounded-lg border-2 transition-colors ${
                i === active ? "border-accent" : "border-transparent"
              }`}
            >
              <Image src={photo.url} alt="" fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
