import hashlib
import hmac
import secrets

from datetime import datetime, timedelta, timezone

import jwt

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

import database

from config import (
    JWT_SECRET,
    JWT_ALGORITHM,
    ACCESS_TOKEN_HOURS
)


bearer = HTTPBearer(auto_error=False)


# Hash user passwords
def hash_password(password, salt=None):

    salt = salt or secrets.token_hex(16)

    hashed_password = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode(),
        bytes.fromhex(salt),
        600_000
    ).hex()

    return salt + "$" + hashed_password


# Verify login password
def verify_password(password, stored_password):

    salt = stored_password.split("$")[0]

    calculated_hash = hash_password(password, salt)

    return hmac.compare_digest(
        calculated_hash,
        stored_password
    )


# Generate JWT access token
def create_access_token(user_id):

    expiration = datetime.now(timezone.utc) + timedelta(
        hours=ACCESS_TOKEN_HOURS
    )

    payload = {
        "sub": user_id,
        "exp": expiration
    }

    return jwt.encode(
        payload,
        JWT_SECRET,
        algorithm=JWT_ALGORITHM
    )


# Return safe user information
def public_user(user):

    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"]
    }


# Return authentication response
def create_session(user):

    return {
        "access_token": create_access_token(user["id"]),
        "token_type": "bearer",
        "user": public_user(user)
    }


# Identify the currently authenticated user
def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer)
):

    try:

        if credentials is None:
            raise ValueError()

        payload = jwt.decode(
            credentials.credentials,
            JWT_SECRET,
            algorithms=[JWT_ALGORITHM],
            options={"require": ["sub", "exp"]}
        )

        user_id = payload["sub"]

        user = database.store.get("users", user_id)

        if user is None:
            raise ValueError()

        return user

    except (jwt.PyJWTError, ValueError, KeyError):

        raise HTTPException(
            status_code=401,
            detail="Please sign in."
        )