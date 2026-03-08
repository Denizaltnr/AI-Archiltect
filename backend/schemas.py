from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class ScenarioCreate(BaseModel):
    title: str
    description: str
    category: str = "general"
    initial_capital: float = 100000.0
    initial_risk: float = 0.5
    parameters: dict = {}


class ScenarioResponse(BaseModel):
    id: int
    user_id: int
    title: str
    description: str
    category: str
    initial_capital: float
    initial_risk: float
    parameters: dict
    created_at: datetime

    class Config:
        from_attributes = True


class DecisionCreate(BaseModel):
    scenario_id: int
    decision_text: str
    decision_type: str = "strategic"


class DecisionResponse(BaseModel):
    id: int
    user_id: int
    scenario_id: int
    decision_text: str
    decision_type: str
    step_number: int
    probability_weights: dict
    created_at: datetime

    class Config:
        from_attributes = True


class SimulateRequest(BaseModel):
    scenario_id: int
    decision_text: str
    decision_type: str = "strategic"
    locale: str = "en"


class SimulationResultResponse(BaseModel):
    id: int
    scenario_id: int
    decision_id: int
    expected_value: float
    variance: float
    risk_index: float
    best_case: float
    worst_case: float
    median_outcome: float
    distribution: list
    ai_projection: str
    ai_risk_explanation: str
    ai_advice: str
    monthly_projections: list
    created_at: datetime

    class Config:
        from_attributes = True


class HistoryEntry(BaseModel):
    decision: DecisionResponse
    simulation: Optional[SimulationResultResponse] = None


class CommunityStats(BaseModel):
    total_users: int
    total_scenarios: int
    total_decisions: int
    total_simulations: int
    avg_risk_index: float
    most_popular_category: str
    recent_decisions: list
