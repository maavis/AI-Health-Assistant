"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type TextSizeOption = "normal" | "large" | "xlarge";

const STORAGE_KEY = "ai_health_text_size";

const OPTIONS: readonly {
  readonly id: TextSizeOption;
  readonly label: string;
  readonly ariaLabel: string;
}[] = [
  { id: "normal", label: "A", ariaLabel: "Normal yazı boyutu" },
  { id: "large", label: "A+", ariaLabel: "Büyük yazı boyutu" },
  { id: "xlarge", label: "A++", ariaLabel: "Çok büyük yazı boyutu" },
];

function readSavedSize(): TextSizeOption {
  if (typeof window === "undefined") {
    return "normal";
  }
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "large" || saved === "xlarge") {
      return saved;
    }
  } catch {
    // Ignore storage restriction errors in private browsing modes.
  }
  return "normal";
}

function applySizeToDocument(size: TextSizeOption): void {
  if (typeof document === "undefined") {
    return;
  }
  if (size === "normal") {
    document.documentElement.removeAttribute("data-text-size");
  } else {
    document.documentElement.setAttribute("data-text-size", size);
  }
}

interface TextSizeControlsProps {
  readonly variant?: "default" | "pill";
}

export function TextSizeControls({
  variant = "default",
}: TextSizeControlsProps) {
  const [size, setSize] = useState<TextSizeOption>("normal");

  useEffect(() => {
    const saved = readSavedSize();
    applySizeToDocument(saved);
    if (saved !== "normal") {
      // Sync initial DOM preference once on client hydration
      const frame = window.requestAnimationFrame(() => setSize(saved));
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, []);

  const handleSelect = (nextSize: TextSizeOption) => {
    setSize(nextSize);
    applySizeToDocument(nextSize);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextSize);
    } catch {
      // Non-critical UI preference; ignore if storage is unavailable.
    }
  };

  const isPill = variant === "pill";

  return (
    <div
      role="group"
      aria-label="Yazı boyutu ayarı"
      className={cn(
        "inline-flex items-center border",
        isPill
          ? "gap-0.5 rounded-full border-[#dfd6c5] bg-[#f8f4eb] p-1 shadow-[0_1px_2px_rgba(45,42,36,0.04)]"
          : "rounded-xl border-[#dfd5c5] bg-[#f6f1e8] p-0.5",
      )}
    >
      {OPTIONS.map((option) => {
        const isActive = size === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => handleSelect(option.id)}
            aria-pressed={isActive}
            aria-label={option.ariaLabel}
            title={option.ariaLabel}
            className={cn(
              "inline-flex items-center justify-center font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]",
              isPill
                ? "min-h-[34px] min-w-[38px] rounded-full px-3 text-xs sm:text-[13px]"
                : "min-h-[38px] min-w-[38px] rounded-lg px-2 text-xs font-bold",
              isActive
                ? isPill
                  ? "bg-[#4d6944] text-white shadow-xs"
                  : "bg-[#3d6b58] text-white shadow-2xs"
                : "text-[#3d3930] hover:bg-[#ebe3d4]",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
