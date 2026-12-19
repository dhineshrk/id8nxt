import dayjs from 'dayjs';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCompactNumber, formatCurrency } from '@/lib/utils';
import { EmptyState } from './EmptyState';

export type ChartValueFormat = 'compact' | 'percent' | 'ms' | 'currency';

interface TrendChartProps<T extends { date: string }> {
  title: string;
  subtitle?: string;
  data: T[];
  dataKey: keyof T & string;
  color: string;
  format: ChartValueFormat;
  height?: number;
}

function formatAxisTick(value: number, format: ChartValueFormat): string {
  if (format === 'compact') return formatCompactNumber(value);
  if (format === 'percent') return `${value.toFixed(1)}%`;
  if (format === 'ms') return `${Math.round(value)}ms`;
  if (format === 'currency') return `$${Math.round(value)}`;
  return String(value);
}

function formatTooltipValue(value: number | null | undefined, format: ChartValueFormat): string {
  if (value === null || value === undefined) return 'Missing';
  if (format === 'compact') return value.toLocaleString();
  if (format === 'percent') return `${value.toFixed(2)}%`;
  if (format === 'ms') return `${Math.round(value).toLocaleString()} ms`;
  if (format === 'currency') return formatCurrency(value);
  return String(value);
}

export function TrendChart<T extends { date: string }>({
  title,
  subtitle,
  data,
  dataKey,
  color,
  format,
  height = 220,
}: TrendChartProps<T>) {
  const gradientId = `grad-${dataKey}-${title.replace(/\s+/g, '-').toLowerCase()}`;

  if (!data || data.length === 0) {
    return (
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="mb-3">
          <h3 className="text-xs font-medium text-[var(--text-primary)]">{title}</h3>
          {subtitle && <p className="text-[11px] text-[var(--text-muted)]">{subtitle}</p>}
        </div>
        <EmptyState
          title="No telemetry points"
          description="Adjust your active date range or service filters to view this trend."
        />
      </div>
    );
  }

  return (
    <div
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
      role="region"
      aria-label={title}
    >
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <div>
          <h3 className="text-xs font-medium text-[var(--text-primary)]">{title}</h3>
          {subtitle && <p className="text-[11px] text-[var(--text-muted)]">{subtitle}</p>}
        </div>
      </div>

      <div style={{ width: '100%', height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 6, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.2} />
                <stop offset="95%" stopColor={color} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border-subtle)"
            />
            <XAxis
              dataKey="date"
              tickFormatter={(d: string) => dayjs(d).format('MMM D')}
              tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
              axisLine={false}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              tickFormatter={(v: number) => formatAxisTick(v, format)}
              tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || payload.length === 0) return null;
                const val = payload[0]?.value as number | null | undefined;
                return (
                  <div className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 shadow-sm">
                    <div className="font-mono text-[11px] text-[var(--text-muted)]">
                      {dayjs(label).format('ddd, MMM D, YYYY')}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-xs font-medium text-[var(--text-secondary)]">
                        {title}:
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                        {formatTooltipValue(val, format)}
                      </span>
                    </div>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey={dataKey}
              stroke={color}
              strokeWidth={1.75}
              fill={`url(#${gradientId})`}
              connectNulls={false}
              activeDot={{ r: 4, strokeWidth: 0, fill: color }}
              animationDuration={400}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
