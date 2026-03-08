from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    scenarios = relationship("Scenario", back_populates="user")
    decisions = relationship("Decision", back_populates="user")


class Scenario(Base):
    __tablename__ = "scenarios"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(100), default="general")
    initial_capital = Column(Float, default=100000.0)
    initial_risk = Column(Float, default=0.5)
    parameters = Column(JSON, default=dict)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="scenarios")
    decisions = relationship("Decision", back_populates="scenario")
    simulation_results = relationship("SimulationResult", back_populates="scenario")


class Decision(Base):
    __tablename__ = "decisions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    scenario_id = Column(Integer, ForeignKey("scenarios.id"), nullable=False)
    decision_text = Column(Text, nullable=False)
    decision_type = Column(String(100), default="strategic")
    step_number = Column(Integer, default=1)
    probability_weights = Column(JSON, default=dict)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="decisions")
    scenario = relationship("Scenario", back_populates="decisions")
    simulation_results = relationship("SimulationResult", back_populates="decision")


class SimulationResult(Base):
    __tablename__ = "simulation_results"

    id = Column(Integer, primary_key=True, index=True)
    scenario_id = Column(Integer, ForeignKey("scenarios.id"), nullable=False)
    decision_id = Column(Integer, ForeignKey("decisions.id"), nullable=False)
    expected_value = Column(Float, nullable=False)
    variance = Column(Float, nullable=False)
    risk_index = Column(Float, nullable=False)
    best_case = Column(Float, nullable=False)
    worst_case = Column(Float, nullable=False)
    median_outcome = Column(Float, nullable=False)
    distribution = Column(JSON, default=list)
    ai_projection = Column(Text, default="")
    ai_risk_explanation = Column(Text, default="")
    ai_advice = Column(Text, default="")
    monthly_projections = Column(JSON, default=list)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    scenario = relationship("Scenario", back_populates="simulation_results")
    decision = relationship("Decision", back_populates="simulation_results")
