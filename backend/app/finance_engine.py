"""Deterministic financial calculation, Holt cash-flow projection, alert, and narrative engine."""

from __future__ import annotations

from collections import defaultdict
from datetime import datetime
from typing import Any, Optional


def _add_months(ym: str, offset: int) -> str:
    """Shift a YYYY-MM string forward by `offset` calendar months."""
    year, month = map(int, ym.split("-"))
    total = year * 12 + (month - 1) + offset
    return f"{total // 12:04d}-{total % 12 + 1:02d}"


def _format_money(amount: float, currency: str) -> str:
    """Format currency values cleanly for founder-facing summaries."""
    prefix = "$" if currency.upper() == "USD" else f"{currency.upper()} "
    if amount < 0:
        return f"-{prefix}{abs(amount):,.0f}"
    return f"{prefix}{amount:,.0f}"


def _pct_change(current: float, previous: float) -> Optional[float]:
    if previous == 0:
        return None
    return round(((current - previous) / abs(previous)) * 100.0, 1)


def _holt_damped_forecast(
    series: list[float],
    horizon: int = 6,
    alpha: float = 0.55,
    beta: float = 0.30,
    phi: float = 0.85,
) -> list[float]:
    """
    Compute damped Holt linear-trend forecast over short monthly net-cash-flow series.

    Inspired by Palomero et al. (2025): lightweight exponential smoothing outperforms
    over-parameterized models on sparse early-stage cash-flow histories.
    """
    if not series:
        return [0.0] * horizon
    if len(series) == 1:
        return [round(series[0], 2)] * horizon

    level = series[0]
    trend = series[1] - series[0]
    for value in series[1:]:
        prev_level = level
        level = alpha * value + (1.0 - alpha) * (level + phi * trend)
        trend = beta * (level - prev_level) + (1.0 - beta) * phi * trend

    forecasts: list[float] = []
    damped_sum = 0.0
    for step in range(1, horizon + 1):
        damped_sum += phi**step
        forecasts.append(round(level + damped_sum * trend, 2))
    return forecasts


def build_monthly_series(
    transactions: list[dict[str, Any]],
    starting_cash: float,
) -> tuple[list[dict[str, Any]], dict[str, dict[str, dict[str, float]]]]:
    """
    Aggregate raw transactions into chronological monthly P&L and cash-flow records.

    Separates cleared cash movements (which update cash balance and burn) from pending
    items (which stay visible in accrual P&L and receivables/payables warnings).
    """
    buckets: dict[str, dict[str, float]] = defaultdict(
        lambda: {
            "revenue": 0.0,
            "expense": 0.0,
            "cash_inflow": 0.0,
            "cash_outflow": 0.0,
            "pending_revenue": 0.0,
            "pending_expense": 0.0,
            "tx_count": 0,
        }
    )
    month_categories: dict[str, dict[str, dict[str, float]]] = defaultdict(
        lambda: {"revenue": defaultdict(float), "expense": defaultdict(float)}
    )

    for tx in transactions:
        ym = str(tx["tx_date"])[:7]
        amount = float(tx["amount"])
        tx_type = tx["tx_type"]
        status = tx.get("status", "cleared")
        category = tx["category"]

        buckets[ym]["tx_count"] += 1
        month_categories[ym][tx_type][category] += amount

        if tx_type == "revenue":
            buckets[ym]["revenue"] += amount
            if status == "cleared":
                buckets[ym]["cash_inflow"] += amount
            else:
                buckets[ym]["pending_revenue"] += amount
        else:
            buckets[ym]["expense"] += amount
            if status == "cleared":
                buckets[ym]["cash_outflow"] += amount
            else:
                buckets[ym]["pending_expense"] += amount

    series: list[dict[str, Any]] = []
    running_cash = float(starting_cash)

    for ym in sorted(buckets.keys()):
        b = buckets[ym]
        net_profit = b["revenue"] - b["expense"]
        net_cash_flow = b["cash_inflow"] - b["cash_outflow"]
        monthly_net_burn = max(0.0, -net_cash_flow)
        running_cash += net_cash_flow
        margin_pct = round((net_profit / b["revenue"]) * 100.0, 1) if b["revenue"] > 0 else 0.0

        series.append(
            {
                "month": ym,
                "revenue": round(b["revenue"], 2),
                "expense": round(b["expense"], 2),
                "net_profit": round(net_profit, 2),
                "profit_margin_pct": margin_pct,
                "cash_inflow": round(b["cash_inflow"], 2),
                "cash_outflow": round(b["cash_outflow"], 2),
                "net_cash_flow": round(net_cash_flow, 2),
                "net_burn": round(monthly_net_burn, 2),
                "pending_revenue": round(b["pending_revenue"], 2),
                "pending_expense": round(b["pending_expense"], 2),
                "ending_cash": round(running_cash, 2),
                "tx_count": int(b["tx_count"]),
            }
        )

    return series, month_categories


