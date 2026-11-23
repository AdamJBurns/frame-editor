"use client";

import { useId, useState } from "react";
import { ImageIcon, TrashIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import type { Fill } from "@/lib/frame";

/** Fills the frame with a picture: drop one on the well or choose a file. */
export function ImageFill({
  image,
  onChange,
}: {
  image: Fill["image"];
  onChange: (image: Fill["image"]) => void;
}) {
  const inputId = useId();
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Kept as a data URL, so undo can bring back a replaced image.
  const read = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(`“${file.name}” isn't an image.`);
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => onChange({ src: String(reader.result), name: file.name });
    reader.readAsDataURL(file);
  };

  return (
    <div className="mt-[11px]">
      <input
        id={inputId}
        type="file"
        accept="image/*"
        className="peer sr-only"
        onChange={(e) => {
          read(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          read(e.dataTransfer.files[0]);
        }}
        className={cn(
          "relative flex h-[141px] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-[6px] border border-dashed px-6 text-center transition-colors duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
          dragOver
            ? "border-accent bg-accent/10 text-fg"
            : "border-outline bg-field/50 text-muted hover:text-soft",
        )}
      >
        {image ? (
          <span
            role="img"
            aria-label={image.name}
            className="absolute inset-0"
            style={{ background: `center / cover no-repeat url("${image.src}")` }}
          />
        ) : (
          <>
            <ImageIcon />
            Drop an image here, or click to choose one
          </>
        )}
      </label>
      {image && (
        <div className="mt-2 flex h-[27px] items-center gap-1">
          <span className="min-w-0 flex-1 truncate text-soft">{image.name}</span>
          <label
            htmlFor={inputId}
            className="cursor-pointer rounded-[6px] px-1.5 leading-[27px] transition-colors duration-150 hover:bg-field"
          >
            Replace
          </label>
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Remove image"
            title="Remove image"
            className="grid size-[27px] place-items-center rounded-[6px] text-muted transition-colors duration-150 hover:bg-field hover:text-fg"
          >
            <TrashIcon />
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-2 text-[#f87171]">
          {error}
        </p>
      )}
    </div>
  );
}
