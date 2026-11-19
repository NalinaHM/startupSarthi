# InsightIQ — System Architecture

## 1. Architectural Philosophy (Grounded in Phase-1 Literature)

InsightIQ follows a **Deterministic-First Financial Intelligence Architecture**:
- **Specialized Financial Workflow vs. Spreadsheets** (*Giang et al., 2025*; *Abu-AlSondos, 2023*): Purpose-built ingestion and validation eliminate scattered spreadsheet errors and improve decision-making quality.
- **Cash Timing Alongside Accrual P&L** (*Laghari et al., 2023*; *Kristanti et al., 2025*): Tracks `cleared` cash flows separately from `pending` items and highlights liquidity/runway risks even when paper P&L looks healthy.
- **Fast Lightweight Forecasting for Sparse Startup Series** (*Palomero et al., 2025*; *Małkus et al., 2026*): Uses damped Holt linear trend smoothing instead of over-parameterized black boxes on short early-stage monthly histories.
- **Interpretive Explanations, Not Just Charts** (*Ferreira et al., 2026*; *Yao & Meng, 2022*): Pairs visual KPIs with plain-English monthly summaries tailored to non-analyst founders.
- **Strict LLM Grounding** (*Wang & Brorsson, 2025*; *Tian et al., 2025*; *Liu et al., 2026*): LLMs never compute P&L, burn, or runway; they consume only a verified structured JSON snapshot.

---

## 2. High-Level Component Architecture

```mermaid
flowchart LR
    U["Early-Stage Founder (Browser)"] --> FE["React + Vite Dashboard UI"]
    FE -->|"REST JSON / Multipart CSV"| API["FastAPI Backend (main.py)"]

    subgraph Core["Backend Core Services"]
        API --> CSV["CSV Parser & Validator (csv_service.py)"]
        API --> DB["SQLite Persistence (db.py / insightiq.db)"]
        DB --> ENG["Deterministic Financial Engine (finance_engine.py)"]
        ENG --> SUM["Template Narrative & Alert Generator"]
        ENG --> PROJ["Holt Linear Runway Forecaster"]
    end

    subgraph Phase2AI["Optional Grounded AI Layer"]
        SUM --> JSON["Verified Monthly KPI JSON Snapshot"]
        JSON --> AI["Grounded Q&A Hook (ai_hook.py)"]
        AI -->|"No API Key"| DET["Offline Deterministic Q&A Engine"]
        AI -->|"Optional LLM Config"| LLM["External / Local OpenAI-Compat LLM"]
    end
```

---

## 3. Data Flow: From Raw Entry to Founder Decision

```mermaid
sequenceDiagram
    participant F as Founder
    participant UI as React Dashboard
    participant API as FastAPI Server
    participant DB as SQLite DB
    participant FE as Financial Engine
    participant AI as Grounded Q&A Hook

    F->>UI: Upload CSV or add Revenue/Expense
    UI->>API: POST /api/csv/import or /api/transactions
    API->>DB: Validate & persist rows
    DB-->>API: Saved transaction count
    API->>FE: Compute monthly P&L, cash flow, burn, runway & Holt forecast
    FE-->>UI: Verified KPIs + Alerts + Plain-English Summary
    F->>UI: Ask "Why did burn change last month?"
    UI->>API: POST /api/insights/ask
    API->>FE: Build verified KPI JSON snapshot
    FE-->>AI: Pass strictly verified numbers
    AI-->>UI: Grounded answer + cited metrics (zero hallucinated math)
```

---

## 4. Directory Layout

```text
C:\InsightIQ-startup\
├── docs\
│   ├── SRS.md
│   ├── ARCHITECTURE.md
│   └── DATABASE_AND_API.md
├── phase-1-research-papers\
│   ├── README.md
│   ├── papers_catalog.csv
│   ├── references.bib
│   └── pdfs\ (15 peer-reviewed papers)
├── backend\
│   ├── app\
│   │   ├── __init__.py
│   │   ├── db.py
│   │   ├── models.py
│   │   ├── finance_engine.py
│   │   ├── csv_service.py
│   │   ├── ai_hook.py
│   │   └── main.py
│   ├── tests\
│   │   └── test_insightiq.py
│   └── requirements.txt
├── frontend\
│   ├── src\
│   │   ├── api\client.js
│   │   ├── components\...
│   │   ├── App.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── sample-data\
│   └── novaflow_saas_sample.csv
└── README.md
```