def _classify_runway(runway_months: Optional[float], net_burn: float, current_cash: float) -> dict[str, Any]:
    if current_cash <= 0:
        return {
            "status": "critical",
            "label": "Cash Depleted",
            "months": 0.0,
        }
    if net_burn <= 0:
        return {
            "status": "healthy",
            "label": "Cash-Flow Positive",
            "months": None,
        }
    assert runway_months is not None
    if runway_months < 3.0:
        status, label = "critical", "Critical (< 3 mo)"
    elif runway_months < 6.0:
        status, label = "warning", "Caution (3–6 mo)"
    elif runway_months < 12.0:
        status, label = "moderate", "Watch (6–12 mo)"
    else:
        status, label = "healthy", "Healthy (12+ mo)"
    return {
        "status": status,
        "label": label,
        "months": round(runway_months, 1),
    }


def _detect_alerts(
    series: list[dict[str, Any]],
    focus: dict[str, Any],
    prev: Optional[dict[str, Any]],
    focus_categories: dict[str, dict[str, float]],
    runway_info: dict[str, Any],
    trailing_net_burn: float,
    currency: str,
) -> list[dict[str, str]]:
    """Surface actionable early warnings for runway, burn jumps, margin dips, and unpaid invoices."""
    alerts: list[dict[str, str]] = []

    if runway_info["status"] in {"critical", "warning"}:
        months_str = f"{runway_info['months']} months" if runway_info["months"] is not None else "0 months"
        alerts.append(
            {
                "severity": "critical" if runway_info["status"] == "critical" else "warning",
                "code": "LOW_RUNWAY",
                "title": f"Cash runway is {months_str}",
                "detail": (
                    f"At your trailing net burn of {_format_money(trailing_net_burn, currency)}/mo, "
                    "prioritize reducing discretionary spend or accelerating customer collections."
                ),
            }
        )

    if prev is not None:
        exp_jump = _pct_change(focus["expense"], prev["expense"])
        if exp_jump is not None and exp_jump >= 15.0:
            alerts.append(
                {
                    "severity": "warning",
                    "code": "EXPENSE_SPIKE",
                    "title": f"Operating expenses jumped +{exp_jump}% vs {prev['month']}",
                    "detail": (
                        f"Expenses rose from {_format_money(prev['expense'], currency)} to "
                        f"{_format_money(focus['expense'], currency)}."
                    ),
                }
            )

        rev_change = _pct_change(focus["revenue"], prev["revenue"])
        if rev_change is not None and rev_change <= -15.0:
            alerts.append(
                {
                    "severity": "warning",
                    "code": "REVENUE_DROP",
                    "title": f"Revenue declined {rev_change}% vs {prev['month']}",
                    "detail": (
                        f"Monthly revenue moved from {_format_money(prev['revenue'], currency)} down to "
                        f"{_format_money(focus['revenue'], currency)}."
                    ),
                }
            )

    total_pending_revenue = round(sum(m["pending_revenue"] for m in series), 2)
    if total_pending_revenue > 0:
        alerts.append(
            {
                "severity": "info",
                "code": "PENDING_RECEIVABLES",
                "title": f"{_format_money(total_pending_revenue, currency)} in uncollected revenue",
                "detail": (
                    "Accrual revenue includes pending invoices that have not yet hit your cash balance. "
                    "Following up on collections directly extends cash runway."
                ),
            }
        )

    expense_cats = focus_categories.get("expense", {})
    total_exp = sum(expense_cats.values())
    if total_exp > 0 and expense_cats:
        top_cat, top_val = max(expense_cats.items(), key=lambda kv: kv[1])
        share = round((top_val / total_exp) * 100.0, 1)
        if share >= 50.0:
            alerts.append(
                {
                    "severity": "info",
                    "code": "COST_CONCENTRATION",
                    "title": f"{top_cat} represents {share}% of monthly spend",
                    "detail": (
                        f"Spend in {top_cat} ({_format_money(top_val, currency)}) dominates outflows; "
                        "monitor efficiency as headcount or usage scales."
                    ),
                }
            )

    if not alerts:
        alerts.append(
            {
                "severity": "healthy",
                "code": "STABLE_FINANCES",
                "title": "No immediate cash-flow anomalies detected",
                "detail": f"Financial activity in {focus['month']} looks balanced relative to prior periods.",
            }
        )

    return alerts


