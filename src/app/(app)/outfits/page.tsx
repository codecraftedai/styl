"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";
import { Shuffle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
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
  return <Outfits key={JSON.stringify([params.get("with"), params.get("occasion")])} />;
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
  const [occasion, setOccasion] = useState(() => occasions.find((value) => value === params.get("occasion")) ?? defaultOccasion(occasions, profile?.prefs.occasions ?? []));
  const [seed, setSeed] = useState(1);
  const withId = params.get("with");

  const { list, swapper, missing, gap, weather, now, season, wet } = useSuggestions(occasion, seed, withId);
  const recommended = list.find((look) => look.verdict);
  const alternatives = list.filter((look) => look !== recommended);
  const anchor = items.find((i) => i.id === withId);

  return (
    <div className="mx-auto max-w-5xl px-4 pt-safe md:px-10">
      <header className="flex flex-wrap items-end justify-between gap-2 pt-6 pb-5 md:pt-10">
        <div>
          <h1 className="font-display text-title">Outfits</h1>
          <p className="mt-1 text-caption text-ink-3">Choose a look from your wardrobe.</p>
        </div>
        <WeatherLine weather={weather} now={now} season={season} wet={wet} />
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
          <section aria-label="Choose an occasion" className="mb-4 rounded-2xl border border-line p-2">
            <div className="flex items-center justify-between gap-2 px-2">
              <h2 className="text-caption font-semibold text-ink">Occasion</h2>
              <Button size="sm" variant="ghost" onClick={() => setSeed((value) => value + 1)} disabled={!list.length}>
                <Shuffle className="size-4" aria-hidden /> Shuffle
              </Button>
            </div>
            <OccasionBar list={occasions} value={occasion} onChange={(o) => { setOccasion(o); setSeed(1); }} />
          </section>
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
            <div key={`${occasion}-${seed}`} className="mt-5 space-y-6">
              <p role="status" className="sr-only">{list.length} {list.length === 1 ? "look" : "looks"} for {occasion.toLowerCase()}</p>
              {recommended && <SuggestionCard key={recommended.items.map((item) => item.id).join()} s={recommended} occasion={occasion} index={0} swapper={swapper} must={withId ?? undefined} featured />}
              {alternatives.length > 0 && (
                <section aria-labelledby="other-looks">
                  <div className="mb-3 flex items-baseline justify-between gap-2">
                    <h2 id="other-looks" className="font-display text-heading">More looks</h2>
                    <p className="text-caption text-ink-3">{alternatives.length} {alternatives.length === 1 ? "option" : "options"}</p>
                  </div>
                  <div className="grid items-start gap-3 sm:grid-cols-2">
                    {alternatives.map((look, index) => <SuggestionCard key={look.items.map((item) => item.id).join()} s={look} occasion={occasion} index={index + (recommended ? 1 : 0)} swapper={swapper} must={withId ?? undefined} />)}
                  </div>
                </section>
              )}
            </div>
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
