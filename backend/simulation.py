import numpy as np
from typing import Dict, List, Tuple
from config import MONTE_CARLO_ITERATIONS

DECISION_WEIGHT_MAP = {
    "aggressive_invest": {"growth_mean": 0.15, "growth_std": 0.25, "risk_mod": 0.3},
    "conservative_invest": {"growth_mean": 0.05, "growth_std": 0.08, "risk_mod": -0.1},
    "expand_market": {"growth_mean": 0.12, "growth_std": 0.20, "risk_mod": 0.2},
    "reduce_costs": {"growth_mean": 0.03, "growth_std": 0.05, "risk_mod": -0.15},
    "diversify": {"growth_mean": 0.08, "growth_std": 0.12, "risk_mod": -0.05},
    "leverage": {"growth_mean": 0.18, "growth_std": 0.30, "risk_mod": 0.4},
    "hold": {"growth_mean": 0.02, "growth_std": 0.03, "risk_mod": -0.2},
    "strategic": {"growth_mean": 0.10, "growth_std": 0.15, "risk_mod": 0.1},
}


def classify_decision(decision_text: str, decision_type: str) -> Dict:
    text_lower = decision_text.lower()
    if any(w in text_lower for w in ["aggressive", "risk", "bold", "gamble"]):
        return DECISION_WEIGHT_MAP["aggressive_invest"]
    elif any(w in text_lower for w in ["safe", "conservative", "careful", "stable"]):
        return DECISION_WEIGHT_MAP["conservative_invest"]
    elif any(w in text_lower for w in ["expand", "grow", "scale", "market"]):
        return DECISION_WEIGHT_MAP["expand_market"]
    elif any(w in text_lower for w in ["cut", "reduce", "save", "cost"]):
        return DECISION_WEIGHT_MAP["reduce_costs"]
    elif any(w in text_lower for w in ["diversify", "spread", "balance"]):
        return DECISION_WEIGHT_MAP["diversify"]
    elif any(w in text_lower for w in ["leverage", "borrow", "debt", "loan"]):
        return DECISION_WEIGHT_MAP["leverage"]
    elif any(w in text_lower for w in ["hold", "wait", "maintain", "status quo"]):
        return DECISION_WEIGHT_MAP["hold"]
    else:
        return DECISION_WEIGHT_MAP.get(decision_type, DECISION_WEIGHT_MAP["strategic"])


def run_monte_carlo(
    initial_capital: float,
    initial_risk: float,
    decision_text: str,
    decision_type: str,
    months: int = 6,
    iterations: int = MONTE_CARLO_ITERATIONS,
) -> Dict:
    weights = classify_decision(decision_text, decision_type)
    growth_mean = weights["growth_mean"]
    growth_std = weights["growth_std"]
    risk_modifier = weights["risk_mod"]

    monthly_mean = growth_mean / 12
    monthly_std = growth_std / np.sqrt(12)

    final_values = []
    all_paths = []

    for _ in range(iterations):
        value = initial_capital
        path = [value]
        for m in range(months):
            monthly_return = np.random.normal(monthly_mean, monthly_std)
            shock = np.random.uniform(-0.05, 0.05) * initial_risk
            value = value * (1 + monthly_return + shock)
            value = max(value, 0)
            path.append(round(value, 2))
        final_values.append(value)
        all_paths.append(path)

    final_values = np.array(final_values)
    expected_value = float(np.mean(final_values))
    variance = float(np.var(final_values))
    std_dev = float(np.std(final_values))
    best_case = float(np.percentile(final_values, 95))
    worst_case = float(np.percentile(final_values, 5))
    median_outcome = float(np.median(final_values))

    raw_risk = (std_dev / max(expected_value, 1)) + abs(risk_modifier)
    risk_index = float(min(max(raw_risk, 0), 1))

    percentiles = [10, 25, 50, 75, 90]
    monthly_projections = []
    for month in range(months + 1):
        month_values = [path[month] for path in all_paths]
        month_data = {
            "month": month,
            "mean": round(float(np.mean(month_values)), 2),
        }
        for p in percentiles:
            month_data[f"p{p}"] = round(float(np.percentile(month_values, p)), 2)
        monthly_projections.append(month_data)

    bucket_count = 20
    hist, bin_edges = np.histogram(final_values, bins=bucket_count)
    distribution = []
    for i in range(len(hist)):
        distribution.append({
            "range_start": round(float(bin_edges[i]), 2),
            "range_end": round(float(bin_edges[i + 1]), 2),
            "count": int(hist[i]),
            "percentage": round(float(hist[i] / iterations * 100), 2),
        })

    return {
        "expected_value": round(expected_value, 2),
        "variance": round(variance, 2),
        "risk_index": round(risk_index, 4),
        "best_case": round(best_case, 2),
        "worst_case": round(worst_case, 2),
        "median_outcome": round(median_outcome, 2),
        "distribution": distribution,
        "monthly_projections": monthly_projections,
        "probability_weights": weights,
    }


def calculate_risk_score(
    expected_value: float,
    variance: float,
    initial_capital: float,
    risk_index: float,
) -> Dict:
    roi = (expected_value - initial_capital) / max(initial_capital, 1)
    volatility = np.sqrt(variance) / max(expected_value, 1)

    if risk_index < 0.2:
        level = "Very Low"
        color = "#22c55e"
    elif risk_index < 0.4:
        level = "Low"
        color = "#84cc16"
    elif risk_index < 0.6:
        level = "Moderate"
        color = "#eab308"
    elif risk_index < 0.8:
        level = "High"
        color = "#f97316"
    else:
        level = "Very High"
        color = "#ef4444"

    return {
        "risk_index": round(risk_index, 4),
        "level": level,
        "color": color,
        "roi": round(roi * 100, 2),
        "volatility": round(volatility * 100, 2),
    }