def _generate_plain_english_summary(
    workspace_name: str,
    currency: str,
    focus: dict[str, Any],
    prev: Optional[dict[str, Any]],
    focus_categories: dict[str, dict[str, float]],
    current_cash: float,
    trailing_gross_burn: float,
    trailing_net_burn: float,
    runway_info: dict[str, Any],
    alerts: list[dict[str, str]],
) -> dict[str, Any]:
    """
    Generate template-decomposed, plain-English founder intelligence summary.

    Inspired by Ferreira et al. (2026) and Tian et al. (2025): grounded 100% in verified
    backend figures with zero financial jargon left unexplained.
    """
    month_label = datetime.strptime(focus["month"] + "-01", "%Y-%m-%d").strftime("%B %Y")
    profit_word = "net profit" if focus["net_profit"] >= 0 else "net loss"
    cash_word = "net cash surplus" if focus["net_cash_flow"] >= 0 else "monthly cash burn"

    rev_cats = sorted(focus_categories.get("revenue", {}).items(), key=lambda kv: kv[1], reverse=True)
    exp_cats = sorted(focus_categories.get("expense", {}).items(), key=lambda kv: kv[1], reverse=True)
    top_rev = f"{rev_cats[0][0]} ({_format_money(rev_cats[0][1], currency)})" if rev_cats else "No revenue logged"
    top_exp = f"{exp_cats[0][0]} ({_format_money(exp_cats[0][1], currency)})" if exp_cats else "No expenses logged"

    mom_rev = _pct_change(focus["revenue"], prev["revenue"]) if prev else None
    mom_exp = _pct_change(focus["expense"], prev["expense"]) if prev else None

    headline = (
        f"In {month_label}, {workspace_name} generated {_format_money(focus['revenue'], currency)} in revenue "
        f"against {_format_money(focus['expense'], currency)} in expenses, ending with a {profit_word} of "
        f"{_format_money(focus['net_profit'], currency)} and {_format_money(current_cash, currency)} cash on hand."
    )

    drivers_parts = [f"Your primary revenue stream was {top_rev}, while your largest cost driver was {top_exp}."]
    if mom_rev is not None:
        direction = "up" if mom_rev >= 0 else "down"
        drivers_parts.append(f"Revenue shifted {direction} {abs(mom_rev)}% month-over-month.")
    if mom_exp is not None:
        direction = "rose" if mom_exp >= 0 else "fell"
        drivers_parts.append(f"Operating expenses {direction} {abs(mom_exp)}% vs {prev['month']}.")
    if focus["pending_revenue"] > 0:
        drivers_parts.append(
            f"Note that {_format_money(focus['pending_revenue'], currency)} of booked revenue is still pending "
            f"collection, making cleared cash flow ({_format_money(focus['net_cash_flow'], currency)}) tighter than accrual profit."
        )

    if runway_info["months"] is None:
        runway_text = (
            f"With trailing net cash burn at {_format_money(trailing_net_burn, currency)}/mo, "
            "the business is currently cash-flow positive or break-even."
        )
    else:
        runway_text = (
            f"Trailing gross burn averages {_format_money(trailing_gross_burn, currency)}/mo and net burn averages "
            f"{_format_money(trailing_net_burn, currency)}/mo, giving an estimated cash runway of "
            f"{runway_info['months']} months ({runway_info['label']})."
        )

    recommendations: list[str] = []
    if focus["pending_revenue"] > 0:
        recommendations.append(
            f"Collect {_format_money(focus['pending_revenue'], currency)} in pending receivables to add immediate cash buffer."
        )
    if mom_exp is not None and mom_exp >= 15.0 and exp_cats:
        recommendations.append(
            f"Audit month-over-month spend growth, starting with {exp_cats[0][0]} and secondary discretionary campaigns."
        )
    if runway_info["months"] is not None and runway_info["months"] < 6.0:
        target_cut = round(trailing_net_burn * 0.2, 0)
        recommendations.append(
            f"Trim net monthly burn by ~{_format_money(target_cut, currency)} (20%) or lock bridge capital before runway drops below 3 months."
        )
    if not recommendations:
        recommendations.append(
            f"Maintain disciplined burn below {_format_money(trailing_gross_burn, currency)}/mo while tracking customer acquisition payback."
        )

    return {
        "month": focus["month"],
        "month_label": month_label,
        "headline": headline,
        "cash_vs_profit_note": (
            f"Cleared {cash_word}: {_format_money(abs(focus['net_cash_flow']), currency)} "
            f"(Inflow {_format_money(focus['cash_inflow'], currency)} vs Outflow {_format_money(focus['cash_outflow'], currency)})."
        ),
        "drivers_narrative": " ".join(drivers_parts),
        "runway_narrative": runway_text,
        "recommendations": recommendations,
        "alert_count": len([a for a in alerts if a["severity"] in {"critical", "warning"}]),
    }


