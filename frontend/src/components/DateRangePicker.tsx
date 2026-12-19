import { useEffect, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  minDate: string;
  maxDate: string;
  onChange: (startDate: string, endDate: string) => void;
}

const PRESETS = [
  { label: 'Last 5 days', days: 5 },
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 14 days', days: 14 },
  { label: 'Full 30 days', days: 30 },
];

export function DateRangePicker({
  startDate,
  endDate,
  minDate,
  maxDate,
  onChange,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => dayjs(endDate || maxDate).startOf('month'));
  const [draftStart, setDraftStart] = useState<string | null>(null);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setDraftStart(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setDraftStart(null);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const calendarDays = useMemo(() => {
    const startOfMonth = viewMonth.startOf('month');
    const leadingBlanks = startOfMonth.day(); // 0=Sun..6=Sat
    const daysInMonth = viewMonth.daysInMonth();
    const cells: (string | null)[] = [];
    for (let i = 0; i < leadingBlanks; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(viewMonth.date(d).format('YYYY-MM-DD'));
    }
    return cells;
  }, [viewMonth]);

  const handleDayClick = (dateStr: string) => {
    if (!draftStart) {
      setDraftStart(dateStr);
      setHoverDate(dateStr);
      return;
    }
    const [s, e] = draftStart <= dateStr ? [draftStart, dateStr] : [dateStr, draftStart];
    onChange(s, e);
    setDraftStart(null);
    setHoverDate(null);
    setOpen(false);
  };

  const applyPreset = (days: number) => {
    const end = dayjs(maxDate);
    const start = days >= 30 ? dayjs(minDate) : end.subtract(days - 1, 'day');
    const clampedStart = start.isBefore(dayjs(minDate)) ? dayjs(minDate) : start;
    onChange(clampedStart.format('YYYY-MM-DD'), end.format('YYYY-MM-DD'));
    setDraftStart(null);
    setOpen(false);
  };

  const activeRangeStart = draftStart
    ? hoverDate && hoverDate < draftStart
      ? hoverDate
      : draftStart
    : startDate;
  const activeRangeEnd = draftStart
    ? hoverDate && hoverDate >= draftStart
      ? hoverDate
      : draftStart
    : endDate;

  const formattedLabel = `${dayjs(startDate).format('MMM D')} – ${dayjs(endDate).format('MMM D, YYYY')}`;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Select date range"
        className={cn(
          'inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-md border px-3 text-xs font-medium transition-colors',
          open
            ? 'border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)]',
        )}
      >
        <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
        <span className="font-mono text-[11px] tabular-nums">{formattedLabel}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 top-10 z-40 flex flex-col overflow-hidden rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-xl sm:flex-row"
          >
            {/* Presets */}
            <div className="flex flex-row gap-1 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 p-2 sm:w-36 sm:flex-col sm:border-b-0 sm:border-r">
              <div className="hidden px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] sm:block">
                Quick Ranges
              </div>
              {PRESETS.map((p) => {
                const targetEnd = maxDate;
                const targetStart =
                  p.days >= 30
                    ? minDate
                    : dayjs(maxDate).subtract(p.days - 1, 'day').format('YYYY-MM-DD');
                const isActive = startDate === targetStart && endDate === targetEnd;
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyPreset(p.days)}
                    className={cn(
                      'whitespace-nowrap rounded-md px-2.5 py-1.5 text-left text-xs font-medium transition-colors',
                      isActive
                        ? 'bg-[var(--accent-muted)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            {/* Calendar Grid */}
            <div className="w-[272px] p-3">
              <div className="mb-2.5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setViewMonth((m) => m.subtract(1, 'month'))}
                  aria-label="Previous month"
                  className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {viewMonth.format('MMMM YYYY')}
                </span>
                <button
                  type="button"
                  onClick={() => setViewMonth((m) => m.add(1, 'month'))}
                  aria-label="Next month"
                  className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-medium text-[var(--text-muted)]">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-y-0.5">
                {calendarDays.map((dateStr, idx) => {
                  if (!dateStr) return <div key={`blank-${idx}`} className="h-8" />;
                  const disabled = dateStr < minDate || dateStr > maxDate;
                  const isStart = dateStr === activeRangeStart;
                  const isEnd = dateStr === activeRangeEnd;
                  const inRange =
                    dateStr >= activeRangeStart && dateStr <= activeRangeEnd;

                  return (
                    <button
                      key={dateStr}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleDayClick(dateStr)}
                      onMouseEnter={() => draftStart && setHoverDate(dateStr)}
                      className={cn(
                        'relative flex h-8 items-center justify-center font-mono text-[11px] tabular-nums transition-colors',
                        disabled && 'opacity-25',
                        !disabled && !inRange && 'rounded-md text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]',
                        inRange && !isStart && !isEnd && 'bg-[var(--accent-muted)] text-[var(--text-primary)]',
                        (isStart || isEnd) && 'rounded-md bg-[var(--accent)] font-semibold text-white',
                      )}
                    >
                      {dayjs(dateStr).date()}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-muted)]">
                <span>
                  {draftStart
                    ? `Select end date (${dayjs(draftStart).format('MMM D')} → ?)`
                    : 'Click start & end dates'}
                </span>
                {draftStart && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftStart(null);
                      setHoverDate(null);
                    }}
                    className="font-medium text-[var(--accent)] hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
