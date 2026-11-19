# InsightIQ — Software Requirements Specification (SRS)

**Project:** InsightIQ – *A Financial Intelligence and Decision-Support Platform for Early-Stage Startups*  
**Version:** Phase-2 MVP (`1.0.0`)  
**Target Users:** Bootstrapped founders, pre-seed/early-stage founders, small SaaS & service businesses without dedicated financial analysts.

---

## 1. Purpose & Product Identity

InsightIQ is **not** a tax compliance tool or double-entry accounting replacement. Its central purpose is to **translate raw startup financial records (manual entries and CSV uploads) into calculated metrics and plain-English decision intelligence**—enabling non-finance founders to monitor cash flow, burn rate, profit & loss, and cash runway without spreadsheet chaos.

---

## 2. Scope Boundary (MVP vs. Out-of-Scope)

| Included in Phase-2 MVP | Explicitly Excluded from MVP |
| :--- | :--- |
| Manual revenue & expense entry (with CRUD) | Direct live bank/Open-Banking integrations |
| CSV financial data upload with schema validation & preview | Automated tax calculation or government tax filing |
| Interactive financial intelligence dashboard | Automated business / equity valuation |
| Profit & Loss (P&L) & operating cash-flow analysis | Investor matchmaking marketplace |
| Monthly cash burn & estimated cash runway (with Holt trend forecast) | Speculative black-box AI predictions replacing math |
| Deterministic plain-English monthly financial summaries & risk alerts | Full statutory ERP / GAAP general ledger replacement |
| Optional Grounded AI Q&A / explanation hook fed exclusively verified JSON KPIs | Autonomous financial execution or payments |

---

## 3. Functional Requirements (Mapped to Problem Statement Objectives)

### FR-1: Workspace & Opening Cash Configuration (Obj. #1, #4)
- **FR-1.1:** Founders can configure their startup name, reporting currency symbol (e.g., `USD`, `INR`, `EUR`), and opening cash balance.
- **FR-1.2:** Founders can load a realistic pre-seed startup sample dataset or reset the workspace to empty at any time.

### FR-2: Manual Revenue & Expense Management (Obj. #1)
- **FR-2.1:** Users can record transactions with `date` (`YYYY-MM-DD`), `type` (`revenue` or `expense`), `category`, `amount` (`> 0`), optional `description`, and `status` (`cleared` vs `pending`).
- **FR-2.2:** Users can filter transactions by month, type, category, or search text, and update or delete individual entries.

### FR-3: CSV Upload & Schema Validation (Obj. #2)
- **FR-3.1:** Users can upload `.csv` files containing revenue and expense records and preview parsed rows prior to committing.
- **FR-3.2:** Flexible header mapping supports common column aliases (e.g., `date`/`transaction_date`, `type`/`kind`, `amount`/`value`, `category`/`group`).
- **FR-3.3:** Invalid rows (missing date, non-numeric or non-positive amount, unrecognized type) are flagged with exact row numbers and reasons without crashing valid rows.
- **FR-3.4:** Users can download a ready-to-use CSV template directly from the UI.

### FR-4: Deterministic Financial Calculation Engine (Obj. #3, #4)
- **FR-4.1:** Automatically aggregate monthly Revenue, Expenses, Net Profit/Loss (`Revenue - Expenses`), Profit Margin %, Cash Inflows (`cleared` revenue), Cash Outflows (`cleared` expenses), Net Cash Flow, and Cumulative Ending Cash Balance.
- **FR-4.2:** Calculate **Gross Monthly Burn** (average monthly cleared cash outflow over the active trailing window, up to 3 months) and **Net Monthly Burn** (`max(0, Avg Cash Outflow - Avg Cash Inflow)`).
- **FR-4.3:** Calculate **Estimated Cash Runway (Months)** = `Current Cash Balance / Net Monthly Burn`. When Net Burn `<= 0` (cash-flow break-even or positive), report `Break-Even / Sustainable`.
- **FR-4.4:** Compute a 6-month cash balance projection using damped Holt linear trend smoothing over historical monthly net cash flows (grounded in *Palomero et al., 2025*).

### FR-5: Interactive Dashboards & Visual Analytics (Obj. #5)
- **FR-5.1:** Display KPI summary cards: Current Cash Balance, Latest Month Revenue, Trailing Net Monthly Burn, Estimated Cash Runway (with risk tier badge), and Latest Month Net Profit/Loss.
- **FR-5.2:** Provide interactive charts: Monthly Cash Inflow vs. Outflow & Net Profit, Expense Breakdown by Category, and 6-Month Projected Cash Runway curve.

### FR-6: Plain-English Monthly Financial Summaries & Risk Alerts (Obj. #6, #7)
- **FR-6.1:** Generate a deterministic, jargon-free monthly summary covering Overall Health Verdict, Revenue vs. Expense dynamics, Top Cost & Revenue Drivers, Burn & Runway Outlook, and Concrete Next Actions.
- **FR-6.2:** Surface early warning alerts for Critical Runway (`< 3 months`), Caution Runway (`3–6 months`), Expense Spikes (`>= 20%` MoM jump), Revenue Drops (`>= 15%` MoM decline), and High Cost Concentration (`>= 45%` in a single expense category).
- **FR-6.3:** Allow founders to export monthly summaries as Markdown (`.md`) reports.

### FR-7: Optional Grounded AI Explanation Hook (Obj. #8)
- **FR-7.1:** Provide a Q&A interface ("Ask InsightIQ") where founders can ask natural-language questions about their finances.
- **FR-7.2:** All numeric answers MUST come strictly from verified backend JSON calculations (*Wang & Brorsson, 2025*). Works offline via deterministic metric-grounded rule templates and optionally delegates phrasing to any configured OpenAI-compatible LLM endpoint (`INSIGHTIQ_LLM_API_KEY`).

---

## 4. Non-Functional Requirements

- **NFR-1 (Determinism & Auditability):** Zero AI arithmetic—every financial KPI shown in charts, summaries, or AI answers originates from reproducible Python calculations backed by SQLite rows.
- **NFR-2 (Latency):** Dashboard aggregation endpoints respond in `< 200ms` for typical early-stage startup ledgers (`<= 10,000` transactions).
- **NFR-3 (Data Integrity):** SQLite `CHECK` constraints and Pydantic schema validation enforce valid ISO dates, transaction types, and positive monetary amounts.
- **NFR-4 (Usability for Non-Experts):** Financial metrics include contextual micro-explanations and status colors so non-financial founders can interpret health in seconds.
