"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { Shuffle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { Builder } from "@/components/outfits/builder";
import { OccasionBar } from "@/components/outfits/occasion-bar";
import { SavedList } from "@/components/outfits/saved-list";
import { SuggestionCard } from "@/components/outfits/suggestion-card";
import { WeatherLine } from "@/components/outfits/weather-line";
import { useStore } from "@/lib/store";
import { defaultOccasion, useOccasions, useSuggestions } from "@/lib/use-suggestions";
import { cn } from "@/lib/cn";

const TABS = ["For you", "Saved", "Build"] as const;
type Tab = (typeof TABS)[number];

export default function OutfitsPage() {
  return <Suspense><OutfitRoute /></Suspense>;
}

function OutfitRoute() {
  const params = useSearchParams();
  return <Outfits key={params.get("with") ?? ""} />;
}

function Outfits() {
  const { items, profile, outfits } = useStore();
  const occasions = useOccasions();
  const params = useSearchParams();
  const router = useRouter();
  const tab = TABS.find((t) => t.toLowerCase() === params.get("tab")) ?? "For you";

  function setTab(next: Tab) {
    const query = new URLSearchParams(params);
    if (next === "For you") query.delete("tab");
    else query.set("tab", next.toLowerCase());
    router.replace(query.size ? `/outfits?${query}` : "/outfits", { scroll: false });
  }
  const [occasion, setOccasion] = useState(() => defaultOccasion(occasions, profile?.prefs.occasions ?? []));
  const [seed, setSeed] = useState(1);
  const withId = params.get("with");

  const { list, swapper, missing, gap, weather, now, season, wet } = useSuggestions(occasion, seed, withId);
  const anchor = items.find((i) => i.id === withId);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-safe md:px-10">
      <header className="flex items-end justify-between pt-8 pb-6">
        <div>
          <h1 className="font-display text-title">Outfits</h1>
          <div className="mt-1"><WeatherLine weather={weather} now={now} season={season} wet={wet} /></div>
        </div>
      </header>

      <div role="tablist" aria-label="Outfits" className="mb-6 grid grid-cols-3 gap-1 rounded-2xl bg-surface p-1 md:max-w-md">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} type="button" onClick={() => setTab(t)}
            className={cn("relative min-h-11 rounded-xl text-caption font-semibold transition-colors", tab === t ? "text-ink" : "text-ink-3 hover:text-ink")}>
            {tab === t && <motion.span layoutId="outfit-tab" className="absolute inset-0 rounded-xl bg-stone" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
            <span className="relative">{t}{t === "Saved" && outfits.length > 0 && <span className={cn("ml-1.5 tabular-nums", tab === t ? "opacity-60" : "text-ink-3")}>{outfits.length}</span>}</span>
          </button>
        ))}
      </div>

      {tab === "For you" && (
        <>
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1"><OccasionBar list={occasions} value={occasion} onChange={(o) => { setOccasion(o); setSeed(1); }} /></div>
            <IconButton label="Shuffle suggestions" tone="filled" icon={<Shuffle className="size-[18px]" />} onClick={() => setSeed((s) => s + 1)} disabled={!list.length} />
          </div>
          {anchor && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-line bg-surface py-2 pr-2 pl-4 text-caption">
              <span className="text-ink-2">Styling your <span className="font-medium text-ink">{anchor.name.toLowerCase()}</span></span>
              <Button size="sm" variant="secondary" className="shrink-0" onClick={() => { router.replace("/outfits", { scroll: false }); }}>Show all</Button>
            </div>
          )}

          {missing ? (
            <EmptyState icon={<Sparkles className="size-6 stroke-[1.25]" />} title="Almost ready to style you" body={missing}
              action={<Link href="/add" className="inline-flex h-12 items-center rounded-full bg-ink px-6 font-semibold text-on-ink transition-colors hover:bg-ink/90">Add a piece</Link>} />
          ) : list.length === 0 ? (
            <EmptyState icon={<Sparkles className="size-6 stroke-[1.25]" />} title={gap ? `Nothing for ${occasion.toLowerCase()} yet` : "Nothing fits this one yet"}
              body={gap ?? (anchor ? "We couldn't build a look around this piece. Add something to pair with it." : "Try another occasion, or add a few more pieces.")}
              action={gap ? <Link href="/add" className="inline-flex h-12 items-center rounded-full bg-ink px-6 font-semibold text-on-ink transition-colors hover:bg-ink/90">Add a piece</Link> : undefined} />
          ) : (
            <>
            <p className="mt-5 text-caption text-ink-3" role="status">{list.length} {list.length === 1 ? "look" : "looks"} for {occasion.toLowerCase()}<span className="md:hidden">{list.length > 1 && " · swipe for more"}</span></p>
            <motion.div key={`${occasion}-${seed}`} className="mt-3 -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-6 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 xl:grid-cols-3"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              {list.map((s, i) => (
                <div key={s.items.map((x) => x.id).join()} className="w-[82vw] max-w-sm shrink-0 snap-center md:w-auto md:max-w-none">
                  <SuggestionCard s={s} occasion={occasion} index={i} swapper={swapper} must={withId ?? undefined} />
                </div>
              ))}
            </motion.div>
            </>
          )}
        </>
      )}

      {tab === "Saved" && <SavedList onBuild={() => setTab("Build")} />}
      {tab === "Build" && (items.length ? <Builder occasion={occasion} initial={params.get("items")?.split(",") ?? []} /> : (
        <EmptyState icon={<Sparkles className="size-6 stroke-[1.25]" />} title="Nothing to build with" body="Add a few pieces first." action={<Link href="/add" className="inline-flex h-12 items-center rounded-full bg-ink px-6 font-semibold text-on-ink transition-colors hover:bg-ink/90">Add a piece</Link>} />
      ))}
    </div>
  );
}
