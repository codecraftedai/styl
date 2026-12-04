import type { ReactNode } from "react";

type EmptyStateProps = { icon: ReactNode; title: string; body: string; action?: ReactNode };

export function EmptyState({ icon, title, body, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center sm:py-20">
      <div className="mb-1 flex size-12 items-center justify-center rounded-2xl bg-stone text-champagne">{icon}</div>
      <h2 className="font-display text-[1.375rem] tracking-tight">{title}</h2>
      <p className="max-w-xs text-ink-3">{body}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
