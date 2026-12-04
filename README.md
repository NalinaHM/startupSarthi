<h1 align="center">🚀 StartupSarthi — End-to-End AI Startup Launchpad & Financial Intelligence Platform</h1>

<p align="center">
  <b>From Zero-Capital Idea Validation to Statutory Compliance, Bank Loans, Legal Agreements & Runway Forecasting — unified in one 7-stage co-pilot for Indian founders.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 5" />
  <img src="https://img.shields.io/badge/FastAPI-Python_3-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Google_Gemini-2.5_Flash-8E75B2?style=for-the-badge&logo=google&logoColor=white" alt="Gemini 2.5 Flash" />
  <img src="https://img.shields.io/badge/Expo-React_Native-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo Mobile" />
  <img src="https://img.shields.io/badge/Languages-EN_|_हिन्दी_|_ಕನ್ನಡ-ffb830?style=for-the-badge" alt="Multilingual" />
</p>

---

## 🎯 Why StartupSarthi?

Early-stage Indian founders typically juggle five disconnected tools: one for validating ideas, spreadsheets for Mudra/PMEGP loan calculations, government portals to figure out state & central licences, lawyers for founder contracts, and accounting tools to track burn rate and cash runway.

**StartupSarthi** unifies the entire entrepreneurial lifecycle into an integrated **7-Stage Founder Journey** with **1-click cross-module context sync** — pairing **Google Gemini 2.5 Flash** synthesis with **deterministic financial, subsidy, and statutory rule engines**.

---

## 🧭 7-Stage Founder Journey & Core Modules

| Stage | Module | Key Capabilities |
| :---: | :--- | :--- |
| **1** | **Discover — AI Idea Validator, Pitch Deck & DPR** | VC verdict (`STRONG BET` → `HARD PASS`), TAM/SAM/SOM sizing, competitor weakness mapping, ₹0–₹50k lean launch budget, **10-Slide VC Pitch Deck carousel**, and printable **Bank Detailed Project Report (DPR)**. |
| **2** | **Fund — Mudra & PMEGP Subsidies** | 100% offline **PMEGP Subsidy Calculator (15%–35%)** across Urban/Rural & Founder categories, PM Mudra tier matching (Shishu, Kishore, Tarun), live EMI math, and auto-saved loan document checklists. |
| **3** | **Licence — Legal & Statutory Compliance** | Hybrid rule engine covering **Central India** (MCA SPICe+, PAN/TAN, GST, Udyam MSME, DPIIT, DPDP Act 2023, FSSAI, WPC/ETA, EPFO) and **Karnataka State** (e-Karmika Shops Act, e-Prerana PT, BBMP Trade Licence, KSPCB), categorized into Mandatory / Conditional / Optional with 7-event filing calendar. |
| **4** | **Contracts — Indian Legal Document Vault** | Customizable templates drafted for the Indian Contract Act (1872) & Companies Act (2013): **Co-Founder Agreement** (4-yr vesting, 1-yr cliff), **Mutual NDA**, **IP Assignment Deed**, **Offer Letter**, and **Vendor Agreement**. |
| **5** | **Treasury — Cockpit & Runway Forecasting** | FastAPI + SQLite analytics engine separating accrual P&L from cleared cash movements, featuring **6-month damped Holt linear-trend runway forecasting**, burn-rate alerts, and interactive Recharts visualizations. |
| **6** | **Ledger — Multi-Tenant Transactions & CSV** | JWT + bcrypt authenticated multi-workspace ledger supporting manual revenue/expense logging and validated CSV bank/SaaS imports. |
| **7** | **Scale — P&L Reports & AI Advisors** | Exportable monthly P&L reports, deterministic metric-grounded **Ask Insights**, and a multilingual **24/7 AI Financial Assistant**. |

