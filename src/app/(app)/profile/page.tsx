"use client";

import { Suspense, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bookmark, ChevronDown, ChevronRight, CloudSun, LogOut, Pencil, Shirt, SlidersHorizontal, Sparkles } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Swatch } from "@/components/ui/swatch";
import { toast } from "@/components/ui/toast";
import { ChoicePicker, ClimatePicker, ColourPicker, OccasionPicker, StylePicker, Toggle, WearPicker } from "@/components/prefs/pickers";
import { QUESTIONS } from "@/components/prefs/more-about-you";
import { SeasonPicker } from "@/components/prefs/season-picker";
import { useStore } from "@/lib/store";
import { EMPTY_PREFS, type Prefs } from "@/lib/types";

type Base = "name" | "wear" | "styles" | "occasions" | "love" | "avoid" | "weather" | "season" | "shopping";
type Editor = Base | (typeof QUESTIONS)[number]["key"] | null;

function Row({ label, value, onClick }: { label: string; value: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="grid min-h-13 w-full grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_auto] items-center gap-2 rounded-lg px-2.5 py-2.5 text-left transition-colors hover:bg-stone active:bg-stone">
      <span className="text-caption font-medium text-ink">{label}</span>
      <span className="flex min-w-0 flex-wrap items-center justify-end gap-1.5 text-right text-caption text-ink-2 [overflow-wrap:anywhere]">{value}</span>
      <ChevronRight className="size-4 text-ink-3" aria-hidden />
    </button>
  );
}

function SettingsGroup({ title, description, icon, children }: { title: string; description: string; icon: ReactNode; children: ReactNode }) {
  return (
    <details name="profile-settings" className="group overflow-hidden rounded-xl border border-line bg-surface">
      <summary className="flex min-h-18 cursor-pointer list-none items-center gap-3 p-3.5 hover:bg-stone/60 [&::-webkit-details-marker]:hidden">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-stone text-champagne-ink">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">{title}</span>
          <span className="mt-0.5 block text-xs text-ink-3">{description}</span>
        </span>
        <ChevronDown className="size-4 shrink-0 text-ink-3 group-open:rotate-180" aria-hidden />
      </summary>
      <div className="mx-3.5 divide-y divide-line border-t border-line pb-2">{children}</div>
    </details>
  );
}

const none = <span className="text-ink-3">Not set</span>;

export default function ProfilePage() {
  return <Suspense><Profile /></Suspense>;
}

