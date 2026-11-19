"""Optional Grounded AI Q&A and explanation hook backed strictly by verified JSON KPIs."""

from __future__ import annotations

import json
import os
from typing import Any

import httpx

from .finance_engine import _format_money


def get_ai_status() -> dict[str, Any]:
    """Report whether external/local LLM grounding is configured or running offline."""
    api_key = os.environ.get("INSIGHTIQ_LLM_API_KEY", "").strip()
    base_url = os.environ.get("INSIGHTIQ_LLM_BASE_URL", "https://api.openai.com/v1").strip()
    model = os.environ.get("INSIGHTIQ_LLM_MODEL", "gpt-4o-mini").strip()
    if api_key:
        return {"mode": "llm_grounded", "configured": True, "model": model, "base_url": base_url}
    return {"mode": "deterministic_grounded", "configured": False, "model": "rule-template-engine", "base_url": None}


def _answer_offline_deterministic(question: str, analytics: dict[str, Any]) -> dict[str, Any]:
    """Answer founder questions deterministically using verified analytics JSON only."""
    q = question.lower().strip()
    ws = analytics["workspace"]
    cur = ws["currency"]

    if not analytics["has_data"]:
        return {
            "mode": "deterministic_grounded",
            "answer": (
                f"{ws['name']} has no logged transactions yet. Starting cash is "
                f"{_format_money(ws['starting_cash'], cur)}. Upload a CSV or add manual entries to unlock KPI answers."
            ),
            "cited_metrics": {"starting_cash": ws["starting_cash"]},
        }

    kpis = analytics["kpis"]
    summary = analytics["summary"]
    series = analytics["monthly_series"]
    exp_breakdown = analytics["expense_breakdown"]

    if any(word in q for word in ("runway", "how long", "survive", "out of cash", "burn")):
        runway_str = (
            f"{kpis['runway_months']} months ({kpis['runway_label']})"
            if kpis["runway_months"] is not None
            else f"Break-even / Cash-Flow Positive ({kpis['runway_label']})"
        )
        cut_20 = round(kpis["trailing_net_burn"] * 0.2, 2)
        new_runway = (
            round(kpis["current_cash"] / (kpis["trailing_net_burn"] * 0.8), 1)
            if kpis["trailing_net_burn"] > 0
            else None
        )
        ext_note = (
            f" Cutting net burn by 20% ({_format_money(cut_20, cur)}/mo) would extend runway to ~{new_runway} months."
            if new_runway is not None
            else ""
        )
        answer = (
            f"Current cash balance is {_format_money(kpis['current_cash'], cur)}. "
            f"Trailing gross burn averages {_format_money(kpis['trailing_gross_burn'], cur)}/mo and "
            f"trailing net burn averages {_format_money(kpis['trailing_net_burn'], cur)}/mo, "
            f"giving an estimated runway of {runway_str}.{ext_note}"
        )
        return {
            "mode": "deterministic_grounded",
            "answer": answer,
            "cited_metrics": {
                "current_cash": kpis["current_cash"],
                "trailing_gross_burn": kpis["trailing_gross_burn"],
                "trailing_net_burn": kpis["trailing_net_burn"],
                "runway_months": kpis["runway_months"],
            },
        }

    if any(word in q for word in ("expense", "spend", "cost", "spike", "highest", "biggest")):
        top_three = ", ".join(
            f"{row['category']}: {_format_money(row['amount'], cur)} ({row['share_pct']}%)"
            for row in exp_breakdown[:3]
        )
        mom_note = (
            f" Total expenses changed {kpis['expense_mom_pct']:+.1f}% in the latest month."
            if kpis.get("expense_mom_pct") is not None
            else ""
        )
        answer = (
            f"In {summary['month_label']}, total expenses were {_format_money(kpis['latest_expense'], cur)}. "
            f"Top categories: {top_three}.{mom_note}"
        )
        return {
            "mode": "deterministic_grounded",
            "answer": answer,
            "cited_metrics": {
                "latest_expense": kpis["latest_expense"],
                "expense_mom_pct": kpis.get("expense_mom_pct"),
                "top_expense_categories": exp_breakdown[:3],
            },
        }

    if any(word in q for word in ("profit", "loss", "p&l", "margin", "revenue", "sales", "cash flow", "pending")):
        latest = series[-1]
        answer = (
            f"In {latest['month']}, {ws['name']} earned {_format_money(latest['revenue'], cur)} in revenue, "
            f"spent {_format_money(latest['expense'], cur)}, and recorded net profit/loss of "
            f"{_format_money(latest['net_profit'], cur)} ({latest['profit_margin_pct']}% margin). "
            f"Cleared net cash flow was {_format_money(latest['net_cash_flow'], cur)}, with "
            f"{_format_money(kpis['pending_revenue_total'], cur)} in uncollected pending revenue."
        )
        return {
            "mode": "deterministic_grounded",
            "answer": answer,
            "cited_metrics": {
                "latest_month": latest["month"],
                "revenue": latest["revenue"],
                "expense": latest["expense"],
                "net_profit": latest["net_profit"],
                "net_cash_flow": latest["net_cash_flow"],
                "pending_revenue_total": kpis["pending_revenue_total"],
            },
        }

    if any(word in q for word in ("recommend", "action", "improve", "reduce", "save", "extend", "what should")):
        recs = " | ".join(summary["recommendations"])
        answer = f"Top data-backed priorities for {summary['month_label']}: {recs}"
        return {
            "mode": "deterministic_grounded",
            "answer": answer,
            "cited_metrics": {
                "recommendations": summary["recommendations"],
                "alerts": analytics["alerts"],
            },
        }

    return {
        "mode": "deterministic_grounded",
        "answer": f"{summary['headline']} {summary['runway_narrative']} Key takeaway: {summary['recommendations'][0]}",
        "cited_metrics": {
            "current_cash": kpis["current_cash"],
            "latest_revenue": kpis["latest_revenue"],
            "latest_expense": kpis["latest_expense"],
            "trailing_net_burn": kpis["trailing_net_burn"],
            "runway_months": kpis["runway_months"],
        },
    }


