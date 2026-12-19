import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { KpiMetric } from '@/types/analytics';
import { cn, formatCompactNumber, formatCurrency, formatLatency, formatPercent } from '@/lib/utils';
import { StatusBadge } from './HealthIndicator';

function useAnimatedValue(target: number, durationMs = 450) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(target);
      return;
    }

    const start = display;
    const diff = target - start;
    if (Math.abs(diff) < 0.0001) return;

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(start + diff * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target]);

  return display;
}

export function MetricCard({
  metric,
  invertDeltaColor = false,
  index = 0,
}: {
  metric: KpiMetric;
  invertDeltaColor?: boolean;
  index?: number;
}) {
  const animated = useAnimatedValue(metric.value);

  const formattedValue = (() => {
    if (metric.unit === 'requests') return formatCompactNumber(Math.round(animated));
    if (metric.unit === '%') return formatPercent(animated, 2);
    if (metric.unit === 'USD') return formatCurrency(animated);
    if (metric.unit === 'ms') return formatLatency(animated);
    return animated.toLocaleString();
  })();

  const delta = metric.percentageChange;
  const isPositive = delta !== null && delta > 0;
  const isNegative = delta !== null && delta < 0;

  // For error rate, latency, and cost, an increase is bad (invertDeltaColor = true)
  const deltaTone =
    delta === null || Math.abs(delta) < 0.01
      ? 'text-[var(--text-muted)]'
      : invertDeltaColor
        ? isPositive
          ? 'text-rose-500 dark:text-rose-400'
          : 'text-emerald-600 dark:text-emerald-400'
        : isPositive
          ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-rose-500 dark:text-rose-400';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: index * 0.04 }}
      className="group relative flex flex-col justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--border-strong)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          {metric.label}
        </span>
        <StatusBadge status={metric.status} />
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-3">
        <span className="text-2xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
          {formattedValue}
        </span>

        {delta !== null ? (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 font-mono text-xs font-medium tabular-nums',
              deltaTone,
            )}
            title="Change vs previous equivalent period"
          >
            {isPositive ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : isNegative ? (
              <ArrowDownRight className="h-3.5 w-3.5" />
            ) : (
              <Minus className="h-3.5 w-3.5" />
            )}
            {delta > 0 ? '+' : ''}
            {delta.toFixed(1)}%
          </span>
        ) : (
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            No prior window
          </span>
        )}
      </div>

      <p className="mt-2 truncate text-[11px] text-[var(--text-muted)]" title={metric.contextNote}>
        {metric.contextNote}
      </p>
    </motion.div>
  );
}
