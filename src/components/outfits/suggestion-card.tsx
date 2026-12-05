"use client";

import { useId, useState } from "react";
import { ArrowLeftRight, Bookmark, Check, ChevronDown, Lightbulb, RefreshCw, Shirt, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { ItemImage } from "@/components/wardrobe/item-image";
import { today, useStore } from "@/lib/store";
import type { Suggestion } from "@/lib/suggest";
import type { Swapper } from "@/lib/use-suggestions";
import { SLOTS, type Occasion } from "@/lib/types";
import { ScoreFactors } from "./score-breakdown";
import { ShopIdea } from "./shop-idea";

type SuggestionCardProps = {
  s: Suggestion;
  occasion: Occasion;
  index: number;
  featured?: boolean;
  meta?: string;
  swapper?: Swapper;
  onNext?: () => void;
  must?: string;
};

export function SuggestionCard({ s: suggested, occasion, index, meta, swapper, onNext, must, featured = false }: SuggestionCardProps) {
  const { urls, items, outfits, markWorn, saveOutfit } = useStore();
  const [edited, setEdited] = useState<Suggestion | null>(null);
  const [details, setDetails] = useState(false);
  const detailsId = useId();
  const s = edited ?? suggested;
  const ordered = [...s.items].sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot));
  const ids = s.items.map((item) => item.id);
  const saved = outfits.some((outfit) => outfit.occasion === occasion && outfit.itemIds.length === ids.length && outfit.itemIds.every((id) => ids.includes(id)));
  const wornToday = ids.every((id) => items.some((item) => item.id === id && item.lastWorn === today()));
  const badge = s.verdict === "best" ? "Stylist’s pick" : s.verdict === "available" ? "Best available" : null;

  return (
    <article className={cn("min-w-0 rounded-xl border bg-surface p-3.5 sm:p-5", featured && badge ? "border-champagne/45" : "border-line")}>
      <header className="mb-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          {badge && <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-champagne-ink"><Sparkles className="size-3.5 shrink-0" aria-hidden />{badge}</p>}
          <h3 className="font-display text-heading">{edited ? "Your version" : featured ? `${occasion} look` : `Look ${index + 1}`}</h3>
          <p className="mt-0.5 text-xs text-ink-3">{s.items.length} pieces{meta && ` · ${meta}`}</p>
        </div>
        <div className="shrink-0 rounded-2xl bg-ivory px-3 py-2 text-right" aria-label={`Stylist rating ${s.rating.toFixed(1)} out of 10`}>
          <p aria-hidden className="leading-none"><span className="text-xl font-semibold tabular-nums">{s.rating.toFixed(1)}</span><span className="ml-0.5 text-xs text-ink-3">/10</span></p>
          <p aria-hidden className="mt-1 text-[11px] text-ink-3">Stylist rating</p>
        </div>
      </header>

      <ul aria-label="Pieces in this look" className={cn("grid grid-cols-3 gap-x-2 gap-y-3", featured && "sm:grid-cols-4 sm:gap-x-3")}>
        {ordered.map((item) => {
          const src = urls[item.imagePath];
          const tile = (
            <>
              {src ? <ItemImage key={src} src={src} alt="" fit="cover" className={cn("aspect-square rounded-lg", featured && "sm:aspect-[5/4]")} />
                : <span className="grid aspect-square place-items-center rounded-lg bg-studio text-ink-3"><Shirt className="size-6" aria-hidden /></span>}
              <span className="mt-1.5 block text-xs leading-snug text-ink-2 [overflow-wrap:anywhere]">{item.name}</span>
            </>
          );
          const canSwap = swapper?.can(s.items, item);
          return (
            <li key={item.id} className="min-w-0">
              {canSwap ? (
                <button type="button" aria-label={`Swap ${item.name}`} onClick={() => {
                  const next = swapper?.next(s.items, item);
                  if (next) setEdited(next);
                }} className="relative block w-full rounded-lg text-left">
                  {tile}
                  <span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-ivory/90 text-ink" aria-hidden><ArrowLeftRight className="size-3" /></span>
                </button>
              ) : tile}
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex items-center gap-2">
        <Button className="min-w-0 flex-1 px-3" disabled={wornToday} onClick={() => markWorn(ids)}>
          {wornToday ? <><Check className="size-4" aria-hidden /> Wearing today</> : <><Shirt className="size-4" aria-hidden /> Wear this</>}
        </Button>
        <Button size="icon" variant="secondary" aria-label={saved ? "Saved" : "Save outfit"} disabled={saved}
          onClick={() => saveOutfit({ name: `${occasion} look`, itemIds: ids, occasion })}>
          <Bookmark className={cn("size-4", saved && "fill-ink")} aria-hidden />
        </Button>
        {onNext && <Button size="icon" variant="secondary" aria-label="Next look" title="Next look" onClick={onNext}><RefreshCw className="size-4" aria-hidden /></Button>}
      </div>

      <div className="mt-3 border-t border-line">
        <button type="button" aria-expanded={details} aria-controls={detailsId} onClick={() => setDetails((open) => !open)}
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg pr-0.5 text-left text-caption font-medium text-ink-2 hover:text-ink">
          {details ? "Hide outfit details" : "Why this works & score details"}
          <ChevronDown className={cn("size-4 shrink-0", details && "rotate-180")} aria-hidden />
        </button>
        <div id={detailsId} hidden={!details}>
          {details && (
            <div className="space-y-4 pb-2">
              {s.reasons.length > 0 && <ul className="space-y-2">
                {s.reasons.map((reason) => <li key={reason} className="flex items-start gap-2 text-caption text-ink-2">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-champagne" aria-hidden />{reason}
                </li>)}
              </ul>}
              {s.tip && <p className="flex items-start gap-2 rounded-lg bg-stone p-3 text-caption text-ink-2">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-champagne" aria-hidden />
                <span><strong className="font-semibold text-ink">Stylist tip. </strong>{s.tip}</span>
              </p>}
              <ScoreFactors factors={s.factors} />
              <ShopIdea look={s.items} occasion={occasion} must={must} />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