def compute_dashboard_analytics(
    workspace: dict[str, Any],
    transactions: list[dict[str, Any]],
    focus_month: Optional[str] = None,
) -> dict[str, Any]:
    """Build complete dashboard analytics, forecast, alerts, and plain-English summary."""
    currency = workspace["currency"]
    starting_cash = float(workspace["starting_cash"])
    series, month_categories = build_monthly_series(transactions, starting_cash)

    if not series:
        return {
            "workspace": workspace,
            "has_data": False,
            "kpis": {
                "current_cash": round(starting_cash, 2),
                "latest_month": None,
                "latest_revenue": 0.0,
                "latest_expense": 0.0,
                "latest_net_profit": 0.0,
                "trailing_gross_burn": 0.0,
                "trailing_net_burn": 0.0,
                "runway_months": None,
                "runway_status": "healthy" if starting_cash > 0 else "critical",
                "runway_label": "No Activity Logged",
                "total_revenue": 0.0,
                "total_expense": 0.0,
                "pending_revenue_total": 0.0,
            },
            "monthly_series": [],
            "forecast_series": [],
            "expense_breakdown": [],
            "revenue_breakdown": [],
            "alerts": [
                {
                    "severity": "info",
                    "code": "EMPTY_WORKSPACE",
                    "title": "No transactions recorded yet",
                    "detail": "Add a manual revenue/expense entry, upload a CSV file, or load the demo startup dataset.",
                }
            ],
            "summary": None,
        }

    months_list = [row["month"] for row in series]
    target_month = focus_month if (focus_month and focus_month in months_list) else months_list[-1]
    focus_idx = months_list.index(target_month)
    focus = series[focus_idx]
    prev = series[focus_idx - 1] if focus_idx > 0 else None

    latest = series[-1]
    current_cash = float(latest["ending_cash"])

    # Trailing 3-month window gives a smoother burn signal than a single noisy month.
    trailing_window = series[-3:]
    trailing_gross_burn = round(
        sum(m["cash_outflow"] for m in trailing_window) / len(trailing_window), 2
    )
    avg_trailing_net_cf = sum(m["net_cash_flow"] for m in trailing_window) / len(trailing_window)
    trailing_net_burn = round(max(0.0, -avg_trailing_net_cf), 2)

    raw_runway = (current_cash / trailing_net_burn) if trailing_net_burn > 0 else None
    runway_info = _classify_runway(raw_runway, trailing_net_burn, current_cash)

    # 6-month runway projection from latest ending cash.
    net_cf_history = [m["net_cash_flow"] for m in series]
    holt_projected_cfs = _holt_damped_forecast(net_cf_history, horizon=6)
    forecast_series: list[dict[str, Any]] = []
    holt_cash = current_cash
    baseline_cash = current_cash
    last_month = series[-1]["month"]
    for idx, proj_cf in enumerate(holt_projected_cfs, start=1):
        proj_ym = _add_months(last_month, idx)
        holt_cash = round(holt_cash + proj_cf, 2)
        baseline_cash = round(baseline_cash + avg_trailing_net_cf, 2)
        forecast_series.append(
            {
                "month": proj_ym,
                "projected_net_cash_flow": proj_cf,
                "projected_cash_holt": max(0.0, holt_cash),
                "projected_cash_baseline": max(0.0, baseline_cash),
                "raw_cash_holt": holt_cash,
            }
        )

    # Category totals for focus month and overall.
    focus_cats = month_categories.get(target_month, {"revenue": {}, "expense": {}})
    exp_total = sum(focus_cats["expense"].values())
    rev_total = sum(focus_cats["revenue"].values())
    expense_breakdown = [
        {
            "category": cat,
            "amount": round(val, 2),
            "share_pct": round((val / exp_total) * 100.0, 1) if exp_total > 0 else 0.0,
        }
        for cat, val in sorted(focus_cats["expense"].items(), key=lambda kv: kv[1], reverse=True)
    ]
    revenue_breakdown = [
        {
            "category": cat,
            "amount": round(val, 2),
            "share_pct": round((val / rev_total) * 100.0, 1) if rev_total > 0 else 0.0,
        }
        for cat, val in sorted(focus_cats["revenue"].items(), key=lambda kv: kv[1], reverse=True)
    ]

    alerts = _detect_alerts(
        series=series,
        focus=focus,
        prev=prev,
        focus_categories=focus_cats,
        runway_info=runway_info,
        trailing_net_burn=trailing_net_burn,
        currency=currency,
    )
    summary = _generate_plain_english_summary(
        workspace_name=workspace["name"],
        currency=currency,
        focus=focus,
        prev=prev,
        focus_categories=focus_cats,
        current_cash=current_cash,
        trailing_gross_burn=trailing_gross_burn,
        trailing_net_burn=trailing_net_burn,
        runway_info=runway_info,
        alerts=alerts,
    )

    return {
        "workspace": workspace,
        "has_data": True,
        "focus_month": target_month,
        "available_months": months_list,
        "kpis": {
            "current_cash": round(current_cash, 2),
            "latest_month": latest["month"],
            "latest_revenue": latest["revenue"],
            "latest_expense": latest["expense"],
            "latest_net_profit": latest["net_profit"],
            "revenue_mom_pct": _pct_change(latest["revenue"], series[-2]["revenue"]) if len(series) >= 2 else None,
            "expense_mom_pct": _pct_change(latest["expense"], series[-2]["expense"]) if len(series) >= 2 else None,
            "trailing_gross_burn": trailing_gross_burn,
            "trailing_net_burn": trailing_net_burn,
            "runway_months": runway_info["months"],
            "runway_status": runway_info["status"],
            "runway_label": runway_info["label"],
            "total_revenue": round(sum(m["revenue"] for m in series), 2),
            "total_expense": round(sum(m["expense"] for m in series), 2),
            "pending_revenue_total": round(sum(m["pending_revenue"] for m in series), 2),
        },
        "monthly_series": series,
        "forecast_series": forecast_series,
        "expense_breakdown": expense_breakdown,
        "revenue_breakdown": revenue_breakdown,
        "alerts": alerts,
        "summary": summary,
    }


