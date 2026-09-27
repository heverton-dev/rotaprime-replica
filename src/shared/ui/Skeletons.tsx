import { cn } from "@/lib/utils";

/** Esqueleto de lista (pulsação do transitions.dev) usado enquanto os dados carregam. */
export function ListSkeleton({ linhas = 4, className }: { linhas?: number; className?: string }) {
  return (
    <div
      className={cn("t-skel-pulse divide-y divide-border", className)}
      aria-busy="true"
      aria-live="polite"
    >
      {Array.from({ length: linhas }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-4 py-3.5">
          <div className="size-9 shrink-0 rounded-full bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/5 rounded bg-muted" />
            <div className="h-2.5 w-3/5 rounded bg-muted" />
          </div>
          <div className="h-5 w-16 rounded bg-muted" />
        </div>
      ))}
      <span className="sr-only">A carregar…</span>
    </div>
  );
}

/** Esqueleto de cartões de indicadores. */
export function StatSkeleton({
  quantidade = 4,
  className,
}: {
  quantidade?: number;
  className?: string;
}) {
  return (
    <div
      className={cn("t-skel-pulse grid gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}
      aria-busy="true"
    >
      {Array.from({ length: quantidade }).map((_, i) => (
        <div key={i} className="rounded-lg border border-border bg-card p-5">
          <div className="h-2.5 w-1/2 rounded bg-muted" />
          <div className="mt-3 h-7 w-2/3 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
