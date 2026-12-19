"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectOperationalInsights = detectOperationalInsights;
const health_score_1 = require("./health-score");
const SEVERITY_WEIGHT = {
    CRITICAL: 400,
    HIGH: 300,
    MEDIUM: 200,
    LOW: 100,
};
function calcErrorRate(records) {
    const req = records.reduce((s, r) => s + (r.requests ?? 0), 0);
    const err = records.reduce((s, r) => s + (r.errors ?? 0), 0);
    return req > 0 ? (err / req) * 100 : 0;
}
function median(nums) {
    if (nums.length === 0)
        return 0;
    const sorted = [...nums].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}
function detectOperationalInsights(filteredRecords, expectedDates, dataQuality, activeServicesFilter) {
    const insights = [];
    const byService = new Map();
    for (const r of filteredRecords) {
        if (!byService.has(r.service))
            byService.set(r.service, []);
        byService.get(r.service).push(r);
    }
    for (const [service, rawList] of byService.entries()) {
        const records = [...rawList].sort((a, b) => a.date.localeCompare(b.date));
        if (records.length < 4)
            continue;
        const splitIdx = Math.max(2, records.length - Math.min(5, Math.floor(records.length / 2)));
        const baseline = records.slice(0, splitIdx);
        const recent = records.slice(splitIdx);
        const baselinePeriod = `${baseline[0].date} to ${baseline[baseline.length - 1].date}`;
        const recentPeriod = `${recent[0].date} to ${recent[recent.length - 1].date}`;
        const baseP95 = (0, health_score_1.computeWeightedP95)(baseline);
        const recentP95 = (0, health_score_1.computeWeightedP95)(recent);
        const latestRecord = records[records.length - 1];
        if (baseP95 !== null && recentP95 !== null && baseP95 > 0) {
            const pctChange = ((recentP95 - baseP95) / baseP95) * 100;
            const absDelta = recentP95 - baseP95;
            if (pctChange >= 30 && absDelta >= 30) {
                const severity = pctChange >= 150 || recentP95 >= 1000
                    ? 'CRITICAL'
                    : pctChange >= 60
                        ? 'HIGH'
                        : 'MEDIUM';
                insights.push({
                    id: `latency-${service}`,
                    severity,
                    category: 'LATENCY_INCREASE',
                    service,
                    title: `Severe P95 latency escalation on ${service}`,
                    whatHappened: `P95 latency rose ${Math.round(pctChange)}% from ${Math.round(baseP95)}ms to ${Math.round(recentP95)}ms (peaking at ${latestRecord.p95Ms ?? Math.round(recentP95)}ms on ${latestRecord.date}).`,
                    supportingMetric: `Recent avg P95: ${Math.round(recentP95)}ms (+${Math.round(absDelta)}ms)`,
                    comparisonPeriod: `${recentPeriod} vs ${baselinePeriod}`,
                    whyItMatters: 'Tail latency spikes degrade user-facing responsiveness, exhaust upstream connection pools, and often precede cascading timeouts.',
                    suggestedInvestigation: 'Inspect slow query logs, index saturation, downstream dependency timeouts, and recent deployments or cache hit-rate drops around the inflection date.',
                    detectedAt: recent[0].date,
                    priorityScore: SEVERITY_WEIGHT[severity] + Math.min(95, Math.round(pctChange / 4)),
                });
            }
        }
        const baseErrRate = calcErrorRate(baseline);
        const recentErrRate = calcErrorRate(recent);
        const errAbsDelta = recentErrRate - baseErrRate;
        const errRelChange = baseErrRate > 0 ? ((recentErrRate - baseErrRate) / baseErrRate) * 100 : 0;
        if (errAbsDelta >= 0.3 && (errRelChange >= 50 || recentErrRate >= 2.0)) {
            const severity = recentErrRate >= 2.5 || errRelChange >= 200
                ? 'CRITICAL'
                : recentErrRate >= 1.2
                    ? 'HIGH'
                    : 'MEDIUM';
            insights.push({
                id: `error-rate-${service}`,
                severity,
                category: 'ERROR_RATE_INCREASE',
                service,
                title: `Elevated error rate on ${service}`,
                whatHappened: `Error rate climbed from ${baseErrRate.toFixed(2)}% to ${recentErrRate.toFixed(2)}% (+${Math.round(errRelChange)}% relative increase), reaching ${((latestRecord.errors ?? 0) / Math.max(1, latestRecord.requests ?? 1) * 100).toFixed(2)}% on ${latestRecord.date}.`,
                supportingMetric: `Recent error rate: ${recentErrRate.toFixed(2)}% (was ${baseErrRate.toFixed(2)}%)`,
                comparisonPeriod: `${recentPeriod} vs ${baselinePeriod}`,
                whyItMatters: 'Sustained error-rate growth directly impacts request success SLOs and customer trust.',
                suggestedInvestigation: 'Group HTTP 5xx/4xx responses by endpoint and error code, correlate with latency spikes, and check resource saturation or failing downstream calls.',
                detectedAt: recent[0].date,
                priorityScore: SEVERITY_WEIGHT[severity] + Math.min(90, Math.round(recentErrRate * 25)),
            });
        }
        if (baseP95 !== null && baseP95 > 0) {
            let streak = 0;
            let streakStart = '';
            for (let i = records.length - 1; i >= 0; i--) {
                const r = records[i];
                const rErr = r.requests && r.errors !== null ? (r.errors / r.requests) * 100 : 0;
                const latencyBreach = r.p95Ms !== null && r.p95Ms > baseP95 * 1.4;
                const errorBreach = rErr > Math.max(baseErrRate * 1.6, 1.0);
                if (latencyBreach || errorBreach) {
                    streak += 1;
                    streakStart = r.date;
                }
                else {
                    break;
                }
            }
            if (streak >= 3) {
                const severity = streak >= 7 ? 'CRITICAL' : 'HIGH';
                insights.push({
                    id: `persistent-${service}`,
                    severity,
                    category: 'PERSISTENT_DEGRADATION',
                    service,
                    title: `Persistent ${streak}-day degradation streak on ${service}`,
                    whatHappened: `${service} has remained continuously above baseline latency/error thresholds for ${streak} consecutive days starting ${streakStart}.`,
                    supportingMetric: `${streak} consecutive degraded days (through ${latestRecord.date})`,
                    comparisonPeriod: `${streakStart} to ${latestRecord.date} vs baseline (${baselinePeriod})`,
                    whyItMatters: 'Multi-day monotonic degradation indicates a structural bottleneck or unmitigated regression rather than a transient traffic burst.',
                    suggestedInvestigation: 'Review changes shipped immediately prior to ' +
                        streakStart +
                        ', inspect memory/CPU/disk growth, and evaluate horizontal scaling or rollback.',
                    detectedAt: streakStart,
                    priorityScore: SEVERITY_WEIGHT[severity] + streak * 5,
                });
            }
        }
        const validReqs = records.map((r) => r.requests).filter((v) => v !== null);
        const medReq = median(validReqs);
        if (medReq > 0) {
            let maxSpikeRatio = 0;
            let spikeRecord = null;
            for (const r of records) {
                if (r.requests !== null) {
                    const ratio = r.requests / medReq;
                    if (ratio > 1.65 && ratio > maxSpikeRatio) {
                        maxSpikeRatio = ratio;
                        spikeRecord = r;
                    }
                }
            }
            if (spikeRecord && spikeRecord.requests !== null) {
                insights.push({
                    id: `traffic-${service}-${spikeRecord.date}`,
                    severity: 'MEDIUM',
                    category: 'TRAFFIC_SHIFT',
                    service,
                    title: `Unusual request volume surge on ${service}`,
                    whatHappened: `Requests reached ${spikeRecord.requests.toLocaleString()} on ${spikeRecord.date}, which is ${Math.round((maxSpikeRatio - 1) * 100)}% above the period median (${Math.round(medReq).toLocaleString()}).`,
                    supportingMetric: `${spikeRecord.requests.toLocaleString()} reqs (+${Math.round((maxSpikeRatio - 1) * 100)}% vs median)`,
                    comparisonPeriod: `${spikeRecord.date} vs ${records[0].date}–${latestRecord.date} median`,
                    whyItMatters: 'Unexpected volume spikes can trigger autoscaling lag, rate limiting, and cost overruns.',
                    suggestedInvestigation: 'Check caller distribution, retry storms, batch jobs, or bot traffic on ' + spikeRecord.date + '.',
                    detectedAt: spikeRecord.date,
                    priorityScore: SEVERITY_WEIGHT.MEDIUM + 20,
                });
            }
        }
    }
    const filteredServiceSet = new Set(activeServicesFilter && activeServicesFilter.length > 0
        ? activeServicesFilter
        : Array.from(byService.keys()));
    const dateSet = new Set(expectedDates);
    for (const inv of dataQuality.invalidCostRecords) {
        if ((filteredServiceSet.size === 0 || filteredServiceSet.has(inv.service)) &&
            (dateSet.size === 0 || dateSet.has(inv.date))) {
            insights.push({
                id: `invalid-cost-${inv.service}-${inv.date}`,
                severity: 'HIGH',
                category: 'COST_ANOMALY',
                service: inv.service,
                title: `Invalid negative cost record on ${inv.service}`,
                whatHappened: `Reported cost_usd of ${inv.rawCostUsd} on ${inv.date} was excluded from financial totals.`,
                supportingMetric: `cost_usd: ${inv.rawCostUsd} (excluded)`,
                comparisonPeriod: inv.date,
                whyItMatters: 'Negative billing entries distort unit-economics calculations and mask true infrastructure spend.',
                suggestedInvestigation: 'Audit cloud billing export / credit memo pipeline for ' + inv.service + ' on ' + inv.date + '.',
                detectedAt: inv.date,
                priorityScore: SEVERITY_WEIGHT.HIGH + 10,
            });
        }
    }
    for (const miss of dataQuality.missingObservations) {
        if ((filteredServiceSet.size === 0 || filteredServiceSet.has(miss.service)) &&
            (dateSet.size === 0 || dateSet.has(miss.date))) {
            insights.push({
                id: `missing-obs-${miss.service}-${miss.date}`,
                severity: 'MEDIUM',
                category: 'MISSING_DATA',
                service: miss.service,
                title: `Missing daily telemetry for ${miss.service}`,
                whatHappened: `No telemetry record was ingested for ${miss.service} (${miss.expectedRegion}) on ${miss.date}.`,
                supportingMetric: `0 of 1 expected daily records`,
                comparisonPeriod: miss.date,
                whyItMatters: 'Telemetry gaps create blind spots in availability monitoring and undercount aggregate request volume.',
                suggestedInvestigation: 'Verify metric collector / ingestion job health for ' + miss.service + ' on ' + miss.date + '.',
                detectedAt: miss.date,
                priorityScore: SEVERITY_WEIGHT.MEDIUM + 35,
            });
        }
    }
    for (const missMetric of dataQuality.missingMetricRecords) {
        if ((filteredServiceSet.size === 0 || filteredServiceSet.has(missMetric.service)) &&
            (dateSet.size === 0 || dateSet.has(missMetric.date))) {
            insights.push({
                id: `missing-metric-${missMetric.service}-${missMetric.date}-${missMetric.field}`,
                severity: 'LOW',
                category: 'MISSING_DATA',
                service: missMetric.service,
                title: `Missing ${missMetric.field} metric on ${missMetric.service}`,
                whatHappened: `${missMetric.field} was null on ${missMetric.date}; excluded from averages rather than treated as zero.`,
                supportingMetric: `${missMetric.field}: null`,
                comparisonPeriod: missMetric.date,
                whyItMatters: 'Treating missing latency as 0ms would artificially deflate P95 averages and hide slowdowns.',
                suggestedInvestigation: 'Check histogram/percentile aggregator for ' + missMetric.service + ' on ' + missMetric.date + '.',
                detectedAt: missMetric.date,
                priorityScore: SEVERITY_WEIGHT.LOW + 25,
            });
        }
    }
    for (const dup of dataQuality.duplicateRecords) {
        if ((filteredServiceSet.size === 0 || filteredServiceSet.has(dup.service)) &&
            (dateSet.size === 0 || dateSet.has(dup.date))) {
            insights.push({
                id: `duplicate-${dup.service}-${dup.date}-${dup.sourceIndex}`,
                severity: dup.isExactDuplicate ? 'LOW' : 'MEDIUM',
                category: 'DATA_QUALITY',
                service: dup.service,
                title: dup.isExactDuplicate
                    ? `Exact duplicate record deduplicated on ${dup.service}`
                    : `Conflicting duplicate record (${dup.originalService}) on ${dup.service}`,
                whatHappened: dup.isExactDuplicate
                    ? `Duplicate row for ${dup.service} on ${dup.date} was deduplicated (kept first canonical record).`
                    : `Conflicting row "${dup.originalService}" (${dup.requests?.toLocaleString() ?? 'n/a'} reqs, ${dup.p95Ms ?? 'n/a'}ms) for ${dup.date} collided with canonical ${dup.service} after casing normalization.`,
                supportingMetric: `${dup.requests?.toLocaleString() ?? 'n/a'} reqs rejected`,
                comparisonPeriod: dup.date,
                whyItMatters: 'Silently summing duplicate records would double-count traffic and corrupt error-rate and cost calculations.',
                suggestedInvestigation: 'Inspect upstream ETL/tagging for casing variant "' + dup.originalService + '" on ' + dup.date + '.',
                detectedAt: dup.date,
                priorityScore: dup.isExactDuplicate ? SEVERITY_WEIGHT.LOW + 15 : SEVERITY_WEIGHT.MEDIUM + 40,
            });
        }
    }
    return insights.sort((a, b) => b.priorityScore - a.priorityScore);
}
//# sourceMappingURL=insights-engine.js.map