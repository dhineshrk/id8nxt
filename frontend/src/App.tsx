import { useEffect, useMemo, useState } from 'react';
import { useQuery } from 'urql';
import { MotionConfig, motion } from 'motion/react';
import {
  DASHBOARD_OVERVIEW_QUERY,
  DATA_QUALITY_QUERY,
  FILTER_OPTIONS_QUERY,
  SERVICE_HEALTH_QUERY,
  SERVICE_INSIGHTS_QUERY,
} from '@/graphql/queries';
import {
  DashboardOverview,
  DataQualityReport,
  MetricsFilter,
  OperationalInsight,
  ServiceHealth,
} from '@/types/analytics';
import { AppSidebar, NavSection } from '@/components/AppSidebar';
import { DashboardHeader } from '@/components/DashboardHeader';
import { MetricCard } from '@/components/MetricCard';
import { TrendChart } from '@/components/TrendChart';
import { InsightPanel } from '@/components/InsightPanel';
import { ServiceHealthTable } from '@/components/ServiceHealthTable';
import { ServiceDetailsModal } from '@/components/ServiceDetailsModal';
import { DataQualitySummary } from '@/components/DataQualitySummary';
import { CommandPalette } from '@/components/CommandPalette';
import { LoadingState } from '@/components/LoadingState';
import { ErrorBanner } from '@/components/EmptyState';
import { StatusBadge } from '@/components/HealthIndicator';

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('pulseops-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('pulseops-theme', theme);
  }, [theme]);

  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [filter, setFilter] = useState<MetricsFilter>({
    startDate: '2026-10-01',
    endDate: '2026-10-30',
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const cleanFilter = useMemo<MetricsFilter>(() => {
    const next: MetricsFilter = {};
    if (filter.startDate) next.startDate = filter.startDate;
    if (filter.endDate) next.endDate = filter.endDate;
    if (filter.services && filter.services.length > 0) next.services = filter.services;
    if (filter.regions && filter.regions.length > 0) next.regions = filter.regions;
    if (filter.search?.trim()) next.search = filter.search.trim();
    return next;
  }, [filter]);

  const [{ data: filterOpts }] = useQuery<{
    availableServices: string[];
    availableRegions: string[];
  }>({
    query: FILTER_OPTIONS_QUERY,
  });

  const [{ data: overviewData, fetching: overviewFetching, error: overviewError }, reexecOverview] =
    useQuery<{ dashboardOverview: DashboardOverview }>({
      query: DASHBOARD_OVERVIEW_QUERY,
      variables: { filter: cleanFilter },
    });

  const [{ data: healthData, fetching: healthFetching, error: healthError }, reexecHealth] =
    useQuery<{ serviceHealth: ServiceHealth[] }>({
      query: SERVICE_HEALTH_QUERY,
      variables: { filter: cleanFilter },
    });

  const [{ data: insightsData, fetching: insightsFetching, error: insightsError }, reexecInsights] =
    useQuery<{ serviceInsights: OperationalInsight[] }>({
      query: SERVICE_INSIGHTS_QUERY,
      variables: { filter: cleanFilter },
    });

  const [{ data: dqData }] = useQuery<{ dataQuality: DataQualityReport }>({
    query: DATA_QUALITY_QUERY,
  });

  const overview = overviewData?.dashboardOverview;
  const servicesHealth = healthData?.serviceHealth ?? [];
  const insights = insightsData?.serviceInsights ?? [];
  const dataQuality = dqData?.dataQuality;

  const criticalInsightsCount = insights.filter(
    (i) => i.severity === 'CRITICAL' || i.severity === 'HIGH',
  ).length;

  const handleClearFilters = () => {
    setFilter({
      startDate: dataQuality?.dateRangeStart ?? '2026-10-01',
      endDate: dataQuality?.dateRangeEnd ?? '2026-10-30',
    });
  };

  const handleExportCsv = () => {
    if (servicesHealth.length === 0) return;
    const headers = [
      'service',
      'region',
      'requests',
      'errors',
      'error_rate_pct',
      'p95_ms',
      'cost_usd',
      'cost_per_1k_requests',
      'health_score',
      'status',
    ];
    const rows = servicesHealth.map((s) => [
      s.service,
      s.region,
      s.requests,
      s.errors,
      s.errorRatePercent,
      s.p95Ms ?? '',
      s.costUsd,
      s.costPer1kRequests ?? '',
      s.healthScore,
      s.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pulseops-service-health-${cleanFilter.startDate ?? 'all'}-to-${cleanFilter.endDate ?? 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const firstError = overviewError || healthError || insightsError;
  const isInitialLoading = (overviewFetching || healthFetching || insightsFetching) && !overview;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <AppSidebar
          activeSection={activeSection}
          onNavigate={setActiveSection}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          systemStatus={overview?.systemStatus}
          servicesHealth={servicesHealth}
          onSelectService={setSelectedService}
          criticalInsightsCount={criticalInsightsCount}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader
            filter={filter}
            onChangeFilter={setFilter}
            onClearFilters={handleClearFilters}
            availableServices={filterOpts?.availableServices ?? []}
            availableRegions={filterOpts?.availableRegions ?? []}
            theme={theme}
            onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            lastUpdated={overview?.lastUpdated}
            onExportCsv={handleExportCsv}
            onOpenCommandPalette={() => setCommandOpen(true)}
            minDate={dataQuality?.dateRangeStart ?? '2026-10-01'}
            maxDate={dataQuality?.dateRangeEnd ?? '2026-10-30'}
          />

          <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-6 px-6 py-6">
            {firstError && (
              <ErrorBanner
                message={`GraphQL API error: ${firstError.message}. Ensure the NestJS backend is running on port 4000.`}
                onRetry={() => {
                  reexecOverview({ requestPolicy: 'network-only' });
                  reexecHealth({ requestPolicy: 'network-only' });
                  reexecInsights({ requestPolicy: 'network-only' });
                }}
              />
            )}

            {isInitialLoading && <LoadingState />}

            {overview && (
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Page Title & Executive Summary Strip */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                        {activeSection === 'overview' && 'Operations Command Center'}
                        {activeSection === 'insights' && 'Operational Intelligence'}
                        {activeSection === 'services' && 'Service Health & Unit Economics'}
                        {activeSection === 'quality' && 'Data Quality Center'}
                      </h1>
                      <StatusBadge status={overview.systemStatus} />
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {overview.healthyServicesCount} healthy, {overview.warningServicesCount} warning,{' '}
                      {overview.criticalServicesCount} critical across {overview.dateRangeStart} →{' '}
                      {overview.dateRangeEnd}
                      {overview.previousPeriodStart &&
                        ` (compared vs ${overview.previousPeriodStart} → ${overview.previousPeriodEnd})`}
                    </p>
                  </div>
                </div>

                {/* OVERVIEW SECTION */}
                {activeSection === 'overview' && (
                  <>
                    {/* 4 Primary KPIs */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <MetricCard metric={overview.totalRequests} index={0} />
                      <MetricCard metric={overview.overallErrorRate} invertDeltaColor index={1} />
                      <MetricCard metric={overview.infrastructureCost} invertDeltaColor index={2} />
                      <MetricCard metric={overview.averageP95Latency} invertDeltaColor index={3} />
                    </div>

                    {/* Coordinated Aggregate Charts */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      <TrendChart
                        title="Aggregate P95 Latency"
                        subtitle="Request-weighted daily P95 across active services"
                        data={overview.dailyTrends}
                        dataKey="p95Ms"
                        color="#f59e0b"
                        format="ms"
                      />
                      <TrendChart
                        title="Overall Error Rate"
                        subtitle="Total daily errors / total daily requests"
                        data={overview.dailyTrends}
                        dataKey="errorRatePercent"
                        color="#f43f5e"
                        format="percent"
                      />
                    </div>

                    {/* Prioritized Operational Intelligence */}
                    <InsightPanel
                      insights={insights}
                      onSelectService={setSelectedService}
                      compact
                      onViewAll={() => setActiveSection('insights')}
                    />

                    {/* Service Health Table */}
                    <ServiceHealthTable
                      services={servicesHealth}
                      onSelectService={setSelectedService}
                    />

                    {/* Compact Data Quality Center */}
                    {dataQuality && <DataQualitySummary report={dataQuality} />}
                  </>
                )}

                {/* INSIGHTS SECTION */}
                {activeSection === 'insights' && (
                  <InsightPanel
                    insights={insights}
                    onSelectService={setSelectedService}
                  />
                )}

                {/* SERVICES SECTION */}
                {activeSection === 'services' && (
                  <>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      <TrendChart
                        title="Daily Request Volume"
                        subtitle="Total cleaned requests across filtered services"
                        data={overview.dailyTrends}
                        dataKey="requests"
                        color="#6366f1"
                        format="compact"
                      />
                      <TrendChart
                        title="Daily Infrastructure Spend"
                        subtitle="Valid daily USD spend (negative records excluded)"
                        data={overview.dailyTrends}
                        dataKey="costUsd"
                        color="#10b981"
                        format="currency"
                      />
                    </div>
                    <ServiceHealthTable
                      services={servicesHealth}
                      onSelectService={setSelectedService}
                    />
                  </>
                )}

                {/* DATA QUALITY SECTION */}
                {activeSection === 'quality' && dataQuality && (
                  <DataQualitySummary report={dataQuality} expandedByDefault />
                )}
              </motion.div>
            )}
          </main>
        </div>

        <ServiceDetailsModal
          service={selectedService}
          filter={cleanFilter}
          onClose={() => setSelectedService(null)}
        />

        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          servicesHealth={servicesHealth}
          onSelectService={setSelectedService}
          onNavigate={setActiveSection}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onExportCsv={handleExportCsv}
          onClearFilters={handleClearFilters}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
