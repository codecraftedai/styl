"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { NAV, isActive } from "./nav-items";

export function BottomNav({ onAdd }: { onAdd: () => void }) {
  const path = usePathname();

  return (
    <nav aria-label="Main" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2">
        <div className="pointer-events-auto grid min-w-0 flex-1 grid-cols-4 gap-0.5 rounded-full border border-ink/12 bg-surface/94 p-1 shadow-float backdrop-blur-xl">
          {NAV.map((item) => {
            const active = isActive(path, item.href);
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-1 rounded-full text-[11px] leading-tight font-medium transition-colors",
                  active ? "bg-champagne/12 text-champagne-ink" : "text-ink-3 hover:bg-stone hover:text-ink",
                )}>
                <item.icon className="size-[18px]" strokeWidth={active ? 2.2 : 1.7} aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </div>
        <button type="button" onClick={onAdd} aria-label="Add item"
          className="pointer-events-auto grid size-[54px] shrink-0 place-items-center rounded-full border border-ink/10 bg-champagne text-on-ink shadow-float transition-[background-color,transform] hover:bg-champagne-ink active:scale-95">
          <Plus className="size-6" aria-hidden />
        </button>
      </div>
    </nav>
  );
}
