import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean };

/** Category and filter selection. */
export function Chip({ selected, className, children, ...rest }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      {...rest}
      className={cn(
        "min-h-11 shrink-0 rounded-full border px-4 text-caption font-medium whitespace-nowrap",
        "transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40",
        selected ? "border-champagne/30 bg-champagne/12 text-champagne-ink" : "border-line bg-transparent text-ink-2 hover:bg-stone hover:text-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}
