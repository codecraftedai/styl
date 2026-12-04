"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Guard } from "@/components/shell/guard";

const photos = ["/styles/classic.webp", "/styles/minimal.webp", "/styles/smart-casual.webp"] as const;

export default function Welcome() {
  return (
    <Guard need="signed-out">
      <main className="mx-auto flex min-h-dvh max-w-6xl flex-col px-5 pt-safe pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10">
        <header className="flex min-h-18 items-center justify-between">
          <span className="font-display text-[1.625rem] tracking-tight">Styl</span>
          <Link href="/login" className="grid min-h-11 place-items-center rounded-full px-4 text-caption font-medium text-ink-2 hover:bg-stone hover:text-ink">Sign in</Link>
        </header>
        <div className="grid flex-1 content-center gap-8 py-6 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-14">
          <div>
            <h1 className="max-w-md font-display text-display text-balance lg:text-[3.75rem]">Your wardrobe.<br />More ways to wear it.</h1>
            <p className="mt-4 max-w-sm text-base text-ink-2">Photograph the clothes you own and get outfit ideas for your day, your plans, and your style.</p>
            <Link href="/login?new=1" className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-ink px-5 font-semibold text-on-ink transition-colors hover:bg-ink/90">
              Get started <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div aria-hidden className="grid aspect-[3/2] grid-cols-3 gap-1.5 overflow-hidden rounded-2xl bg-surface sm:gap-2">
            {photos.map((src, index) => (
              <div key={src} className="relative min-w-0">
                <Image src={src} alt="" fill sizes="(min-width: 1024px) 180px, 33vw" className={index === 1 ? "object-cover object-center" : "object-cover object-[center_40%]"} />
              </div>
            ))}
          </div>
        </div>
        <p className="text-caption text-ink-3">A private wardrobe for everyday dressing.</p>
      </main>
    </Guard>
  );
}
