import uuid
import re

from fastapi import APIRouter, Depends, HTTPException

import database

from schemas import RegisterRequest, LoginRequest

from security import (
    hash_password,
    verify_password,
    create_session,
    public_user,
    get_current_user
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# Register new user
@router.post("/register", status_code=201)
def register(data: RegisterRequest):

    email = data.email.strip().lower()
    name = data.name.strip()

    if len(name) < 2:
        raise HTTPException(400, "Invalid name")

    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        raise HTTPException(400, "Invalid email")

    existing_user = database.store.by_email(email)

    if existing_user:
        raise HTTPException(409, "Email already registered")

    user = {
        "id": str(uuid.uuid4()),
        "name": name,
        "email": email,
        "password": hash_password(data.password)
    }

    try:
        database.store.insert("users", user)

    except ValueError:
        raise HTTPException(409, "Email already registered")

    return create_session(user)


# Login user
@router.post("/login")
def login(data: LoginRequest):

    email = data.email.strip().lower()

    user = database.store.by_email(email)

    if not user or not verify_password(
        data.password,
        user["password"]
    ):
        raise HTTPException(401, "Invalid email or password")

    return create_session(user)


# Get current user
@router.get("/me")
def get_profile(user=Depends(get_current_user)):

    return public_user(user)