function Profile() {
  const { profile, session, items, outfits, mode, saveProfile, signOut } = useStore();
  // ?edit=season (from the weather pill on Home) opens that editor straight away.
  const editParam = useSearchParams().get("edit");
  const [editor, setEditor] = useState<Editor>(() => (editParam === "season" ? "season" : null));
  const [draft, setDraft] = useState<Prefs>({ ...EMPTY_PREFS, ...profile?.prefs });
  const [name, setName] = useState(profile?.name ?? "");
  const [busy, setBusy] = useState(false);
  const p = { ...EMPTY_PREFS, ...profile?.prefs };
  const set = <K extends keyof Prefs>(k: K) => (v: Prefs[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const edit = (e: Editor) => { setDraft(p); setName(profile?.name ?? ""); setEditor(e); };
  async function save() {
    if (!profile) return;
    setBusy(true);
    try { await saveProfile({ ...profile, name: name.trim() || profile.name, prefs: draft }); setEditor(null); toast("Preferences saved"); }
    catch { toast("Couldn't save. Try again.", "error"); }
    finally { setBusy(false); }
  }

  const mostWorn = items.reduce<(typeof items)[number] | undefined>((top, item) => !top || item.wearCount > top.wearCount ? item : top, undefined);
  const style = p.styles[0];
  const wears = items.reduce((total, item) => total + item.wearCount, 0);

  const editors: Record<Exclude<Editor, null>, { title: string; body: ReactNode }> = {
    ...(Object.fromEntries(QUESTIONS.map((q) => [q.key, {
      title: q.title,
      body: <><p className="-mt-1 mb-4 text-caption text-ink-3">{q.why}</p><ChoicePicker options={q.options} value={draft[q.key] as string} notes={q.notes} onChange={(v) => setDraft((d) => ({ ...d, [q.key]: v }))} /></>,
    }])) as Record<(typeof QUESTIONS)[number]["key"], { title: string; body: ReactNode }>),
    name: { title: "Your name", body: <Input label="First name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" /> },
    wear: { title: "You usually wear", body: <WearPicker value={draft.wear} onChange={set("wear")} /> },
    styles: { title: "Your styles", body: <StylePicker value={draft.styles} onChange={set("styles")} wear={draft.wear} /> },
    occasions: { title: "Occasions", body: <OccasionPicker value={draft.occasions} onChange={set("occasions")} /> },
    love: { title: "Colours you love", body: <ColourPicker value={draft.loveColours} onChange={set("loveColours")} disabled={draft.avoidColours} /> },
    avoid: { title: "Colours you avoid", body: <ColourPicker value={draft.avoidColours} onChange={set("avoidColours")} disabled={draft.loveColours} /> },
    shopping: { title: "Shopping ideas", body: (
      <div className="flex flex-col gap-4">
        <Toggle checked={draft.shopping} onChange={set("shopping")} label="Suggest pieces worth adding" note="At most one per look, only when it clearly lifts the outfit, and never when you already own something that works." />
        {draft.shopHidden.length > 0 && (
          <Button variant="secondary" size="sm" className="self-start" onClick={() => setDraft((d) => ({ ...d, shopHidden: [] }))}>
            Show {draft.shopHidden.length} hidden {draft.shopHidden.length === 1 ? "idea" : "ideas"} again
          </Button>
        )}
      </div>
    ) },
    season: { title: "Season right now", body: <><p className="-mt-1 mb-4 text-caption text-ink-3">Decides jackets, fabrics and rainy-day rules. A picked season stays until you set it back to Auto.</p><SeasonPicker value={draft.currentSeason} onChange={set("currentSeason")} /></> },
    weather: { title: "Weather", body: <div className="flex flex-col gap-4"><ClimatePicker value={draft.climate} onChange={set("climate")} /><Toggle checked={draft.liveWeather} onChange={set("liveWeather")} label="Use today's weather" note="Uses your location only to fetch the temperature." /></div> },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pt-safe md:px-10">
      <header className="pt-6 pb-5 md:pt-10">
        <h1 className="font-display text-title">Profile</h1>
      </header>

      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
        <div className="min-w-0 space-y-4">
          <section aria-label="Your account" className="overflow-hidden rounded-xl border border-line bg-surface">
            <div className="flex items-center gap-3 p-4">
              <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-champagne/15 text-lg font-semibold text-champagne-ink">{profile?.name?.[0]?.toUpperCase() ?? "S"}</span>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-display text-heading">{profile?.name || "Your account"}</h2>
                <p className="mt-0.5 break-all text-xs text-ink-3">{mode === "local" ? "Demo wardrobe" : session?.email}</p>
              </div>
              <Button size="icon" variant="ghost" aria-label="Edit name" title="Edit name" onClick={() => edit("name")}><Pencil className="size-4" aria-hidden /></Button>
            </div>

            <button type="button" onClick={() => edit("styles")} className="group relative mx-3.5 mb-3.5 grid min-h-28 w-[calc(100%-1.75rem)] grid-cols-[minmax(0,1fr)_34%] overflow-hidden rounded-lg bg-stone text-left hover:bg-line">
              <span className="flex min-w-0 flex-col justify-center gap-1 p-3.5">
                <span className="text-xs text-champagne-ink">Your style</span>
                <span className="font-display text-heading">{style ?? "Find your style"}</span>
                <span className="flex items-center gap-1 text-xs text-ink-2">Edit styles <ArrowUpRight className="size-3" aria-hidden /></span>
              </span>
              <span className="relative min-h-full bg-studio" aria-hidden>
                {style ? <Image src={`/styles/${style.toLowerCase().replace(" ", "-")}.webp`} alt="" fill sizes="140px" className="object-cover object-[center_38%]" />
                  : <Sparkles className="absolute top-1/2 left-1/2 size-7 -translate-x-1/2 -translate-y-1/2 text-champagne" />}
              </span>
            </button>
          </section>

          <section aria-label="Wardrobe activity" className="grid grid-cols-2 gap-2">
            <Link href="/wardrobe" className="rounded-xl border border-line bg-surface p-3.5 hover:bg-stone">
              <span className="flex items-center justify-between text-ink-3"><Shirt className="size-4 text-champagne-ink" aria-hidden /><ArrowUpRight className="size-3.5" aria-hidden /></span>
              <span className="mt-2 block font-display text-heading tabular-nums">{items.length} <span className="text-caption font-normal text-ink-2">pieces</span></span>
            </Link>
            <Link href="/outfits?tab=saved" className="rounded-xl border border-line bg-surface p-3.5 hover:bg-stone">
              <span className="flex items-center justify-between text-ink-3"><Bookmark className="size-4 text-champagne-ink" aria-hidden /><ArrowUpRight className="size-3.5" aria-hidden /></span>
              <span className="mt-2 block font-display text-heading tabular-nums">{outfits.length} <span className="text-caption font-normal text-ink-2">saved looks</span></span>
            </Link>
            <p className="col-span-2 px-1 text-xs text-ink-3">{wears} piece {wears === 1 ? "wear" : "wears"} logged{mostWorn && mostWorn.wearCount > 0 && <> · Most worn: {mostWorn.name} ({mostWorn.wearCount}×)</>}</p>
          </section>
        </div>

        <section aria-labelledby="profile-settings-heading" className="min-w-0 space-y-2">
          <h2 id="profile-settings-heading" className="mb-3 px-1 font-display text-heading">Settings</h2>
          <SettingsGroup title="Style preferences" description="What you wear, occasions and colours" icon={<Sparkles className="size-[18px]" aria-hidden />}>
            <Row label="You usually wear" value={p.wear === "Both" ? "Everything" : `${p.wear}swear`} onClick={() => edit("wear")} />
            <Row label="Styles" value={p.styles.length ? p.styles.join(", ") : none} onClick={() => edit("styles")} />
            <Row label="Occasions" value={p.occasions.length ? p.occasions.join(", ") : none} onClick={() => edit("occasions")} />
            <Row label="Colours you love" value={p.loveColours.length ? p.loveColours.map((c) => <Swatch key={c} id={c} className="size-5" />) : none} onClick={() => edit("love")} />
            <Row label="Colours you avoid" value={p.avoidColours.length ? p.avoidColours.map((c) => <Swatch key={c} id={c} className="size-5" />) : none} onClick={() => edit("avoid")} />
          </SettingsGroup>
          <SettingsGroup title="Daily suggestions" description={`${p.currentSeason === "Auto" ? "Auto season" : p.currentSeason} · Shopping ideas ${p.shopping ? "on" : "off"}`} icon={<CloudSun className="size-[18px]" aria-hidden />}>
            <Row label="Season" value={p.currentSeason} onClick={() => edit("season")} />
            <Row label="Weather" value={`${p.climate} · ${p.liveWeather ? "Live on" : "Live off"}`} onClick={() => edit("weather")} />
            <Row label="Shopping ideas" value={p.shopping ? "On" : "Off"} onClick={() => edit("shopping")} />
          </SettingsGroup>
          <SettingsGroup title="Fine-tune your style" description="Dress code, prints, accessories and more" icon={<SlidersHorizontal className="size-[18px]" aria-hidden />}>
            {QUESTIONS.map((q) => <Row key={q.key} label={q.label} value={p[q.key]} onClick={() => edit(q.key)} />)}
          </SettingsGroup>

          <Button variant="ghost" className="mt-2 text-ink-2" onClick={signOut}><LogOut className="size-4" aria-hidden /> Sign out</Button>
        </section>
      </div>

      <BottomSheet open={!!editor} onClose={() => setEditor(null)} title={editor ? editors[editor].title : ""}>
        {editor && (
          <div className="pb-2">
            {editors[editor].body}
            <Button block size="lg" className="mt-6" loading={busy} onClick={save}>Save</Button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
