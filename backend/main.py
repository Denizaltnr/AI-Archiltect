from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routes import auth_router, scenario_router, simulate_router, history_router, community_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Decision Simulation Platform",
    description="Interactive AI-powered decision engine with Monte Carlo simulation",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(scenario_router)
app.include_router(simulate_router)
app.include_router(history_router)
app.include_router(community_router)


@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "AI Decision Simulation Platform"}
