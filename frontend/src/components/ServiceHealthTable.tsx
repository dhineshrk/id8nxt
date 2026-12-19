import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronRight } from 'lucide-react';
import { ServiceHealth } from '@/types/analytics';
import {
  cn,
  formatCompactNumber,
  formatCurrency,
  formatLatency,
  formatPercent,
} from '@/lib/utils';
import { HealthScoreBar, StatusBadge } from './HealthIndicator';
import { EmptyState } from './EmptyState';

type SortKey =
  | 'service'
  | 'region'
  | 'requests'
  | 'errorRatePercent'
  | 'p95Ms'
  | 'costUsd'
  | 'costPer1kRequests'
  | 'healthScore';

interface ServiceHealthTableProps {
  services: ServiceHealth[];
  onSelectService: (service: string) => void;
}

export function ServiceHealthTable({
  services,
  onSelectService,
}: ServiceHealthTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('healthScore');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'service' || key === 'region' || key === 'healthScore' ? 'asc' : 'desc');
    }
  };

  const sorted = useMemo(() => {
    return [...services].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av === null && bv === null) return 0;
      if (av === null) return 1;
      if (bv === null) return -1;
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      const na = Number(av);
      const nb = Number(bv);
      return sortDir === 'asc' ? na - nb : nb - na;
    });
  }, [services, sortKey, sortDir]);

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-[var(--accent)]" />
    ) : (
      <ArrowDown className="h-3 w-3 text-[var(--accent)]" />
    );
  };

  if (services.length === 0) {
    return (
      <EmptyState
        title="No matching services"
        description="No services match your active search, region, or date filters."
      />
    );
  }

  const columns: { key: SortKey; label: string; align?: 'right' }[] = [
    { key: 'service', label: 'Service' },
    { key: 'region', label: 'Region' },
    { key: 'requests', label: 'Requests', align: 'right' },
    { key: 'errorRatePercent', label: 'Error Rate', align: 'right' },
    { key: 'p95Ms', label: 'P95 Latency', align: 'right' },
    { key: 'costUsd', label: 'Infra Cost', align: 'right' },
    { key: 'costPer1kRequests', label: 'Cost / 1K Req', align: 'right' },
    { key: 'healthScore', label: 'Health Score' },
  ];

  return (
    <section className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            Service Health Overview
          </h2>
          <p className="text-[11px] text-[var(--text-muted)]">
            Click any service row to inspect daily trends, incidents, and unit economics
          </p>
        </div>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">
          {services.length} service{services.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 text-[11px] font-medium text-[var(--text-muted)]">
              {columns.map((col) => (
                <th key={col.key} className={cn('px-4 py-2.5', col.align === 'right' && 'text-right')}>
                  <button
                    type="button"
                    onClick={() => handleSort(col.key)}
                    className={cn(
                      'inline-flex items-center gap-1.5 hover:text-[var(--text-primary)]',
                      col.align === 'right' && 'flex-row-reverse',
                    )}
                  >
                    <span>{col.label}</span>
                    <SortIcon col={col.key} />
                  </button>
                </th>
              ))}
              <th className="px-4 py-2.5">Status</th>
              <th className="w-8 px-2 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {sorted.map((svc) => (
              <tr
                key={svc.service}
                onClick={() => onSelectService(svc.service)}
                className="group cursor-pointer transition-colors hover:bg-[var(--bg-subtle)]/60"
              >
                <td className="px-4 py-3 font-mono text-xs font-semibold text-[var(--text-primary)]">
                  <div className="flex items-center gap-2">
                    <span>{svc.service}</span>
                    {(svc.missingP95Count > 0 || svc.observedDays < svc.expectedDays) && (
                      <span
                        title="Has incomplete telemetry in selected window"
                        className="rounded border border-amber-500/25 bg-amber-500/10 px-1 py-0.2 font-sans text-[10px] font-normal text-amber-600 dark:text-amber-400"
                      >
                        partial
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-[var(--text-secondary)]">
                  {svc.region}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                  {formatCompactNumber(svc.requests)}
                </td>
                <td
                  className={cn(
                    'px-4 py-3 text-right font-mono tabular-nums',
                    svc.errorRatePercent >= 1.0
                      ? 'font-semibold text-rose-500 dark:text-rose-400'
                      : 'text-[var(--text-primary)]',
                  )}
                >
                  {formatPercent(svc.errorRatePercent, 2)}
                </td>
                <td
                  className={cn(
                    'px-4 py-3 text-right font-mono tabular-nums',
                    svc.p95Ms !== null && svc.p95Ms >= 500
                      ? 'font-semibold text-amber-600 dark:text-amber-400'
                      : 'text-[var(--text-primary)]',
                  )}
                >
                  {formatLatency(svc.p95Ms)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                  {formatCurrency(svc.costUsd)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                  {svc.costPer1kRequests !== null ? `$${svc.costPer1kRequests.toFixed(3)}` : '—'}
                </td>
                <td className="px-4 py-3">
                  <HealthScoreBar score={svc.healthScore} status={svc.status} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={svc.status} />
                </td>
                <td className="px-2 py-3 text-right text-[var(--text-muted)]">
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
