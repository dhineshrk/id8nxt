export function LoadingState({ cards = 4 }: { cards?: number }) {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: cards }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
          >
            <div className="h-3 w-24 rounded bg-[var(--bg-subtle)]" />
            <div className="mt-4 h-7 w-32 rounded bg-[var(--bg-subtle)]" />
            <div className="mt-3 h-2.5 w-40 rounded bg-[var(--bg-subtle)]" />
          </div>
        ))}
      </div>
      <div className="h-72 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
    </div>
  );
}