def answer_grounded_question(question: str, analytics: dict[str, Any]) -> dict[str, Any]:
    """
    Answer a founder question using verified backend JSON KPIs.

    Falls back automatically to deterministic grounded templates if no LLM API key is set
    or if an external LLM call fails.
    """
    api_key = os.environ.get("INSIGHTIQ_LLM_API_KEY", "").strip()
    if not api_key:
        return _answer_offline_deterministic(question, analytics)

    base_url = os.environ.get("INSIGHTIQ_LLM_BASE_URL", "https://api.openai.com/v1").rstrip("/")
    model = os.environ.get("INSIGHTIQ_LLM_MODEL", "gpt-4o-mini")

    compact_snapshot = {
        "workspace": analytics["workspace"],
        "kpis": analytics["kpis"],
        "recent_months": analytics["monthly_series"][-4:],
        "forecast_next_3_months": analytics["forecast_series"][:3],
        "expense_breakdown": analytics["expense_breakdown"][:5],
        "alerts": analytics["alerts"],
    }
    system_prompt = (
        "You are InsightIQ, a financial intelligence assistant for early-stage founders. "
        "ONLY cite numbers present in the verified JSON snapshot provided below. "
        "Do NOT invent or extrapolate unprinted figures. Keep answers clear, jargon-free, and concise."
    )

    try:
        resp = httpx.post(
            f"{base_url}/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={
                "model": model,
                "temperature": 0.1,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {
                        "role": "user",
                        "content": f"Verified KPI JSON:\n{json.dumps(compact_snapshot)}\n\nFounder Question: {question}",
                    },
                ],
            },
            timeout=20.0,
        )
        resp.raise_for_status()
        content = resp.json()["choices"][0]["message"]["content"].strip()
        return {
            "mode": "llm_grounded",
            "model": model,
            "answer": content,
            "cited_metrics": compact_snapshot["kpis"],
        }
    except Exception as exc:
        fallback = _answer_offline_deterministic(question, analytics)
        fallback["fallback_reason"] = f"External LLM unavailable ({type(exc).__name__}); used deterministic engine."
        return fallback

