export const FILTER_OPTIONS_QUERY = `
  query FilterOptions {
    availableServices
    availableRegions
  }
`;

export const DASHBOARD_OVERVIEW_QUERY = `
  query DashboardOverview($filter: MetricsFilterInput) {
    dashboardOverview(filter: $filter) {
      totalRequests {
        label
        value
        previousValue
        percentageChange
        status
        unit
        contextNote
      }
      overallErrorRate {
        label
        value
        previousValue
        percentageChange
        status
        unit
        contextNote
      }
      infrastructureCost {
        label
        value
        previousValue
        percentageChange
        status
        unit
        contextNote
      }
      averageP95Latency {
        label
        value
        previousValue
        percentageChange
        status
        unit
        contextNote
      }
      systemStatus
      activeServicesCount
      healthyServicesCount
      warningServicesCount
      criticalServicesCount
      dateRangeStart
      dateRangeEnd
      previousPeriodStart
      previousPeriodEnd
      lastUpdated
      dailyTrends {
        date
        requests
        errors
        errorRatePercent
        p95Ms
        costUsd
        observationCount
      }
    }
  }
`;

export const SERVICE_HEALTH_QUERY = `
  query ServiceHealth($filter: MetricsFilterInput) {
    serviceHealth(filter: $filter) {
      service
      region
      requests
      errors
      errorRatePercent
      p95Ms
      costUsd
      costPer1kRequests
      healthScore
      status
      observedDays
      expectedDays
      missingP95Count
      invalidCostCount
      reasons
    }
  }
`;

export const SERVICE_INSIGHTS_QUERY = `
  query ServiceInsights($filter: MetricsFilterInput) {
    serviceInsights(filter: $filter) {
      id
      severity
      category
      service
      title
      whatHappened
      supportingMetric
      comparisonPeriod
      whyItMatters
      suggestedInvestigation
      detectedAt
      priorityScore
    }
  }
`;

export const SERVICE_DETAILS_QUERY = `
  query ServiceDetails($service: String!, $filter: MetricsFilterInput) {
    serviceDetails(service: $service, filter: $filter) {
      service
      region
      status
      healthScore
      requests
      errors
      errorRatePercent
      p95Ms
      costUsd
      costPer1kRequests
      observedDays
      expectedDays
      missingP95Count
      invalidCostCount
      reasons
      observations
      dailyMetrics {
        date
        service
        region
        requests
        errors
        p95Ms
        costUsd
        hasValidCost
        hasValidP95
        hasMissingMetric
      }
      insights {
        id
        severity
        category
        service
        title
        whatHappened
        supportingMetric
        comparisonPeriod
        whyItMatters
        suggestedInvestigation
        detectedAt
        priorityScore
      }
    }
  }
`;

export const DATA_QUALITY_QUERY = `
  query DataQuality {
    dataQuality {
      totalSourceRecords
      validRecords
      duplicateRecordsCount
      invalidCostRecordsCount
      missingMetricValuesCount
      missingObservationsCount
      outOfOrderRecordsCount
      casingNormalizationsCount
      completenessPercent
      dateRangeStart
      dateRangeEnd
      expectedObservations
      cleaningNotes
      duplicateRecords {
        service
        date
        originalService
        sourceIndex
        reason
        isExactDuplicate
        keptSourceIndex
        requests
        errors
        p95Ms
        costUsd
      }
      invalidCostRecords {
        service
        date
        sourceIndex
        rawCostUsd
        reason
      }
      missingMetricRecords {
        service
        date
        sourceIndex
        field
        reason
      }
      missingObservations {
        service
        date
        expectedRegion
      }
      casingNormalizations {
        originalService
        normalizedService
        date
        sourceIndex
      }
    }
  }
`;
