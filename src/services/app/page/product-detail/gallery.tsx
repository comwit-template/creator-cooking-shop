"use client";
import { useState } from "react";
import type { ImageAsset } from "@/lib/image";

/** 넓은 화면에서는 두 장씩 펼치고, 휴대폰에서는 옆으로 넘기며 몇 번째인지 보여 준다. */
export function Gallery({
  name,
  images,
}: {
  name: string;
  images: ImageAsset[];
}) {
  const [index, setIndex] = useState(0);
  return (
    <div className="ls-gallery">
      <div
        className="shop-gallery"
        onScroll={({ currentTarget: rail }) =>
          setIndex(Math.round(rail.scrollLeft / rail.clientWidth))
        }
      >
        {images.map((image, i) => (
          <img
            key={image.url}
            src={image.url}
            width={image.width}
            height={image.height}
            alt={`${name} ${i + 1}`}
            loading={i === 0 ? "eager" : "lazy"}
          />
        ))}
      </div>
      {images.length > 1 && (
        <p aria-hidden="true">
          {index + 1} / {images.length}
        </p>
      )}
    </div>
  );
}