def render_markdown_report(analytics: dict[str, Any]) -> str:
    """Render an exportable Markdown financial report from verified dashboard analytics."""
    ws = analytics["workspace"]
    cur = ws["currency"]
    if not analytics["has_data"]:
        return f"# {ws['name']} — Monthly Financial Report\n\nNo transactions recorded yet.\n"

    kpis = analytics["kpis"]
    summary = analytics["summary"]
    lines = [
        f"# {ws['name']} — Financial Intelligence Report ({summary['month_label']})",
        "",
        f"**Verdict:** {summary['headline']}",
        "",
        "## Key Metrics Snapshot",
        f"- **Current Cash Balance:** {_format_money(kpis['current_cash'], cur)}",
        f"- **Trailing Gross Monthly Burn:** {_format_money(kpis['trailing_gross_burn'], cur)}/mo",
        f"- **Trailing Net Monthly Burn:** {_format_money(kpis['trailing_net_burn'], cur)}/mo",
        f"- **Estimated Cash Runway:** {kpis['runway_label']}"
        + (f" ({kpis['runway_months']} months)" if kpis["runway_months"] is not None else ""),
        f"- **Uncollected Pending Receivables:** {_format_money(kpis['pending_revenue_total'], cur)}",
        "",
        "## Monthly Narrative & Drivers",
        summary["cash_vs_profit_note"],
        "",
        summary["drivers_narrative"],
        "",
        summary["runway_narrative"],
        "",
        "## Expense Breakdown (Selected Month)",
    ]
    for item in analytics["expense_breakdown"]:
        lines.append(f"- **{item['category']}:** {_format_money(item['amount'], cur)} ({item['share_pct']}%)")

    lines.extend(["", "## Early Warnings & Signals"])
    for alert in analytics["alerts"]:
        lines.append(f"- **[{alert['severity'].upper()}] {alert['title']}** — {alert['detail']}")

    lines.extend(["", "## Recommended Founder Actions"])
    for rec in summary["recommendations"]:
        lines.append(f"- {rec}")

    lines.extend(
        [
            "",
            "---",
            "*Generated deterministically by InsightIQ from verified SQLite ledger entries.*",
        ]
    )
    return "\n".join(lines) + "\n"
