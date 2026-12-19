import { HealthStatus, InsightSeverity } from '@/types/analytics';
import { cn } from '@/lib/utils';

export function StatusBadge({ status }: { status: HealthStatus }) {
  const styles: Record<HealthStatus, string> = {
    HEALTHY:
      'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    WARNING:
      'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    CRITICAL:
      'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
  };

  const dotColors: Record<HealthStatus, string> = {
    HEALTHY: 'bg-emerald-500',
    WARNING: 'bg-amber-500',
    CRITICAL: 'bg-rose-500 animate-pulse',
  };

  const labels: Record<HealthStatus, string> = {
    HEALTHY: 'Healthy',
    WARNING: 'Warning',
    CRITICAL: 'Critical',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium tracking-tight',
        styles[status],
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', dotColors[status])} />
      {labels[status]}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: InsightSeverity }) {
  const styles: Record<InsightSeverity, string> = {
    CRITICAL:
      'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25',
    HIGH: 'bg-orange-500/12 text-orange-600 dark:text-orange-400 border-orange-500/25',
    MEDIUM:
      'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25',
    LOW: 'bg-zinc-500/12 text-zinc-600 dark:text-zinc-400 border-zinc-500/25',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider',
        styles[severity],
      )}
    >
      {severity}
    </span>
  );
}

export function HealthScoreBar({
  score,
  status,
}: {
  score: number;
  status: HealthStatus;
}) {
  const barColor: Record<HealthStatus, string> = {
    HEALTHY: 'bg-emerald-500',
    WARNING: 'bg-amber-500',
    CRITICAL: 'bg-rose-500',
  };

  return (
    <div className="flex items-center gap-2.5">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div
          className={cn('h-full rounded-full transition-all duration-300', barColor[status])}
          style={{ width: `${Math.max(4, score)}%` }}
        />
      </div>
      <span className="font-mono text-xs font-medium tabular-nums text-[var(--text-primary)]">
        {score}
      </span>
    </div>
  );
}
