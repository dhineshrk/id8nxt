# PulseOps — Operations Intelligence Platform

PulseOps transforms imperfect service telemetry into an actionable operations command center. It pairs a deterministic NestJS + GraphQL Code-First analytics backend with a React 19 + TypeScript + Recharts + urql frontend.

## Project Structure

```text
├── backend/              # NestJS + Apollo GraphQL Code-First API & Jest tests
├── frontend/             # React 19 + Vite + Tailwind CSS + urql + Recharts
├── service-usage.json    # Source dataset (241 rows, 8 services, 30 days)
└── package.json          # Root runner (one-command dev, build, test, typecheck)
```

## Quick Start (One Command)

After cloning the repository, run a single command from the root directory — even on a fresh machine without Node.js or `npm`/`pnpm`:

- **macOS / Linux / Ubuntu**:
  ```bash
  ./start.sh
  ```
- **Windows (Command Prompt or PowerShell)**:
  ```cmd
  start.bat
  ```
- **If Node.js is already installed** (`pnpm`, `npm`, `yarn`, or `bun`):
  ```bash
  npm start
  ```

This automatically:
1. Installs Node.js LTS if missing (via Homebrew / `fnm` / `apt-get` / `dnf` on macOS & Linux, or `winget` / `choco` on Windows).
2. Installs root, `backend/`, and `frontend/` dependencies if `node_modules/` is missing.
3. Starts the NestJS GraphQL backend (`http://localhost:4000`) and Vite frontend (`http://localhost:7000`).
4. Opens `http://localhost:7000` in your default browser once both servers are ready.

### Individual Commands
- **Dev servers only (when already installed)**: `npm run dev`
- **Install all dependencies**: `npm run install:all`
- **Frontend**: `http://localhost:7000` (proxies `/graphql` and `/altair` to `localhost:4000`)
- **GraphQL Endpoint**: `http://localhost:4000/graphql`
- **Altair GraphQL Client**: `http://localhost:4000/altair`

### 3. Tests, Typecheck & Production Build
```bash
npm test          # Backend Jest unit & dataset integration tests
npm run typecheck # Strict TypeScript checks for backend + frontend
npm run build     # Production builds for backend + frontend
```

## Environment Configuration (Optional)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `4000` | Backend HTTP/GraphQL port |
| `DATASET_PATH` | Auto-resolved `service-usage.json` | Path to source JSON dataset |
| `VITE_GRAPHQL_URL` | `/graphql` | Frontend GraphQL endpoint |

## Data Quality Findings & Cleaning Decisions

Inspecting `service-usage.json` (241 source records covering `2026-10-01` to `2026-10-30` across 8 services) surfaced several anomalies that are handled deterministically in `backend/src/analytics/data-cleaner.ts`:

1. **Service-Name Casing Normalization (1 record)**: `Payments-API` on `2026-10-19` is normalized via `trim().toLowerCase()` to `payments-api`.
2. **Duplicate Records (2 rejected)**:
   - `payments-api` on `2026-10-12` has an exact duplicate row.
   - `payments-api` on `2026-10-19` has a conflicting duplicate (`Payments-API` with `588,035` requests and `46ms` P95).
   - **Rule**: Never silently sum duplicate records. The first canonical record is retained and rejected duplicates are preserved in `dataQuality.duplicateRecords`.
3. **Negative Infrastructure Cost (1 record)**: `search` on `2026-10-09` reports `cost_usd: -130.28`.
   - **Rule**: Excluded from financial totals (`hasValidCost: false`, `costUsd: null`) while retaining valid request/error/latency metrics on that row, and logged in `dataQuality.invalidCostRecords`.
4. **Missing Metric Values (2 records)**: `media-resize` (`2026-10-05`) and `auth-api` (`2026-10-15`) have `p95_ms: null`.
   - **Rule**: Never coerce missing `p95_ms` to `0`. Excluded from latency averages and surfaced as gaps on charts.
5. **Missing Service/Date Observation (1 gap)**: `web-gateway` has no record for `2026-10-19` (239 valid records vs 240 expected). Logged in `dataQuality.missingObservations` and factored into health-score completeness penalties.
6. **Out-of-Order Records (1 row)**: `ledger` (`2026-10-25`) appears after `2026-10-26` in the raw file. All cleaned records are deterministically sorted by `(date, service)`.

## Analytics & Aggregation Methodology

- **Overall Error Rate**: `sum(errors) / sum(requests) * 100` (never averages daily percentages).
- **Average P95 Latency**: Request-weighted average across valid `p95_ms` observations (`sum(p95_ms * requests) / sum(requests for valid p95_ms)`).
- **Health Score (0–100)**: Combines window + recent-tail error rate, P95 latency degradation vs baseline, absolute SLA pressure, and data completeness penalties so missing telemetry is never silently marked healthy.
- **Operational Intelligence**: Deterministic rules detect latency escalation, error-rate spikes, multi-day degradation streaks (catching `search` degrading from ~245ms / 0.6% errors to 1,389ms / 3.59% errors), traffic surges, invalid costs, missing data, and duplicates.

## Known Limitations

- The dataset is loaded in-memory from `service-usage.json` at backend startup (no external database persistence).
- `Payments-API` on `2026-10-19` has traffic characteristics similar to `web-gateway` (which is missing on `2026-10-19`), but PulseOps intentionally avoids heuristic cross-service reassignment and instead preserves the collision in the Data Quality audit log.
