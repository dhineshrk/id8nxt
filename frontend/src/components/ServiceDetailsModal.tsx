import { useEffect, useMemo } from 'react';
import { useQuery } from 'urql';
import { AnimatePresence, motion } from 'motion/react';
import { Globe, X } from 'lucide-react';
import { SERVICE_DETAILS_QUERY } from '@/graphql/queries';
import { MetricsFilter, ServiceDetails } from '@/types/analytics';
import {
  formatCompactNumber,
  formatCurrency,
  formatLatency,
  formatPercent,
} from '@/lib/utils';
import { HealthScoreBar, SeverityBadge, StatusBadge } from './HealthIndicator';
import { TrendChart } from './TrendChart';
import { LoadingState } from './LoadingState';
import { ErrorBanner } from './EmptyState';

interface ServiceDetailsModalProps {
  service: string | null;
  filter: MetricsFilter;
  onClose: () => void;
}

export function ServiceDetailsModal({
  service,
  filter,
  onClose,
}: ServiceDetailsModalProps) {
  useEffect(() => {
    if (!service) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [service, onClose]);

  const [{ data, fetching, error }] = useQuery<{ serviceDetails: ServiceDetails }>({
    query: SERVICE_DETAILS_QUERY,
    variables: {
      service: service ?? '',
      filter: {
        startDate: filter.startDate,
        endDate: filter.endDate,
      },
    },
    pause: !service,
  });

  const details = data?.serviceDetails;

  const chartData = useMemo(() => {
    if (!details) return [];
    return details.dailyMetrics.map((m) => ({
      date: m.date,
      requests: m.requests ?? 0,
      errorRatePercent:
        m.requests && m.errors !== null && m.requests > 0
          ? Number(((m.errors / m.requests) * 100).toFixed(3))
          : 0,
      p95Ms: m.p95Ms,
      costUsd: m.hasValidCost ? m.costUsd : null,
    }));
  }, [details]);

  return (
    <AnimatePresence>
      {service && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="relative z-10 flex h-full w-full max-w-4xl flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-canvas)] shadow-2xl"
            aria-label={`Service details for ${service}`}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-4">
              <div className="flex items-center gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-mono text-base font-semibold text-[var(--text-primary)]">
                      {service}
                    </h2>
                    {details && <StatusBadge status={details.status} />}
                  </div>
                  {details && (
                    <div className="mt-1 flex items-center gap-3 text-xs text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Globe className="h-3 w-3" />
                        {details.region}
                      </span>
                      <span>•</span>
                      <span>
                        {details.observedDays}/{details.expectedDays} daily observations
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={onClose}
                aria-label="Close service details"
                className="rounded-md border border-[var(--border-subtle)] p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {fetching && <LoadingState cards={4} />}
              {error && <ErrorBanner message={error.message} />}

              {details && (
                <>
                  {/* Summary Strip */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <div className="text-[11px] text-[var(--text-muted)]">Health Score</div>
                      <div className="mt-2">
                        <HealthScoreBar score={details.healthScore} status={details.status} />
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <div className="text-[11px] text-[var(--text-muted)]">Requests</div>
                      <div className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                        {formatCompactNumber(details.requests)}
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <div className="text-[11px] text-[var(--text-muted)]">Error Rate</div>
                      <div className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                        {formatPercent(details.errorRatePercent, 2)}
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <div className="text-[11px] text-[var(--text-muted)]">Avg P95</div>
                      <div className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                        {formatLatency(details.p95Ms)}
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <div className="text-[11px] text-[var(--text-muted)]">Infra Cost</div>
                      <div className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                        {formatCurrency(details.costUsd)}
                      </div>
                    </div>
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <div className="text-[11px] text-[var(--text-muted)]">Cost / 1K Req</div>
                      <div className="mt-1.5 font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                        {details.costPer1kRequests !== null
                          ? `$${details.costPer1kRequests.toFixed(3)}`
                          : '—'}
                      </div>
                    </div>
                  </div>

                  {/* Observations */}
                  {details.observations.length > 0 && (
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Automated Observations
                      </h3>
                      <ul className="mt-2 space-y-1.5">
                        {details.observations.map((obs, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"
                          >
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                            <span>{obs}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* 4 Coordinated Charts */}
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <TrendChart
                      title="Request Volume"
                      subtitle="Daily total requests"
                      data={chartData}
                      dataKey="requests"
                      color="#6366f1"
                      format="compact"
                    />
                    <TrendChart
                      title="Error Rate"
                      subtitle="Daily errors / requests (%)"
                      data={chartData}
                      dataKey="errorRatePercent"
                      color="#f43f5e"
                      format="percent"
                    />
                    <TrendChart
                      title="P95 Latency"
                      subtitle="Null observations omitted (not zeroed)"
                      data={chartData}
                      dataKey="p95Ms"
                      color="#f59e0b"
                      format="ms"
                    />
                    <TrendChart
                      title="Infrastructure Cost"
                      subtitle="Invalid negative costs excluded"
                      data={chartData}
                      dataKey="costUsd"
                      color="#10b981"
                      format="currency"
                    />
                  </div>

                  {/* Detected Incidents */}
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                    <div className="border-b border-[var(--border-subtle)] px-4 py-3">
                      <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                        Detected Incidents & Anomalies ({details.insights.length})
                      </h3>
                    </div>
                    {details.insights.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                        No incidents detected for {details.service} in this period.
                      </div>
                    ) : (
                      <div className="divide-y divide-[var(--border-subtle)]">
                        {details.insights.map((ins) => (
                          <div key={ins.id} className="space-y-1.5 px-4 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <SeverityBadge severity={ins.severity} />
                              <span className="text-xs font-semibold text-[var(--text-primary)]">
                                {ins.title}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--text-secondary)]">
                              {ins.whatHappened}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)]">
                              <strong className="font-medium text-[var(--text-secondary)]">
                                Suggested next step:
                              </strong>{' '}
                              {ins.suggestedInvestigation}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
