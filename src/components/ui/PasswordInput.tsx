"use client";

import { useState } from "react";
import { Input, type InputProps } from "@/components/ui/Input";
import { cn } from "@/lib/cn";

type PasswordInputProps = Omit<InputProps, "type">;

/**
 * Accessible password field built on the shared Input primitive with a clean
 * show/hide toggle button matching the Şifayı Kaptım warm cream & sage theme.
 */
export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        className={cn("pr-12", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? "Parolayı gizle" : "Parolayı göster"}
        aria-pressed={visible}
        className="absolute top-1/2 right-2 inline-flex min-h-[36px] min-w-[36px] -translate-y-1/2 items-center justify-center rounded-xl text-[#5c564b] transition-colors hover:bg-[#efe9dc] hover:text-[#2d2a24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4c6844]"
      >
        {visible ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            className="h-5 w-5"
          >
            <path
              d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10.4 10.4 0 0 1 12 5c5.2 0 9.3 3.1 10.5 7-.4 1.3-1.1 2.5-2.1 3.5M6.6 6.6C4.5 8 2.9 9.8 1.5 12c1.2 3.9 5.3 7 10.5 7 1.6 0 3.1-.3 4.4-.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            className="h-5 w-5"
          >
            <path
              d="M1.5 12C2.7 8.1 6.8 5 12 5s9.3 3.1 10.5 7c-1.2 3.9-5.3 7-10.5 7S2.7 15.9 1.5 12Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}
