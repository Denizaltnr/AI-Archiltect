import httpx
import json
from typing import Dict
from config import MISTRAL_API_KEY, AI_BASE_URL, AI_MODEL

SYSTEM_PROMPT_EN = """You are an expert economic and strategic forecasting AI advisor. You analyze business decisions, financial scenarios, and strategic choices to provide data-driven projections and advice.

You always respond in valid JSON format with exactly these keys:
- "projection": A detailed 6-month projection paragraph (3-5 sentences)
- "risk_explanation": An explanation of the key risks and their likelihood (2-4 sentences)  
- "advice": Strategic advice with specific actionable steps (2-4 sentences)

Do not include any text outside the JSON object. Do not use markdown formatting."""

SYSTEM_PROMPT_TR = """Sen uzman bir ekonomik ve stratejik tahmin yapay zeka danışmanısın. İş kararlarını, finansal senaryoları ve stratejik seçimleri analiz ederek veriye dayalı projeksiyonlar ve tavsiyeler sunuyorsun.

Her zaman tam olarak şu anahtarlarla geçerli JSON formatında yanıt ver:
- "projection": Ayrıntılı bir 6 aylık projeksiyon paragrafı (3-5 cümle)
- "risk_explanation": Temel risklerin ve olasılıklarının açıklaması (2-4 cümle)
- "advice": Spesifik uygulanabilir adımlar içeren stratejik tavsiye (2-4 cümle)

Tüm yanıtını Türkçe yaz. JSON nesnesinin dışında herhangi bir metin ekleme. Markdown biçimlendirmesi kullanma."""

USER_PROMPT_TEMPLATE_EN = """Analyze this decision scenario and provide your expert assessment:

SCENARIO: {scenario_description}

DECISION MADE: {decision_text}

CURRENT METRICS:
- Initial Capital: ${initial_capital:,.2f}
- Expected Value After Decision: ${expected_value:,.2f}
- Risk Index: {risk_index:.2%}
- Best Case (95th percentile): ${best_case:,.2f}
- Worst Case (5th percentile): ${worst_case:,.2f}

Provide a 6-month projection, risk explanation, and strategic advice based on this decision and its simulated outcomes. Respond in JSON format only."""

USER_PROMPT_TEMPLATE_TR = """Bu karar senaryosunu analiz et ve uzman değerlendirmeni sun:

SENARYO: {scenario_description}

ALINAN KARAR: {decision_text}

MEVCUT METRİKLER:
- Başlangıç Sermayesi: ${initial_capital:,.2f}
- Karar Sonrası Beklenen Değer: ${expected_value:,.2f}
- Risk Endeksi: {risk_index:.2%}
- En İyi Durum (95. yüzdelik): ${best_case:,.2f}
- En Kötü Durum (5. yüzdelik): ${worst_case:,.2f}

Bu karar ve simüle edilmiş sonuçlarına dayanarak 6 aylık projeksiyon, risk açıklaması ve stratejik tavsiye sun. Tüm yanıtını Türkçe olarak yaz. Sadece JSON formatında yanıt ver."""


def build_prompt(
    scenario_description: str,
    decision_text: str,
    initial_capital: float,
    expected_value: float,
    risk_index: float,
    best_case: float,
    worst_case: float,
    locale: str = "en",
) -> str:
    template = USER_PROMPT_TEMPLATE_TR if locale == "tr" else USER_PROMPT_TEMPLATE_EN
    return template.format(
        scenario_description=scenario_description,
        decision_text=decision_text,
        initial_capital=initial_capital,
        expected_value=expected_value,
        risk_index=risk_index,
        best_case=best_case,
        worst_case=worst_case,
    )


def parse_ai_response(content: str) -> Dict:
    content = content.strip()
    if content.startswith("```json"):
        content = content[7:]
    if content.startswith("```"):
        content = content[3:]
    if content.endswith("```"):
        content = content[:-3]
    content = content.strip()

    try:
        data = json.loads(content)
        return {
            "projection": data.get("projection", ""),
            "risk_explanation": data.get("risk_explanation", ""),
            "advice": data.get("advice", ""),
        }
    except json.JSONDecodeError:
        return {
            "projection": content[:500] if content else "",
            "risk_explanation": "",
            "advice": "",
        }


async def get_ai_projection(
    scenario_description: str,
    decision_text: str,
    initial_capital: float,
    expected_value: float,
    risk_index: float,
    best_case: float,
    worst_case: float,
    locale: str = "en",
) -> Dict:
    if not MISTRAL_API_KEY:
        return generate_fallback_projection(
            scenario_description, decision_text, initial_capital,
            expected_value, risk_index, best_case, worst_case, locale,
        )

    system_prompt = SYSTEM_PROMPT_TR if locale == "tr" else SYSTEM_PROMPT_EN
    user_message = build_prompt(
        scenario_description, decision_text, initial_capital,
        expected_value, risk_index, best_case, worst_case, locale,
    )

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{AI_BASE_URL}/chat/completions",
                headers={
                    "Authorization": f"Bearer {MISTRAL_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": AI_MODEL,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_message},
                    ],
                    "temperature": 0.7,
                    "max_tokens": 1000,
                },
            )
            response.raise_for_status()
            data = response.json()
            content = data["choices"][0]["message"]["content"]
            return parse_ai_response(content)
    except Exception:
        return generate_fallback_projection(
            scenario_description, decision_text, initial_capital,
            expected_value, risk_index, best_case, worst_case, locale,
        )


