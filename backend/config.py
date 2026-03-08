import os

DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://localhost/ai_decision")
SESSION_SECRET = os.environ.get("SESSION_SECRET", "dev-secret-key-change-me")
MISTRAL_API_KEY = os.environ.get("MISTRAL_API_KEY", "")
AI_BASE_URL = os.environ.get("AI_BASE_URL", "https://api.mistral.ai/v1")
AI_MODEL = os.environ.get("AI_MODEL", "mistral-small-latest")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24
MONTE_CARLO_ITERATIONS = 1000
