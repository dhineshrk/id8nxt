import dayjs from 'dayjs';
import {
  Calendar,
  Download,
  FilterX,
  Moon,
  RefreshCw,
  Search,
  Sun,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { MetricsFilter } from '@/types/analytics';

interface DashboardHeaderProps {
  filter: MetricsFilter;
  onChangeFilter: (next: MetricsFilter) => void;
  onClearFilters: () => void;
  availableServices: string[];
  availableRegions: string[];
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  lastUpdated?: string;
  onExportCsv: () => void;
  minDate?: string;
  maxDate?: string;
}

const DATE_PRESETS = [
  { label: '7D', days: 7 },
  { label: '14D', days: 14 },
  { label: '30D', days: 30 },
];

export function DashboardHeader({
  filter,
  onChangeFilter,
  onClearFilters,
  availableServices,
  availableRegions,
  theme,
  onToggleTheme,
  lastUpdated,
  onExportCsv,
  minDate = '2026-10-01',
  maxDate = '2026-10-30',
}: DashboardHeaderProps) {
  const hasActiveFilters =
    Boolean(filter.search) ||
    Boolean(filter.services && filter.services.length > 0) ||
    Boolean(filter.regions && filter.regions.length > 0) ||
    (Boolean(filter.startDate) && filter.startDate !== minDate) ||
    (Boolean(filter.endDate) && filter.endDate !== maxDate);

  const activePresetDays = (() => {
    if (!filter.startDate || !filter.endDate) return 30;
    if (filter.endDate !== maxDate) return null;
    const diff = dayjs(filter.endDate).diff(dayjs(filter.startDate), 'day') + 1;
    return [7, 14, 30].includes(diff) ? diff : null;
  })();

  const applyPreset = (days: number) => {
    const end = dayjs(maxDate);
    const start =
      days >= 30 ? dayjs(minDate) : end.subtract(days - 1, 'day');
    onChangeFilter({
      ...filter,
      startDate: start.format('YYYY-MM-DD'),
      endDate: end.format('YYYY-MM-DD'),
    });
  };

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3">
        {/* Left: Search & Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={filter.search ?? ''}
              onChange={(e) =>
                onChangeFilter({ ...filter, search: e.target.value || undefined })
              }
              placeholder="Search service or region..."
              aria-label="Search services"
              className="h-8 w-48 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-8 pr-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none sm:w-56"
            />
          </div>

          {/* Service Filter */}
          <select
            aria-label="Filter by service"
            value={filter.services?.[0] ?? ''}
            onChange={(e) =>
              onChangeFilter({
                ...filter,
                services: e.target.value ? [e.target.value] : undefined,
              })
            }
            className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="">All services</option>
            {availableServices.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Region Filter */}
          <select
            aria-label="Filter by region"
            value={filter.regions?.[0] ?? ''}
            onChange={(e) =>
              onChangeFilter({
                ...filter,
                regions: e.target.value ? [e.target.value] : undefined,
              })
            }
            className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="">All regions</option>
            {availableRegions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          {/* Date Presets */}
          <div className="flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
            {DATE_PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => applyPreset(p.days)}
                className={cn(
                  'rounded px-2 py-1 font-mono text-[11px] font-medium transition-colors',
                  activePresetDays === p.days
                    ? 'bg-[var(--accent-muted)] text-[var(--accent)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Custom Date Range */}
          <div className="hidden items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 lg:flex">
            <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              type="date"
              aria-label="Start date"
              min={minDate}
              max={filter.endDate ?? maxDate}
              value={filter.startDate ?? minDate}
              onChange={(e) =>
                onChangeFilter({ ...filter, startDate: e.target.value || minDate })
              }
              className="bg-transparent font-mono text-[11px] text-[var(--text-primary)] focus:outline-none"
            />
            <span className="text-[11px] text-[var(--text-muted)]">→</span>
            <input
              type="date"
              aria-label="End date"
              min={filter.startDate ?? minDate}
              max={maxDate}
              value={filter.endDate ?? maxDate}
              onChange={(e) =>
                onChangeFilter({ ...filter, endDate: e.target.value || maxDate })
              }
              className="bg-transparent font-mono text-[11px] text-[var(--text-primary)] focus:outline-none"
            />
          </div>

          {hasActiveFilters && (
            <button
              onClick={onClearFilters}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              <FilterX className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>

        {/* Right: Last Updated, CSV Export, Theme Toggle */}
        <div className="flex items-center gap-2.5">
          {lastUpdated && (
            <span
              className="hidden items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)] xl:inline-flex"
              title={`Last synced at ${lastUpdated}`}
            >
              <RefreshCw className="h-3 w-3" />
              Synced {dayjs(lastUpdated).format('HH:mm:ss')}
            </span>
          )}

          <button
            onClick={onExportCsv}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            title="Export filtered service health metrics as CSV"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          <button
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
