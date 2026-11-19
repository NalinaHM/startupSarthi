# InsightIQ — Financial Intelligence and Decision-Support Platform for Early-Stage Startups

InsightIQ turns raw startup revenue and expense records into calculated KPIs, interactive dashboards, cash burn & runway forecasts, early risk warnings, and plain-English financial summaries.

> **Core Identity:** InsightIQ is not a tax tool or statutory accounting replacement. It converts financial numbers into understandable founder insights.

---

## Project Structure

- [`phase-1-research-papers/`](./phase-1-research-papers/README.md) — **Phase 1:** 15 peer-reviewed, free open-access research papers (2022–2026) mapped to InsightIQ's architecture.
- [`docs/`](./docs/) — **Phase 2 System Design Documentation:**
  - [Software Requirements Specification (SRS)](./docs/SRS.md)
  - [System Architecture & Diagrams](./docs/ARCHITECTURE.md)
  - [SQLite Database Schema & REST API Contract](./docs/DATABASE_AND_API.md)
- [`backend/`](./backend/) — Python FastAPI + SQLite + deterministic financial calculation & Holt runway trend engine + multi-tenant JWT auth.
- [`frontend/`](./frontend/) — React + Vite + Recharts interactive SaaS dashboard (web).
- [`mobile/`](./mobile/) — React Native + Expo Android and iOS mobile application sharing the FastAPI backend.
- [`sample-data/`](./sample-data/) — Sample CSV file ([`novaflow_saas_sample.csv`](./sample-data/novaflow_saas_sample.csv)) for testing CSV import validation.

---

## Quick Start (Local Development)

### 1. Run Shared Backend API (`http://127.0.0.1:8000`)

```powershell
cd C:\InsightIQ-startup\backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

*Optional LLM Grounding (Objective #8):* By default, **Ask InsightIQ** runs 100% offline using deterministic metric-grounded templates. To enable LLM phrasing over verified backend JSON KPIs, set:

```powershell
$env:INSIGHTIQ_LLM_API_KEY="your-api-key"
$env:INSIGHTIQ_LLM_BASE_URL="https://api.openai.com/v1"   # or local Ollama/OpenAI-compatible endpoint
$env:INSIGHTIQ_LLM_MODEL="gpt-4o-mini"
```

### 2. Run Frontend Web Dashboard (`http://localhost:5173`)

```powershell
cd C:\InsightIQ-startup\frontend
npm install
npm run dev
```

### 3. Run Android Mobile App (Expo)

```powershell
cd C:\InsightIQ-startup\mobile
npm install
npx expo start
```
*(Press `a` to open Android Emulator, or scan the QR code using Expo Go on your phone!)*

### 4. Run Automated Backend Tests

```powershell
python -m unittest discover -s C:\InsightIQ-startup\backend\tests -v
```