### ⚡ 1-Click Cross-Module Automation
Validating an idea in **Stage 1** automatically synchronizes `activeStartupContext` across the entire platform:
- Extracts your target **Karnataka district & industry activity** into Stage 3 (Legal & Licences).
- Pre-populates **DPR project cost & area type** into Stage 2 (Mudra & PMEGP Calculator).
- Auto-fills your **company name, jurisdiction & capital** into Stage 4 (Legal Document Vault).
- Surfaces **DPR capital allocations & break-even targets** inside Stage 5 (Treasury Cockpit).

---

## 🛠️ Tech Stack & Project Structure

```text
StartupSarthi/
├── frontend/                     # React 18 + Vite 5 + Recharts + Lucide UI
│   ├── src/
│   │   ├── App.jsx               # Main shell, 7-stage stepper & cross-module state sync
│   │   ├── components/           # IdeaValidatorTab, PitchDeckTab, DprReportTab,
│   │   │                         # SchemesMatcherTab, LegalComplianceTab, LegalVaultTab,
│   │   │                         # BudgetPlannerTab, FinancialAssistantTab, OverviewTab, etc.
│   │   ├── data/                 # complianceRules.js, schemes.js, legalTemplates.js
│   │   ├── i18n/                 # translations.js (English, Hindi, Kannada)
│   │   ├── services/             # aiService.js (Gemini 2.5 Flash structured JSON client)
│   │   └── utils/                # storage.js, format.js, weekGuide.js
├── backend/                      # Python FastAPI + SQLite + Deterministic Analytics Engine
│   ├── app/
│   │   ├── main.py               # Multi-tenant REST API endpoints
│   │   ├── finance_engine.py     # Cash-flow/accrual engine & damped Holt trend forecast
│   │   ├── auth.py               # JWT & bcrypt authentication
│   │   ├── db.py                 # SQLite schema & workspace isolation
│   │   ├── csv_service.py        # CSV ingestion & validation
│   │   └── ai_hook.py            # Grounded deterministic/LLM insight engine
│   └── tests/                    # Automated backend unit tests (unittest)
├── mobile/                       # React Native + Expo mobile cockpit sharing FastAPI backend
├── docs/                         # SRS, Architecture diagrams, DB & API contracts
├── phase-1-research-papers/      # Research foundations mapped to system design
└── sample-data/                  # Sample SaaS CSV dataset for ledger testing
```

---

## 🚀 Local Setup & Running Instructions

### Prerequisites
- **Node.js** v18+ and `npm`
- **Python** 3.10+ and `pip`
- **Google Gemini API Key** ([Google AI Studio](https://aistudio.google.com/app/apikey))

### 1. Start the FastAPI Backend (`http://127.0.0.1:8000`)

```powershell
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

> Interactive API docs are available at `http://localhost:8000/docs`.

### 2. Configure Frontend Environment & Start Web UI (`http://localhost:5173`)

Create `frontend/.env` (ignored by `.gitignore`):

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_GEMINI_MODEL=gemini-2.5-flash
```

Then install and run:

```powershell
cd frontend
npm install
npm run dev
```

Visit **`http://localhost:5173/`** in your browser. Vite automatically proxies `/api/*` requests to your FastAPI backend on port `8000`.

### 3. Run Automated Backend Tests

```powershell
python -m unittest discover -s backend/tests -v
```

### 4. Optional: Run Mobile Cockpit (Expo)

```powershell
cd mobile
npm install
npx expo start
```

---

## 🌐 Multilingual Support
Switch anytime between **English (`EN`)**, **हिन्दी (`हिं`)**, and **ಕನ್ನಡ (`ಕ`)** — both UI labels and AI-generated startup blueprints, DPR insights, and financial mentoring adapt to your chosen language.

---

## 👩‍💻 Author

**Nalina H M**  
🎓 Final Year B.E. Student | 🤖 AI & Machine Learning Enthusiast | 💻 Full-Stack Developer

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/nalina-h-m-37039837)
[![LeetCode](https://img.shields.io/badge/LeetCode-FFA116?style=for-the-badge&logo=leetcode&logoColor=black)](https://leetcode.com/u/NalinaHM)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/NalinaHM)
