import { useState } from 'react';
import { ChevronDown, ChevronRight, Database, CheckCircle2 } from 'lucide-react';
import { DataQualityReport } from '@/types/analytics';
import { cn } from '@/lib/utils';

export function DataQualitySummary({
  report,
  expandedByDefault = false,
}: {
  report: DataQualityReport;
  expandedByDefault?: boolean;
}) {
  const [showAuditLog, setShowAuditLog] = useState(expandedByDefault);

  const stats = [
    { label: 'Source Records', value: report.totalSourceRecords, tone: 'text-[var(--text-primary)]' },
    { label: 'Valid Records', value: report.validRecords, tone: 'text-emerald-600 dark:text-emerald-400' },
    { label: 'Duplicates Rejected', value: report.duplicateRecordsCount, tone: 'text-amber-600 dark:text-amber-400' },
    { label: 'Invalid Costs', value: report.invalidCostRecordsCount, tone: 'text-rose-500 dark:text-rose-400' },
    { label: 'Missing Metrics', value: report.missingMetricValuesCount, tone: 'text-amber-600 dark:text-amber-400' },
    { label: 'Missing Service/Days', value: report.missingObservationsCount, tone: 'text-amber-600 dark:text-amber-400' },
  ];

  return (
    <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Database className="h-4 w-4 text-[var(--accent)]" />
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              Data Quality Center
            </h2>
            <p className="text-[11px] text-[var(--text-muted)]">
              {report.completenessPercent}% completeness ({report.validRecords} of{' '}
              {report.expectedObservations} expected service-days • {report.outOfOrderRecordsCount}{' '}
              out-of-order row re-sorted • {report.casingNormalizationsCount} casing normalized)
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowAuditLog((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          {showAuditLog ? (
            <ChevronDown className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )}
          {showAuditLog ? 'Hide Audit Log' : 'Inspect Audit Log'}
        </button>
      </div>

      {/* Summary Counters */}
      <div className="grid grid-cols-2 divide-x divide-y divide-[var(--border-subtle)] sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
        {stats.map((s) => (
          <div key={s.label} className="px-4 py-3">
            <div className="text-[11px] text-[var(--text-muted)]">{s.label}</div>
            <div className={cn('mt-1 font-mono text-lg font-semibold tabular-nums', s.tone)}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Expandable Audit Details & Cleaning Decisions */}
      {showAuditLog && (
        <div className="space-y-4 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 p-4">
          {/* Cleaning Decisions */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Deterministic Cleaning Rules Applied
            </h3>
            <ul className="mt-2 grid grid-cols-1 gap-1.5 md:grid-cols-2">
              {report.cleaningNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-secondary)]"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Audit Tables */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Duplicates */}
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                Rejected Duplicate Records ({report.duplicateRecords.length})
              </h4>
              <div className="mt-2 space-y-2">
                {report.duplicateRecords.map((d, idx) => (
                  <div
                    key={idx}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-[11px]"
                  >
                    <div className="flex items-center justify-between font-mono font-medium text-[var(--text-primary)]">
                      <span>
                        {d.originalService} → {d.service} ({d.date})
                      </span>
                      <span className="text-amber-500">
                        {d.isExactDuplicate ? 'exact' : 'conflicting'}
                      </span>
                    </div>
                    <p className="mt-1 text-[var(--text-muted)]">{d.reason}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                      Rejected row #{d.sourceIndex}: req={d.requests?.toLocaleString()}, err={d.errors}, p95={d.p95Ms}ms, cost=${d.costUsd}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Invalid Costs + Missing Metrics + Missing Observations */}
            <div className="space-y-3">
              <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                  Excluded Invalid Cost Records ({report.invalidCostRecords.length})
                </h4>
                <div className="mt-2 space-y-1.5">
                  {report.invalidCostRecords.map((c, idx) => (
                    <div
                      key={idx}
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 text-[11px]"
                    >
                      <div className="font-mono font-medium text-rose-500">
                        {c.service} • {c.date} • cost_usd: {c.rawCostUsd}
                      </div>
                      <p className="mt-0.5 text-[var(--text-muted)]">{c.reason}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                <h4 className="text-xs font-semibold text-[var(--text-primary)]">
                  Missing Metrics & Observations (
                  {report.missingMetricRecords.length + report.missingObservations.length})
                </h4>
                <div className="mt-2 space-y-1.5 text-[11px]">
                  {report.missingObservations.map((m, idx) => (
                    <div
                      key={`obs-${idx}`}
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 font-mono text-[var(--text-secondary)]"
                    >
                      Missing daily observation: {m.service} ({m.expectedRegion}) on {m.date}
                    </div>
                  ))}
                  {report.missingMetricRecords.map((m, idx) => (
                    <div
                      key={`met-${idx}`}
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2 font-mono text-[var(--text-secondary)]"
                    >
                      Missing {m.field}: {m.service} on {m.date} (preserved as null)
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
