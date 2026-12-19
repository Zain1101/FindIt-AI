import os
import secrets
from pathlib import Path

from dotenv import load_dotenv


# Project directory
BASE_DIR = Path(__file__).resolve().parent

# Load environment variables
load_dotenv(BASE_DIR / ".env")


# MongoDB configuration
MONGODB_URI = os.getenv("MONGODB_URI", "").strip()
MONGODB_DB = os.getenv("MONGODB_DB", "findit_ai")


# Groq configuration
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv(
    "GROQ_MODEL",
    "llama-3.3-70b-versatile"
)


# Semantic search configuration
USE_EMBEDDINGS = os.getenv("USE_EMBEDDINGS", "0") == "1"


# Frontend configuration
FRONTEND_ORIGIN = os.getenv(
    "FRONTEND_ORIGIN",
    "http://localhost:3000"
)


# JWT configuration
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_HOURS = 8


def get_jwt_secret():

    secret = os.getenv("JWT_SECRET", "").strip()

    if secret:
        return secret

    secret_file = BASE_DIR / ".secret"

    if not secret_file.exists():
        secret_file.write_text(secrets.token_urlsafe(48))

    return secret_file.read_text().strip()


JWT_SECRET = get_jwt_secret()