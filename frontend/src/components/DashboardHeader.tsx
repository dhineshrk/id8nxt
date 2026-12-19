import dayjs from 'dayjs';
import {
  Command,
  Download,
  FilterX,
  Moon,
  RefreshCw,
  Search,
  Sun,
} from 'lucide-react';
import { MetricsFilter } from '@/types/analytics';
import { DateRangePicker } from './DateRangePicker';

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
  onOpenCommandPalette: () => void;
  minDate?: string;
  maxDate?: string;
}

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
  onOpenCommandPalette,
  minDate = '2026-10-01',
  maxDate = '2026-10-30',
}: DashboardHeaderProps) {
  const hasActiveFilters =
    Boolean(filter.search) ||
    Boolean(filter.services && filter.services.length > 0) ||
    Boolean(filter.regions && filter.regions.length > 0) ||
    (Boolean(filter.startDate) && filter.startDate !== minDate) ||
    (Boolean(filter.endDate) && filter.endDate !== maxDate);

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-2.5">
        {/* Left: Command Search + Inline Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Command Palette Trigger */}
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            title="Open Command Palette (⌘K)"
          >
            <Command className="h-3.5 w-3.5 shrink-0" />
            <span>Quick jump</span>
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
              ⌘K
            </kbd>
          </button>

          {/* Table / Metric Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={filter.search ?? ''}
              onChange={(e) =>
                onChangeFilter({ ...filter, search: e.target.value || undefined })
              }
              placeholder="Filter services..."
              aria-label="Filter services"
              className="h-8 w-40 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-8 pr-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none sm:w-48"
            />
          </div>

          {/* Service Select */}
          <select
            aria-label="Filter by service"
            value={filter.services?.[0] ?? ''}
            onChange={(e) =>
              onChangeFilter({
                ...filter,
                services: e.target.value ? [e.target.value] : undefined,
              })
            }
            className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="">All services</option>
            {availableServices.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Region Select */}
          <select
            aria-label="Filter by region"
            value={filter.regions?.[0] ?? ''}
            onChange={(e) =>
              onChangeFilter({
                ...filter,
                regions: e.target.value ? [e.target.value] : undefined,
              })
            }
            className="h-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--accent)] focus:outline-none"
          >
            <option value="">All regions</option>
            {availableRegions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <FilterX className="h-3.5 w-3.5 shrink-0" />
              <span>Clear</span>
            </button>
          )}
        </div>

        {/* Right: Calendar Date Picker, Sync Indicator, Export, Theme */}
        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker
            startDate={filter.startDate ?? minDate}
            endDate={filter.endDate ?? maxDate}
            minDate={minDate}
            maxDate={maxDate}
            onChange={(startDate, endDate) =>
              onChangeFilter({ ...filter, startDate, endDate })
            }
          />

          {lastUpdated && (
            <span
              className="hidden items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-muted)] xl:inline-flex"
              title={`Last synced at ${lastUpdated}`}
            >
              <RefreshCw className="h-3 w-3 shrink-0 text-emerald-500" />
              <span>{dayjs(lastUpdated).format('HH:mm:ss')}</span>
            </span>
          )}

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]"
            title="Export filtered service health metrics as CSV"
          >
            <Download className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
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
