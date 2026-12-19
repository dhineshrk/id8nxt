import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronRight, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { InsightSeverity, OperationalInsight } from '@/types/analytics';
import { cn } from '@/lib/utils';
import { SeverityBadge } from './HealthIndicator';
import { EmptyState } from './EmptyState';

interface InsightPanelProps {
  insights: OperationalInsight[];
  onSelectService: (service: string) => void;
  compact?: boolean;
  onViewAll?: () => void;
}

export function InsightPanel({
  insights,
  onSelectService,
  compact = false,
  onViewAll,
}: InsightPanelProps) {
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'HIGH_PLUS' | 'OTHER'>('ALL');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    // Auto-expand the top critical insight so the user immediately sees why it matters
    const firstCritical = insights.find((i) => i.severity === 'CRITICAL');
    return firstCritical ? new Set([firstCritical.id]) : new Set();
  });

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filtered = insights.filter((i) => {
    if (severityFilter === 'HIGH_PLUS') {
      return i.severity === 'CRITICAL' || i.severity === 'HIGH';
    }
    if (severityFilter === 'OTHER') {
      return i.severity === 'MEDIUM' || i.severity === 'LOW';
    }
    return true;
  });

  const displayed = compact ? filtered.slice(0, 5) : filtered;

  const countBySeverity = (sev: InsightSeverity) =>
    insights.filter((i) => i.severity === sev).length;

  return (
    <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-4 w-4 text-[var(--accent)]" />
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Operational Intelligence
            </h2>
            <p className="text-[11px] text-[var(--text-muted)]">
              Deterministic anomaly, trend, and data-integrity detection
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5 text-[11px]">
            <button
              onClick={() => setSeverityFilter('ALL')}
              className={cn(
                'rounded px-2 py-1 font-medium transition-colors',
                severityFilter === 'ALL'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
              )}
            >
              All ({insights.length})
            </button>
            <button
              onClick={() => setSeverityFilter('HIGH_PLUS')}
              className={cn(
                'rounded px-2 py-1 font-medium transition-colors',
                severityFilter === 'HIGH_PLUS'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
              )}
            >
              Critical/High ({countBySeverity('CRITICAL') + countBySeverity('HIGH')})
            </button>
            <button
              onClick={() => setSeverityFilter('OTHER')}
              className={cn(
                'rounded px-2 py-1 font-medium transition-colors',
                severityFilter === 'OTHER'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
              )}
            >
              Medium/Low ({countBySeverity('MEDIUM') + countBySeverity('LOW')})
            </button>
          </div>

          {compact && onViewAll && insights.length > 5 && (
            <button
              type="button"
              onClick={onViewAll}
              className="inline-flex h-7 items-center whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-medium text-[var(--accent)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent-muted)]"
            >
              View all ({insights.length})
            </button>
          )}
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="p-4">
          <EmptyState
            title="No insights match this filter"
            description="No operational anomalies or data quality issues were detected for the selected criteria."
          />
        </div>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)]">
          {displayed.map((insight) => {
            const isExpanded = expandedIds.has(insight.id);
            return (
              <div
                key={insight.id}
                className="transition-colors hover:bg-[var(--bg-subtle)]/40"
              >
                <div
                  onClick={() => toggleExpand(insight.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleExpand(insight.id);
                    }
                  }}
                  className="flex cursor-pointer items-start justify-between gap-4 px-4 py-3"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 text-[var(--text-muted)]">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </span>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <SeverityBadge severity={insight.severity} />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectService(insight.service);
                          }}
                          className="inline-flex items-center gap-1 rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[var(--text-primary)] hover:text-[var(--accent)]"
                        >
                          {insight.service}
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                        <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                          {insight.title}
                        </h3>
                      </div>

                      <p className="text-xs text-[var(--text-secondary)]">
                        {insight.whatHappened}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                        <span>{insight.supportingMetric}</span>
                        <span>•</span>
                        <span>Window: {insight.comparisonPeriod}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden"
                    >
                      <div className="mx-4 mb-3 ml-11 grid grid-cols-1 gap-3 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 md:grid-cols-2">
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            Why It Matters
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {insight.whyItMatters}
                          </p>
                        </div>
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            Suggested Investigation
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {insight.suggestedInvestigation}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