def generate_fallback_projection(
    scenario_description: str,
    decision_text: str,
    initial_capital: float,
    expected_value: float,
    risk_index: float,
    best_case: float,
    worst_case: float,
    locale: str = "en",
) -> Dict:
    roi = ((expected_value - initial_capital) / initial_capital) * 100
    spread = best_case - worst_case

    if locale == "tr":
        return _generate_turkish_fallback(
            decision_text, initial_capital, expected_value,
            risk_index, best_case, worst_case, roi, spread,
        )

    return _generate_english_fallback(
        decision_text, initial_capital, expected_value,
        risk_index, best_case, worst_case, roi, spread,
    )


def _generate_english_fallback(
    decision_text: str,
    initial_capital: float,
    expected_value: float,
    risk_index: float,
    best_case: float,
    worst_case: float,
    roi: float,
    spread: float,
) -> Dict:
    if roi > 10:
        outlook = "positive"
        trend = "upward"
    elif roi > 0:
        outlook = "cautiously optimistic"
        trend = "slightly upward"
    elif roi > -5:
        outlook = "neutral"
        trend = "flat"
    else:
        outlook = "concerning"
        trend = "downward"

    if risk_index < 0.3:
        risk_level = "low"
    elif risk_index < 0.6:
        risk_level = "moderate"
    else:
        risk_level = "elevated"

    projection = (
        f"Based on the Monte Carlo simulation of your decision to '{decision_text}', "
        f"the 6-month outlook appears {outlook} with an expected {trend} trend. "
        f"Your portfolio is projected to reach ${expected_value:,.2f} from an initial ${initial_capital:,.2f}, "
        f"representing a {roi:+.1f}% return. The simulation range spans from "
        f"${worst_case:,.2f} (5th percentile) to ${best_case:,.2f} (95th percentile)."
    )

    risk_explanation = (
        f"The current risk index of {risk_index:.1%} indicates a {risk_level} risk profile. "
        f"The outcome spread of ${spread:,.2f} between best and worst case scenarios "
        f"reflects the uncertainty inherent in this decision. "
        f"Market volatility and external factors could shift outcomes within this range."
    )

    advice = (
        f"Given the {outlook} outlook, consider monitoring key metrics monthly and "
        f"setting stop-loss thresholds at the 10th percentile mark. "
        f"Diversification strategies could help reduce the variance in outcomes. "
        f"Review and adjust your position as new market data becomes available."
    )

    return {
        "projection": projection,
        "risk_explanation": risk_explanation,
        "advice": advice,
    }


def _generate_turkish_fallback(
    decision_text: str,
    initial_capital: float,
    expected_value: float,
    risk_index: float,
    best_case: float,
    worst_case: float,
    roi: float,
    spread: float,
) -> Dict:
    if roi > 10:
        outlook = "olumlu"
        trend = "yukarı yönlü"
    elif roi > 0:
        outlook = "temkinli iyimser"
        trend = "hafif yukarı yönlü"
    elif roi > -5:
        outlook = "nötr"
        trend = "yatay"
    else:
        outlook = "endişe verici"
        trend = "aşağı yönlü"

    if risk_index < 0.3:
        risk_level = "düşük"
    elif risk_index < 0.6:
        risk_level = "orta"
    else:
        risk_level = "yüksek"

    projection = (
        f"'{decision_text}' kararınızın Monte Carlo simülasyonuna göre, "
        f"6 aylık görünüm {outlook} olup beklenen {trend} bir eğilim göstermektedir. "
        f"Portföyünüzün başlangıçtaki ${initial_capital:,.2f} değerinden ${expected_value:,.2f} değerine ulaşması öngörülmektedir; "
        f"bu da %{roi:+.1f} getiri anlamına gelmektedir. Simülasyon aralığı "
        f"${worst_case:,.2f} (5. yüzdelik) ile ${best_case:,.2f} (95. yüzdelik) arasında uzanmaktadır."
    )

    risk_explanation = (
        f"Mevcut risk endeksi %{risk_index:.1%} olup {risk_level} bir risk profiline işaret etmektedir. "
        f"En iyi ve en kötü durum senaryoları arasındaki ${spread:,.2f} fark, "
        f"bu karara özgü belirsizliği yansıtmaktadır. "
        f"Piyasa oynaklığı ve dış faktörler sonuçları bu aralık içinde değiştirebilir."
    )

    advice = (
        f"{outlook.capitalize()} görünüm göz önüne alındığında, temel metrikleri aylık olarak takip etmeyi "
        f"ve 10. yüzdelik dilimde zarar durdurma eşikleri belirlemeyi düşünün. "
        f"Çeşitlendirme stratejileri sonuçlardaki varyansı azaltmaya yardımcı olabilir. "
        f"Yeni piyasa verileri ortaya çıktıkça pozisyonunuzu gözden geçirin ve ayarlayın."
    )

    return {
        "projection": projection,
        "risk_explanation": risk_explanation,
        "advice": advice,
    }
