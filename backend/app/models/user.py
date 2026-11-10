"""Pydantic schemas for authentication and user data."""
from pydantic import BaseModel, EmailStr, Field


class StudentRegister(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)
    roll_number: str = Field(min_length=1, max_length=30)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    name: str


class UserPublic(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: str
    roll_number: str | None = None
    is_restricted: bool = False
    no_show_count: int = 0
