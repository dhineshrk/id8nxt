"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const dayjs_1 = __importDefault(require("dayjs"));
const data_cleaner_1 = require("./data-cleaner");
const health_score_1 = require("./health-score");
const insights_engine_1 = require("./insights-engine");
let AnalyticsService = class AnalyticsService {
    dataset;
    loadedAt;
    constructor() {
        const rawRecords = this.loadRawDataset();
        this.dataset = (0, data_cleaner_1.cleanServiceDataset)(rawRecords);
        this.loadedAt = new Date().toISOString();
    }
    loadRawDataset() {
        const candidates = [
            process.env.DATASET_PATH,
            path.resolve(process.cwd(), 'service-usage.json'),
            path.resolve(process.cwd(), '../service-usage.json'),
            path.resolve(__dirname, '../../../service-usage.json'),
            path.resolve(__dirname, '../../../../service-usage.json'),
        ].filter((p) => Boolean(p));
        for (const candidate of candidates) {
            if (fs.existsSync(candidate)) {
                const content = fs.readFileSync(candidate, 'utf8');
                return JSON.parse(content);
            }
        }
        throw new Error(`Could not locate service-usage.json. Checked: ${candidates.join(', ')}`);
    }
    getAvailableServices() {
        return this.dataset.services;
    }
    getAvailableRegions() {
        return this.dataset.regions;
    }
    getDataQuality() {
        return this.dataset.dataQuality;
    }
    resolveDateBounds(filter) {
        const allDates = this.dataset.dates;
        const minDate = allDates[0] ?? '';
        const maxDate = allDates[allDates.length - 1] ?? '';
        const startDate = filter?.startDate || minDate;
        const endDate = filter?.endDate || maxDate;
        if (startDate && endDate && startDate > endDate) {
            throw new common_1.BadRequestException(`Invalid date range: startDate (${startDate}) cannot be after endDate (${endDate}).`);
        }
        const expectedDates = allDates.filter((d) => d >= startDate && d <= endDate);
        const spanDays = Math.max(1, (0, dayjs_1.default)(endDate).diff((0, dayjs_1.default)(startDate), 'day') + 1);
        const prevEnd = (0, dayjs_1.default)(startDate).subtract(1, 'day');
        const prevStart = prevEnd.subtract(spanDays - 1, 'day');
        const prevStartStr = prevStart.format('YYYY-MM-DD');
        const prevEndStr = prevEnd.format('YYYY-MM-DD');
        const hasPrevData = this.dataset.records.some((r) => r.date >= prevStartStr && r.date <= prevEndStr);
        return {
            startDate,
            endDate,
            expectedDates,
            prevStartDate: hasPrevData ? prevStartStr : null,
            prevEndDate: hasPrevData ? prevEndStr : null,
        };
    }
    filterRecords(filter, startDate, endDate) {
        const normalizedServices = filter?.services && filter.services.length > 0
            ? new Set(filter.services.map(data_cleaner_1.normalizeServiceName))
            : null;
        const regionSet = filter?.regions && filter.regions.length > 0
            ? new Set(filter.regions.map((r) => r.trim()))
            : null;
        const search = filter?.search?.trim().toLowerCase() ?? '';
        return this.dataset.records.filter((r) => {
            if (startDate && r.date < startDate)
                return false;
            if (endDate && r.date > endDate)
                return false;
            if (normalizedServices && !normalizedServices.has(r.service))
                return false;
            if (regionSet && !regionSet.has(r.region))
                return false;
            if (search &&
                !r.service.includes(search) &&
                !r.region.toLowerCase().includes(search)) {
                return false;
            }
            return true;
        });
    }
    aggregatePeriodKpis(records) {
        const totalRequests = records.reduce((s, r) => s + (r.requests ?? 0), 0);
        const totalErrors = records.reduce((s, r) => s + (r.errors ?? 0), 0);
        const errorRatePercent = totalRequests > 0 ? Number(((totalErrors / totalRequests) * 100).toFixed(3)) : 0;
        const totalCostUsd = Number(records
            .reduce((s, r) => s + (r.hasValidCost && r.costUsd !== null ? r.costUsd : 0), 0)
            .toFixed(2));
        const weightedP95 = (0, health_score_1.computeWeightedP95)(records) ?? 0;
        const validP95Count = records.filter((r) => r.p95Ms !== null).length;
        const validCostCount = records.filter((r) => r.hasValidCost).length;
        return {
            totalRequests,
            totalErrors,
            errorRatePercent,
            totalCostUsd,
            weightedP95,
            validP95Count,
            validCostCount,
        };
    }
    calcPctChange(current, previous) {
        if (previous === null || previous === 0)
            return null;
        return Number((((current - previous) / previous) * 100).toFixed(2));
    }
    getDashboardOverview(filter) {
        const { startDate, endDate, expectedDates, prevStartDate, prevEndDate } = this.resolveDateBounds(filter);
        const currentRecords = this.filterRecords(filter, startDate, endDate);
        const prevRecords = prevStartDate && prevEndDate
            ? this.filterRecords(filter, prevStartDate, prevEndDate)
            : [];
        const curr = this.aggregatePeriodKpis(currentRecords);
        const prev = prevRecords.length > 0 ? this.aggregatePeriodKpis(prevRecords) : null;
        const reqChange = this.calcPctChange(curr.totalRequests, prev?.totalRequests ?? null);
        const errChange = this.calcPctChange(curr.errorRatePercent, prev?.errorRatePercent ?? null);
        const costChange = this.calcPctChange(curr.totalCostUsd, prev?.totalCostUsd ?? null);
        const p95Change = this.calcPctChange(curr.weightedP95, prev?.weightedP95 ?? null);
        const byDate = new Map();
        for (const r of currentRecords) {
            if (!byDate.has(r.date))
                byDate.set(r.date, []);
            byDate.get(r.date).push(r);
        }
        const dailyTrends = Array.from(byDate.keys())
            .sort()
            .map((date) => {
            const dayRecords = byDate.get(date);
            const req = dayRecords.reduce((s, r) => s + (r.requests ?? 0), 0);
            const err = dayRecords.reduce((s, r) => s + (r.errors ?? 0), 0);
            const cost = Number(dayRecords
                .reduce((s, r) => s + (r.hasValidCost && r.costUsd !== null ? r.costUsd : 0), 0)
                .toFixed(2));
            return {
                date,
                requests: req,
                errors: err,
                errorRatePercent: req > 0 ? Number(((err / req) * 100).toFixed(3)) : 0,
                p95Ms: (0, health_score_1.computeWeightedP95)(dayRecords),
                costUsd: cost,
                observationCount: dayRecords.length,
            };
        });
        const healthItems = this.getServiceHealth(filter);
        const healthyServicesCount = healthItems.filter((h) => h.status === 'HEALTHY').length;
        const warningServicesCount = healthItems.filter((h) => h.status === 'WARNING').length;
        const criticalServicesCount = healthItems.filter((h) => h.status === 'CRITICAL').length;
        const systemStatus = criticalServicesCount > 0
            ? 'CRITICAL'
            : warningServicesCount > 0
                ? 'WARNING'
                : 'HEALTHY';
        const errorStatus = curr.errorRatePercent >= 1.5
            ? 'CRITICAL'
            : curr.errorRatePercent >= 0.75 || (errChange !== null && errChange >= 25)
                ? 'WARNING'
                : 'HEALTHY';
        const latencyStatus = curr.weightedP95 >= 500 || (p95Change !== null && p95Change >= 40)
            ? 'CRITICAL'
            : curr.weightedP95 >= 300 || (p95Change !== null && p95Change >= 20)
                ? 'WARNING'
                : 'HEALTHY';
        const costStatus = costChange !== null && costChange >= 35
            ? 'WARNING'
            : 'HEALTHY';
        return {
            totalRequests: {
                label: 'Total Requests',
                value: curr.totalRequests,
                previousValue: prev?.totalRequests ?? null,
                percentageChange: reqChange,
                status: 'HEALTHY',
                unit: 'requests',
                contextNote: `${expectedDates.length} day window across ${healthItems.length} service(s)`,
            },
            overallErrorRate: {
                label: 'Overall Error Rate',
                value: curr.errorRatePercent,
                previousValue: prev?.errorRatePercent ?? null,
                percentageChange: errChange,
                status: errorStatus,
                unit: '%',
                contextNote: `${curr.totalErrors.toLocaleString()} total errors / ${curr.totalRequests.toLocaleString()} requests`,
            },
            infrastructureCost: {
                label: 'Infrastructure Cost',
                value: curr.totalCostUsd,
                previousValue: prev?.totalCostUsd ?? null,
                percentageChange: costChange,
                status: costStatus,
                unit: 'USD',
                contextNote: `Computed from ${curr.validCostCount} valid cost records (negative excluded)`,
            },
            averageP95Latency: {
                label: 'Average P95 Latency',
                value: curr.weightedP95,
                previousValue: prev?.weightedP95 ?? null,
                percentageChange: p95Change,
                status: latencyStatus,
                unit: 'ms',
                contextNote: `Request-weighted across ${curr.validP95Count} valid P95 observations`,
            },
            systemStatus,
            activeServicesCount: healthItems.length,
            healthyServicesCount,
            warningServicesCount,
            criticalServicesCount,
            dateRangeStart: startDate,
            dateRangeEnd: endDate,
            previousPeriodStart: prevStartDate,
            previousPeriodEnd: prevEndDate,
            dailyTrends,
            lastUpdated: this.loadedAt,
        };
    }
    getServiceMetrics(filter) {
        const { startDate, endDate } = this.resolveDateBounds(filter);
        return this.filterRecords(filter, startDate, endDate);
    }
    getServiceHealth(filter) {
        const { startDate, endDate, expectedDates } = this.resolveDateBounds(filter);
        const records = this.filterRecords(filter, startDate, endDate);
        const byService = new Map();
        for (const r of records) {
            if (!byService.has(r.service))
                byService.set(r.service, []);
            byService.get(r.service).push(r);
        }
        const items = [];
        for (const [service, svcRecords] of byService.entries()) {
            const priorRecords = this.dataset.records.filter((r) => r.service === service && r.date < startDate);
            const breakdown = (0, health_score_1.computeServiceHealthScore)(svcRecords, expectedDates.length, priorRecords.length > 0 ? priorRecords : undefined);
            items.push({
                service,
                region: svcRecords[0]?.region ?? 'unknown',
                requests: breakdown.totalRequests,
                errors: breakdown.totalErrors,
                errorRatePercent: breakdown.errorRatePercent,
                p95Ms: breakdown.weightedP95Ms,
                costUsd: breakdown.totalCostUsd,
                costPer1kRequests: breakdown.costPer1kRequests,
                healthScore: breakdown.score,
                status: breakdown.status,
                observedDays: breakdown.observedDays,
                expectedDays: breakdown.expectedDays,
                missingP95Count: breakdown.missingP95Count,
                invalidCostCount: breakdown.invalidCostCount,
                reasons: breakdown.reasons,
            });
        }
        return items.sort((a, b) => a.healthScore - b.healthScore);
    }
    getServiceInsights(filter) {
        const { startDate, endDate, expectedDates } = this.resolveDateBounds(filter);
        const records = this.filterRecords(filter, startDate, endDate);
        const activeServices = Array.from(new Set(records.map((r) => r.service)));
        return (0, insights_engine_1.detectOperationalInsights)(records, expectedDates, this.dataset.dataQuality, activeServices);
    }
    getServiceDetails(serviceName, filter) {
        const normalized = (0, data_cleaner_1.normalizeServiceName)(serviceName);
        if (!this.dataset.services.includes(normalized)) {
            throw new common_1.NotFoundException(`Service "${serviceName}" was not found.`);
        }
        const scopedFilter = {
            ...filter,
            services: [normalized],
        };
        const { startDate, endDate, expectedDates } = this.resolveDateBounds(scopedFilter);
        const dailyMetrics = this.filterRecords(scopedFilter, startDate, endDate);
        if (dailyMetrics.length === 0) {
            throw new common_1.NotFoundException(`No telemetry records found for "${normalized}" in ${startDate}..${endDate}.`);
        }
        const priorRecords = this.dataset.records.filter((r) => r.service === normalized && r.date < startDate);
        const breakdown = (0, health_score_1.computeServiceHealthScore)(dailyMetrics, expectedDates.length, priorRecords.length > 0 ? priorRecords : undefined);
        const insights = (0, insights_engine_1.detectOperationalInsights)(dailyMetrics, expectedDates, this.dataset.dataQuality, [normalized]);
        const observations = [];
        if (breakdown.reasons.length > 0) {
            observations.push(...breakdown.reasons);
        }
        else {
            observations.push(`Operating within normal parameters across ${breakdown.observedDays} observed day(s).`);
        }
        if (breakdown.costPer1kRequests !== null) {
            observations.push(`Unit cost efficiency: $${breakdown.costPer1kRequests.toFixed(4)} per 1,000 requests.`);
        }
        return {
            service: normalized,
            region: dailyMetrics[0].region,
            status: breakdown.status,
            healthScore: breakdown.score,
            requests: breakdown.totalRequests,
            errors: breakdown.totalErrors,
            errorRatePercent: breakdown.errorRatePercent,
            p95Ms: breakdown.weightedP95Ms,
            costUsd: breakdown.totalCostUsd,
            costPer1kRequests: breakdown.costPer1kRequests,
            observedDays: breakdown.observedDays,
            expectedDays: breakdown.expectedDays,
            missingP95Count: breakdown.missingP95Count,
            invalidCostCount: breakdown.invalidCostCount,
            reasons: breakdown.reasons,
            dailyMetrics,
            insights,
            observations,
        };
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map