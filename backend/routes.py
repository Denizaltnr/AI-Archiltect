from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from database import get_db
from models import User, Scenario, Decision, SimulationResult
from schemas import (
    UserRegister, UserLogin, UserResponse, TokenResponse,
    ScenarioCreate, ScenarioResponse,
    SimulateRequest, SimulationResultResponse,
    DecisionResponse, HistoryEntry, CommunityStats,
)
from auth import hash_password, verify_password, create_access_token, get_current_user
from simulation import run_monte_carlo, calculate_risk_score
from ai_service import get_ai_projection

auth_router = APIRouter(prefix="/auth", tags=["auth"])
scenario_router = APIRouter(prefix="/scenarios", tags=["scenarios"])
simulate_router = APIRouter(prefix="/simulate", tags=["simulate"])
history_router = APIRouter(prefix="/history", tags=["history"])
community_router = APIRouter(prefix="/community", tags=["community"])


@auth_router.post("/register", response_model=TokenResponse)
def register(data: UserRegister, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    if db.query(User).filter(User.username == data.username).first():
        raise HTTPException(status_code=400, detail="Username already taken")

    user = User(
        username=data.username,
        email=data.email,
        password_hash=hash_password(data.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.username)
    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user),
    )


@auth_router.post("/login", response_model=TokenResponse)
def login(data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token(user.id, user.username)
    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user),
    )


@auth_router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)


