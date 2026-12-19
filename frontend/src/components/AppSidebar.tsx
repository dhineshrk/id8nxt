import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Database,
  ExternalLink,
  LayoutDashboard,
  Server,
  ShieldAlert,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { HealthStatus, ServiceHealth } from '@/types/analytics';

export type NavSection = 'overview' | 'services' | 'insights' | 'quality';

interface AppSidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  systemStatus?: HealthStatus;
  servicesHealth: ServiceHealth[];
  onSelectService: (service: string) => void;
  criticalInsightsCount: number;
}

export function AppSidebar({
  activeSection,
  onNavigate,
  collapsed,
  onToggleCollapse,
  systemStatus,
  servicesHealth,
  onSelectService,
  criticalInsightsCount,
}: AppSidebarProps) {
  const navItems: {
    id: NavSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Command Center', icon: LayoutDashboard },
    { id: 'insights', label: 'Intelligence', icon: ShieldAlert, badge: criticalInsightsCount },
    { id: 'services', label: 'Service Health', icon: Server },
    { id: 'quality', label: 'Data Quality', icon: Database },
  ];

  const statusDot =
    systemStatus === 'CRITICAL'
      ? 'bg-rose-500'
      : systemStatus === 'WARNING'
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  return (
    <aside
      className={cn(
        'sticky top-0 relative flex h-screen shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-[width] duration-200',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      {/* Floating Edge Collapse/Expand Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="absolute -right-3 top-4 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] shadow-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
      >
        {collapsed ? (
          <ChevronRight className="h-3.5 w-3.5" />
        ) : (
          <ChevronLeft className="h-3.5 w-3.5" />
        )}
      </button>

      {/* Brand Header */}
      <div
        className={cn(
          'flex h-14 items-center border-b border-[var(--border-subtle)]',
          collapsed ? 'justify-center px-2' : 'gap-2.5 px-4',
        )}
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
          <Activity className="h-4 w-4" />
        </div>
        {!collapsed && (
          <div className="min-w-0 flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
              PulseOps
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)]">
              <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', statusDot)} />
              <span className="truncate">
                {systemStatus ? `System ${systemStatus.toLowerCase()}` : 'Ops Intelligence'}
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Primary Nav */}
      <nav className="space-y-1 p-2.5" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : undefined}
              className={cn(
                'relative flex w-full items-center rounded-md text-xs font-medium transition-colors',
                collapsed ? 'justify-center px-0 py-2.5' : 'justify-between px-2.5 py-2',
                active
                  ? 'bg-[var(--accent-muted)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
              )}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="whitespace-nowrap">{item.label}</span>}
              </span>
              {!collapsed && item.badge !== undefined && item.badge > 0 && (
                <span className="rounded-full bg-rose-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-500 dark:text-rose-400">
                  {item.badge}
                </span>
              )}
              {collapsed && item.badge !== undefined && item.badge > 0 && (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Service Quick Jump */}
      {!collapsed && servicesHealth.length > 0 && (
        <div className="mt-1 flex-1 overflow-y-auto border-t border-[var(--border-subtle)] px-2.5 py-3">
          <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Monitored Services
          </div>
          <div className="space-y-0.5">
            {servicesHealth.map((svc) => {
              const dot =
                svc.status === 'CRITICAL'
                  ? 'bg-rose-500'
                  : svc.status === 'WARNING'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500';
              return (
                <button
                  key={svc.service}
                  type="button"
                  onClick={() => onSelectService(svc.service)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dot)} />
                    <span className="truncate font-mono text-[11px]">{svc.service}</span>
                  </span>
                  <span className="ml-2 shrink-0 font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                    {svc.healthScore}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer / Altair link */}
      <div className="mt-auto border-t border-[var(--border-subtle)] p-2.5">
        <a
          href="/altair"
          target="_blank"
          rel="noreferrer"
          title="Open Altair GraphQL Client"
          className={cn(
            'flex items-center rounded-md text-xs font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
            collapsed ? 'justify-center px-0 py-2' : 'justify-between px-2.5 py-2',
          )}
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span className="whitespace-nowrap">Altair GraphQL</span>}
          </span>
        </a>
      </div>
    </aside>
  );
}
