"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { NAV, isActive } from "./nav-items";

export function SideRail({ onAdd }: { onAdd: () => void }) {
  const path = usePathname();
  const { profile } = useStore();
  const profileActive = isActive(path, "/profile");

  return (
    <aside className="sticky top-0 hidden h-dvh w-52 shrink-0 flex-col border-r border-line bg-surface px-3 py-4 md:flex lg:w-60">
      <Link href="/" className="flex min-h-11 items-center px-3 font-display text-[1.5rem] tracking-tight">Styl</Link>
      <button type="button" onClick={onAdd} className="mt-6 flex min-h-11 items-center gap-3 rounded-xl px-3 text-left font-medium transition-colors hover:bg-stone">
        <Plus className="size-5" aria-hidden /> Add item
      </button>
      <nav aria-label="Main" className="mt-4 flex flex-col gap-1">
        {NAV.filter((item) => item.href !== "/profile").map((item) => {
          const active = isActive(path, item.href);
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}
              className={cn("flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium transition-colors", active ? "bg-stone text-ink" : "text-ink-2 hover:bg-stone hover:text-ink")}>
              <item.icon className="size-[18px]" strokeWidth={active ? 2 : 1.6} aria-hidden />{item.label}
            </Link>
          );
        })}
      </nav>
      <Link href="/profile" aria-current={profileActive ? "page" : undefined}
        className={cn("mt-auto flex min-h-13 items-center gap-3 rounded-xl px-2 transition-colors hover:bg-stone", profileActive && "bg-stone")}>
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-champagne text-on-ink font-semibold">{profile?.name?.[0]?.toUpperCase() ?? "S"}</span>
        <span className="min-w-0">
          <span className="block truncate text-caption font-medium">{profile?.name || "Profile"}</span>
          <span className="block text-xs text-ink-3">Preferences</span>
        </span>
      </Link>
    </aside>
  );
}