@scenario_router.get("", response_model=List[ScenarioResponse])
def list_scenarios(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scenarios = db.query(Scenario).filter(Scenario.user_id == current_user.id).order_by(Scenario.created_at.desc()).all()
    return [ScenarioResponse.model_validate(s) for s in scenarios]


@scenario_router.post("", response_model=ScenarioResponse, status_code=201)
def create_scenario(
    data: ScenarioCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scenario = Scenario(
        user_id=current_user.id,
        title=data.title,
        description=data.description,
        category=data.category,
        initial_capital=data.initial_capital,
        initial_risk=data.initial_risk,
        parameters=data.parameters,
    )
    db.add(scenario)
    db.commit()
    db.refresh(scenario)
    return ScenarioResponse.model_validate(scenario)


@scenario_router.get("/{scenario_id}", response_model=ScenarioResponse)
def get_scenario(
    scenario_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scenario = db.query(Scenario).filter(
        Scenario.id == scenario_id,
        Scenario.user_id == current_user.id,
    ).first()
    if not scenario:
        raise HTTPException(status_code=404, detail="Scenario not found")
    return ScenarioResponse.model_validate(scenario)


PRESET_SCENARIOS = [
    {
        "title": "Tech Startup Investment",
        "description": "You have $100,000 to invest in an early-stage tech startup. The company is developing AI-powered healthcare diagnostics. The market is growing but competitive.",
        "category": "investment",
        "initial_capital": 100000,
        "initial_risk": 0.6,
    },
    {
        "title": "Real Estate Expansion",
        "description": "Your real estate portfolio is worth $500,000. You're considering expanding into a new market with high growth potential but uncertain regulations.",
        "category": "real_estate",
        "initial_capital": 500000,
        "initial_risk": 0.4,
    },
    {
        "title": "Business Pivot Decision",
        "description": "Your e-commerce business generates $200,000 annually. Market trends suggest pivoting to subscription model could increase revenue but requires significant upfront investment.",
        "category": "business",
        "initial_capital": 200000,
        "initial_risk": 0.5,
    },
    {
        "title": "Market Entry Strategy",
        "description": "Your company has $300,000 for international expansion. Two markets are available: a mature, stable market with lower returns, or an emerging market with high growth but higher risk.",
        "category": "strategy",
        "initial_capital": 300000,
        "initial_risk": 0.5,
    },
    {
        "title": "Product Launch Timing",
        "description": "You have a new product ready for launch with a $150,000 marketing budget. Launching now means first-mover advantage but incomplete features. Waiting 6 months means a polished product but competitors may enter.",
        "category": "product",
        "initial_capital": 150000,
        "initial_risk": 0.45,
    },
]


@scenario_router.get("/presets/list", response_model=List[dict])
def list_preset_scenarios():
    return PRESET_SCENARIOS


@simulate_router.post("", response_model=SimulationResultResponse)
async def run_simulation(
    data: SimulateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scenario = db.query(Scenario).filter(
        Scenario.id == data.scenario_id,
        Scenario.user_id == current_user.id,
    ).first()
    if not scenario:
        raise HTTPException(status_code=404, detail="Scenario not found")

    existing_decisions = db.query(Decision).filter(
        Decision.scenario_id == scenario.id,
    ).count()

    sim_result = run_monte_carlo(
        initial_capital=scenario.initial_capital,
        initial_risk=scenario.initial_risk,
        decision_text=data.decision_text,
        decision_type=data.decision_type,
    )

    decision = Decision(
        user_id=current_user.id,
        scenario_id=scenario.id,
        decision_text=data.decision_text,
        decision_type=data.decision_type,
        step_number=existing_decisions + 1,
        probability_weights=sim_result["probability_weights"],
    )
    db.add(decision)
    db.commit()
    db.refresh(decision)

    ai_result = await get_ai_projection(
        scenario_description=scenario.description,
        decision_text=data.decision_text,
        initial_capital=scenario.initial_capital,
        expected_value=sim_result["expected_value"],
        risk_index=sim_result["risk_index"],
        best_case=sim_result["best_case"],
        worst_case=sim_result["worst_case"],
        locale=data.locale,
    )

    result = SimulationResult(
        scenario_id=scenario.id,
        decision_id=decision.id,
        expected_value=sim_result["expected_value"],
        variance=sim_result["variance"],
        risk_index=sim_result["risk_index"],
        best_case=sim_result["best_case"],
        worst_case=sim_result["worst_case"],
        median_outcome=sim_result["median_outcome"],
        distribution=sim_result["distribution"],
        ai_projection=ai_result["projection"],
        ai_risk_explanation=ai_result["risk_explanation"],
        ai_advice=ai_result["advice"],
        monthly_projections=sim_result["monthly_projections"],
    )
    db.add(result)
    db.commit()
    db.refresh(result)

    return SimulationResultResponse.model_validate(result)


@history_router.get("", response_model=List[HistoryEntry])
def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    decisions = db.query(Decision).filter(
        Decision.user_id == current_user.id,
    ).order_by(Decision.created_at.desc()).limit(50).all()

    entries = []
    for d in decisions:
        sim = db.query(SimulationResult).filter(
            SimulationResult.decision_id == d.id,
        ).first()
        entries.append(HistoryEntry(
            decision=DecisionResponse.model_validate(d),
            simulation=SimulationResultResponse.model_validate(sim) if sim else None,
        ))
    return entries


@history_router.get("/scenario/{scenario_id}", response_model=List[HistoryEntry])
def get_scenario_history(
    scenario_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    decisions = db.query(Decision).filter(
        Decision.user_id == current_user.id,
        Decision.scenario_id == scenario_id,
    ).order_by(Decision.step_number.asc()).all()

    entries = []
    for d in decisions:
        sim = db.query(SimulationResult).filter(
            SimulationResult.decision_id == d.id,
        ).first()
        entries.append(HistoryEntry(
            decision=DecisionResponse.model_validate(d),
            simulation=SimulationResultResponse.model_validate(sim) if sim else None,
        ))
    return entries


@community_router.get("", response_model=CommunityStats)
def get_community_stats(db: Session = Depends(get_db)):
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_scenarios = db.query(func.count(Scenario.id)).scalar() or 0
    total_decisions = db.query(func.count(Decision.id)).scalar() or 0
    total_simulations = db.query(func.count(SimulationResult.id)).scalar() or 0

    avg_risk = db.query(func.avg(SimulationResult.risk_index)).scalar()
    avg_risk_index = float(avg_risk) if avg_risk else 0.0

    popular_cat = db.query(
        Scenario.category, func.count(Scenario.id).label("cnt")
    ).group_by(Scenario.category).order_by(func.count(Scenario.id).desc()).first()
    most_popular_category = popular_cat[0] if popular_cat else "general"

    recent = db.query(Decision).order_by(Decision.created_at.desc()).limit(5).all()
    recent_decisions = [
        {"decision_text": d.decision_text, "decision_type": d.decision_type}
        for d in recent
    ]

    return CommunityStats(
        total_users=total_users,
        total_scenarios=total_scenarios,
        total_decisions=total_decisions,
        total_simulations=total_simulations,
        avg_risk_index=round(avg_risk_index, 4),
        most_popular_category=most_popular_category,
        recent_decisions=recent_decisions,
    )
