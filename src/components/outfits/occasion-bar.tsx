"use client";

import { Chip } from "@/components/ui/chip";
import type { Occasion } from "@/lib/types";

export function OccasionBar({ list, value, onChange }: { list: Occasion[]; value: Occasion; onChange: (o: Occasion) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto p-1 no-scrollbar" role="group" aria-label="Occasion">
      {list.map((o) => <Chip key={o} selected={o === value} onClick={() => onChange(o)}>{o}</Chip>)}
    </div>
  );
}
