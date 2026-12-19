import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Database,
  Download,
  ExternalLink,
  FilterX,
  LayoutDashboard,
  Moon,
  Search,
  Server,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { ServiceHealth } from '@/types/analytics';
import { cn } from '@/lib/utils';
import { NavSection } from './AppSidebar';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  servicesHealth: ServiceHealth[];
  onSelectService: (service: string) => void;
  onNavigate: (section: NavSection) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onExportCsv: () => void;
  onClearFilters: () => void;
}

interface CommandItem {
  id: string;
  group: 'Services' | 'Navigation' | 'Actions';
  label: string;
  hint?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

export function CommandPalette({
  open,
  onClose,
  servicesHealth,
  onSelectService,
  onNavigate,
  theme,
  onToggleTheme,
  onExportCsv,
  onClearFilters,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const svcItems: CommandItem[] = servicesHealth.map((s) => ({
      id: `svc-${s.service}`,
      group: 'Services',
      label: s.service,
      hint: `${s.region} • Score ${s.healthScore} • ${s.status.toLowerCase()}`,
      icon: (
        <span
          className={cn(
            'h-2 w-2 rounded-full',
            s.status === 'CRITICAL'
              ? 'bg-rose-500'
              : s.status === 'WARNING'
                ? 'bg-amber-500'
                : 'bg-emerald-500',
          )}
        />
      ),
      onSelect: () => {
        onSelectService(s.service);
        onClose();
      },
    }));

    const navItems: CommandItem[] = [
      {
        id: 'nav-overview',
        group: 'Navigation',
        label: 'Go to Command Center',
        hint: 'Overview KPIs & trends',
        icon: <LayoutDashboard className="h-3.5 w-3.5" />,
        onSelect: () => {
          onNavigate('overview');
          onClose();
        },
      },
      {
        id: 'nav-insights',
        group: 'Navigation',
        label: 'Go to Operational Intelligence',
        hint: 'Anomalies & investigations',
        icon: <ShieldAlert className="h-3.5 w-3.5" />,
        onSelect: () => {
          onNavigate('insights');
          onClose();
        },
      },
      {
        id: 'nav-services',
        group: 'Navigation',
        label: 'Go to Service Health',
        hint: 'All services & unit economics',
        icon: <Server className="h-3.5 w-3.5" />,
        onSelect: () => {
          onNavigate('services');
          onClose();
        },
      },
      {
        id: 'nav-quality',
        group: 'Navigation',
        label: 'Go to Data Quality Center',
        hint: 'Audit log & cleaning rules',
        icon: <Database className="h-3.5 w-3.5" />,
        onSelect: () => {
          onNavigate('quality');
          onClose();
        },
      },
    ];

    const actionItems: CommandItem[] = [
      {
        id: 'act-theme',
        group: 'Actions',
        label: theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme',
        icon: theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />,
        onSelect: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'act-export',
        group: 'Actions',
        label: 'Export Filtered Service Health CSV',
        icon: <Download className="h-3.5 w-3.5" />,
        onSelect: () => {
          onExportCsv();
          onClose();
        },
      },
      {
        id: 'act-clear',
        group: 'Actions',
        label: 'Reset All Active Filters',
        icon: <FilterX className="h-3.5 w-3.5" />,
        onSelect: () => {
          onClearFilters();
          onClose();
        },
      },
      {
        id: 'act-altair',
        group: 'Actions',
        label: 'Open Altair GraphQL Client',
        hint: '/altair',
        icon: <ExternalLink className="h-3.5 w-3.5" />,
        onSelect: () => {
          window.open('/altair', '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
    ];

    return [...svcItems, ...navItems, ...actionItems];
  }, [servicesHealth, theme, onSelectService, onNavigate, onToggleTheme, onExportCsv, onClearFilters, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        (i.hint && i.hint.toLowerCase().includes(q)) ||
        i.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((idx) => (filtered.length > 0 ? (idx + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((idx) =>
          filtered.length > 0 ? (idx - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].onSelect();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, activeIndex, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.15 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl"
            role="dialog"
            aria-label="Command palette"
          >
            <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-3.5 py-3">
              <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to service, view, or action..."
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-xs text-[var(--text-muted)]">
                  <Activity className="mb-2 h-4 w-4 opacity-50" />
                  No matching commands or services
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isSelected = idx === activeIndex;
                  const showGroup =
                    idx === 0 || filtered[idx - 1].group !== item.group;
                  return (
                    <div key={item.id}>
                      {showGroup && (
                        <div className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          {item.group}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={item.onSelect}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={cn(
                          'flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors',
                          isSelected
                            ? 'bg-[var(--accent-muted)] text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]',
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-5 w-5 items-center justify-center text-[var(--text-muted)]">
                            {item.icon}
                          </span>
                          <span className="font-medium text-[var(--text-primary)]">
                            {item.label}
                          </span>
                        </span>
                        {item.hint && (
                          <span className="font-mono text-[11px] text-[var(--text-muted)]">
                            {item.hint}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 px-3.5 py-2 text-[11px] text-[var(--text-muted)]">
              <span>Navigate with ↑ ↓ • Select with ↵</span>
              <span className="font-mono">⌘K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
