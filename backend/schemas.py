from typing import Literal

from pydantic import BaseModel, Field


# User registration schema
class RegisterRequest(BaseModel):

    name: str = Field(min_length=2, max_length=80)
    email: str = Field(max_length=254)
    password: str = Field(min_length=8, max_length=128)


# User login schema
class LoginRequest(BaseModel):

    email: str = Field(max_length=254)
    password: str = Field(max_length=128)


# Chatbot request schema
class ChatRequest(BaseModel):

    message: str = Field(min_length=2, max_length=500)


# Report status update schema
class StatusRequest(BaseModel):

    status: Literal["open", "resolved"]