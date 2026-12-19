from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import config
import database

from routes import auth, reports, chat


# Initialize FastAPI application
app = FastAPI(
    title="FindIt AI API",
    version="1.0.0"
)


# Allow requests from the Next.js frontend
app.add_middleware(

    CORSMiddleware,

    allow_origins=[
        config.FRONTEND_ORIGIN
    ],

    allow_methods=["*"],

    allow_headers=["*"]
)


# Register application routers
app.include_router(auth.router)
app.include_router(reports.router)
app.include_router(chat.router)


# Root endpoint
@app.get("/")
def home():

    return {
        "name": "FindIt AI",
        "docs": "/docs"
    }


# Check backend service status
@app.get("/health")
def health_check():

    return {
        "status": "ok",
        "storage": database.store.mode,
        "groq_configured": bool(config.GROQ_API_KEY)
    }