# InsightIQ — Database Schema & REST API Contract

## 1. Entity-Relationship Diagram (SQLite)

```mermaid
erDiagram
    WORKSPACES ||--o{ TRANSACTIONS : "contains"
    WORKSPACES ||--o{ CSV_IMPORTS : "tracks"

    WORKSPACES {
        integer id PK
        text name
        text currency
        real starting_cash
        text created_at
        text updated_at
    }

    TRANSACTIONS {
        integer id PK
        integer workspace_id FK
        text tx_date
        text tx_type
        text category
        real amount
        text description
        text status
        integer import_id FK
        text created_at
    }

    CSV_IMPORTS {
        integer id PK
        integer workspace_id FK
        text filename
        integer imported_rows
        integer skipped_rows
        text created_at
    }
```

### Column Constraints & Semantics
- `transactions.tx_date`: ISO-8601 date string `YYYY-MM-DD` (indexed for fast `YYYY-MM` period grouping).
- `transactions.tx_type`: `'revenue'` or `'expense'`.
- `transactions.status`: `'cleared'` (impacts actual cash inflow/outflow & ending cash) or `'pending'` (impacts accrual P&L visibility, flagged as uncollected/unpaid cash).
- `transactions.amount`: Strictly positive real number (`> 0`); direction is governed by `tx_type`.

---

## 2. REST API Endpoints

Base URL (local dev): `http://127.0.0.1:8000`

### Health & Workspace
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check & active AI grounding mode |
| `GET` | `/api/workspace` | Fetch startup name, currency, starting cash, and transaction count |
| `PATCH` | `/api/workspace` | Update startup name, currency, or starting cash balance |
| `POST` | `/api/workspace/seed-demo` | Load realistic 8-month pre-seed SaaS demo transactions |
| `POST` | `/api/workspace/reset` | Clear all transactions for a blank startup workspace |

### Transactions (Manual Entry)
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/transactions` | List transactions (optional filters: `month`, `tx_type`, `category`, `search`) |
| `POST` | `/api/transactions` | Create a single revenue or expense transaction |
| `PUT` | `/api/transactions/{id}` | Update an existing transaction |
| `DELETE` | `/api/transactions/{id}` | Delete a transaction by ID |

### CSV Upload & Template
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/csv/template` | Download starter `.csv` file with required columns & examples |
| `POST` | `/api/csv/preview` | Parse & validate uploaded CSV without saving; returns valid & error rows |
| `POST` | `/api/csv/import` | Parse, validate, and persist valid CSV rows into SQLite |

### Financial Intelligence Analytics & Grounded Insights
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/analytics/dashboard` | Full KPI snapshot, monthly P&L & cash flow series, category split, 6-mo Holt forecast, early warnings, and plain-English summary |
| `GET` | `/api/analytics/pnl` | Detailed monthly Profit & Loss and category-level breakdown |
| `GET` | `/api/analytics/report/export` | Downloadable Markdown (`.md`) monthly financial summary report |
| `POST` | `/api/insights/ask` | Optional grounded Q&A (`{"question": "..."}`) answered strictly from verified dashboard KPIs |
