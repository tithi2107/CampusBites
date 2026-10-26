"""Reusable FastAPI dependencies for authentication and role checks."""
from bson import ObjectId
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.auth import decode_access_token
from app.database import users

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")


def get_current_user(token: str = Depends(oauth2_scheme)) -> dict:
    """Decode the JWT, look up the user, and return their document (password hash removed)."""
    payload = decode_access_token(token)
    if payload is None or "user_id" not in payload:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired token")

    user = users.find_one({"_id": ObjectId(payload["user_id"])})
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "User no longer exists")

    user["_id"] = str(user["_id"])
    user.pop("password_hash", None)
    return user


def require_student(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user["role"] != "student":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Student access only")
    return current_user


def require_staff(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user["role"] != "staff":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Staff access only")
    return current_user
