"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, ChevronDown, CircleAlert, Plus, Shirt } from "lucide-react";
import { wardrobeGaps } from "@/lib/gaps";
import { needsReview } from "@/lib/analysis";
import { EMPTY_PREFS, type Item } from "@/lib/types";
import { OccasionBar } from "@/components/outfits/occasion-bar";
import { SuggestionCard } from "@/components/outfits/suggestion-card";
import { WeatherLine } from "@/components/outfits/weather-line";
import { WinterNudge } from "@/components/outfits/winter-nudge";
import { ItemDetail } from "@/components/wardrobe/item-detail";
import { ItemImage } from "@/components/wardrobe/item-image";
import { today, useStore } from "@/lib/store";
import { defaultOccasion, useOccasions, useSuggestions } from "@/lib/use-suggestions";

function Pieces({ title, items, urls, onOpen }: { title: string; items: Item[]; urls: Record<string, string>; onOpen: (id: string) => void }) {
  if (!items.length) return null;
  return (
    <section>
      <h2 className="mb-3 font-display text-heading">{title}</h2>
      <ul className="grid grid-cols-3 gap-x-2 gap-y-4">
        {items.map((item) => (
          <li key={item.id} className="min-w-0">
            <button type="button" onClick={() => onOpen(item.id)} className="block w-full rounded-lg text-left">
              {urls[item.imagePath] ? <ItemImage src={urls[item.imagePath]} alt="" fit="cover" className="aspect-square rounded-lg" />
                : <span className="grid aspect-square place-items-center rounded-lg bg-studio text-ink-3"><Shirt className="size-5" aria-hidden /></span>}
              <span className="mt-2 block text-xs leading-snug text-ink-2 [overflow-wrap:anywhere]">{item.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Home() {
  const { profile, items, urls, outfits } = useStore();
  const occasions = useOccasions();
  const [occasion, setOccasion] = useState(() => defaultOccasion(occasions, profile?.prefs.occasions ?? []));
  const [pick, setPick] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const { list, swapper, missing, gap, unchecked, weather, now, season, wet } = useSuggestions(occasion, 1);
  const recommended = list.find((look) => look.verdict);
  const looks = recommended ? [recommended, ...list.filter((look) => look !== recommended)] : list;
  const index = looks.length ? pick % looks.length : 0;
  const look = looks[index];
  const open = items.find((item) => item.id === openId);
  const date = today();
  const recent = items.slice(0, 3);
  const forgotten = items.filter((item) => !recent.includes(item) && item.slot !== "accessory" && (!item.lastWorn || Date.parse(date) - Date.parse(item.lastWorn) > 21 * 86_400_000) && Date.parse(date) - Date.parse(item.createdAt) > 7 * 86_400_000).slice(0, 3);
  const gaps = items.length >= 5 ? wardrobeGaps(items.filter((item) => !needsReview(item)), { ...EMPTY_PREFS, ...profile?.prefs }, date) : [];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-safe md:px-10">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-6 pb-5 md:pt-10">
        <div>
          <p className="text-caption text-ink-3">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="mt-1 font-display text-title">{profile?.name ? `Today, ${profile.name}` : "Today"}</h1>
        </div>
        <Link href="/profile?edit=season" aria-label="Change season" className="inline-flex min-h-11 items-center rounded-full border border-line px-3 hover:bg-stone">
          <WeatherLine weather={weather} now={now} season={season} wet={wet} />
        </Link>
      </header>

      <div className="grid min-w-0 gap-7 xl:grid-cols-[minmax(0,1.65fr)_minmax(15rem,1fr)]">
        <section className="min-w-0" aria-labelledby="todays-look">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-x-2">
            <h2 id="todays-look" className="font-display text-heading">{missing ? "Start your wardrobe" : "What to wear today"}</h2>
            <Link href={`/outfits?occasion=${encodeURIComponent(occasion)}`} className="flex min-h-11 items-center gap-1.5 rounded-full px-2 text-caption font-medium text-champagne-ink hover:bg-stone">
              All outfits <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          {missing ? (
            <div className="rounded-xl border border-line bg-surface p-5">
              <span className="grid size-11 place-items-center rounded-full bg-stone text-champagne"><Shirt className="size-5" aria-hidden /></span>
              <h3 className="mt-4 font-display text-heading">{items.length ? "Add pieces that go together" : "Start with what you wear most"}</h3>
              <p className="mt-1.5 max-w-md text-body text-ink-2">{missing}</p>
              <Link href="/add" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 font-semibold text-on-ink hover:bg-ink/90">
                <Plus className="size-4" aria-hidden /> Add a piece
              </Link>
            </div>
          ) : (
            <>
              <OccasionBar list={occasions} value={occasion} onChange={(value) => { setOccasion(value); setPick(0); }} />
              <div className="mt-2 min-w-0">
                {look ? <SuggestionCard key={JSON.stringify([occasion, look.items.map((item) => item.id)])} s={look} occasion={occasion} index={index} swapper={swapper} meta={looks.length > 1 ? `${index + 1} of ${looks.length}` : undefined} onNext={looks.length > 1 ? () => setPick((value) => value + 1) : undefined} featured />
                  : <p className="rounded-xl border border-line bg-surface p-5 text-ink-2">{gap ?? "Try another occasion or add a few more pieces."}</p>}
              </div>
            </>
          )}
        </section>

        <div className="min-w-0 space-y-5">
          <div aria-label="Wardrobe shortcuts" role="group" className="divide-y divide-line rounded-xl border border-line bg-surface px-3">
            <Link href="/wardrobe" className="flex min-h-13 items-center gap-3 px-1 text-caption font-medium hover:text-champagne-ink">
              <Shirt className="size-4" aria-hidden /> Wardrobe <span className="ml-auto font-normal text-ink-3">{items.length} {items.length === 1 ? "piece" : "pieces"}</span><ArrowRight className="size-4 text-ink-3" aria-hidden />
            </Link>
            <Link href="/outfits?tab=saved" className="flex min-h-13 items-center gap-3 px-1 text-caption font-medium hover:text-champagne-ink">
              <Bookmark className="size-4" aria-hidden /> Saved looks <span className="ml-auto font-normal text-ink-3">{outfits.length} saved</span><ArrowRight className="size-4 text-ink-3" aria-hidden />
            </Link>
            {unchecked > 0 && <Link href="/wardrobe" className="flex min-h-13 items-center gap-3 px-1 text-caption text-champagne-ink">
              <CircleAlert className="size-4 shrink-0" aria-hidden /> {unchecked} {unchecked === 1 ? "piece needs" : "pieces need"} review <ArrowRight className="ml-auto size-4 shrink-0" aria-hidden />
            </Link>}
          </div>

          <Pieces title="Recently added" items={recent} urls={urls} onOpen={setOpenId} />
          <Pieces title="Rediscover" items={forgotten} urls={urls} onOpen={setOpenId} />

          {gaps.length > 0 && <details className="group rounded-xl border border-line px-4">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-lg text-caption font-semibold [&::-webkit-details-marker]:hidden">
              Pieces worth adding <ChevronDown className="size-4 text-ink-3 group-open:rotate-180" aria-hidden />
            </summary>
            <ul className="space-y-3 pb-4">
              {gaps.map((gap) => <li key={gap.key} className="text-caption"><p className="font-medium">{gap.name}</p><p className="text-ink-3">{gap.reason}</p></li>)}
            </ul>
          </details>}

          <WinterNudge />
        </div>
      </div>
      {open && <ItemDetail key={open.id} item={open} onClose={() => setOpenId(null)} />}
    </div>
  );
}
