"""Registration, login, and the "who am I" endpoint."""
from fastapi import APIRouter, Depends, HTTPException, status

from app.auth import create_access_token, hash_password, verify_password
from app.database import users
from app.dependencies import get_current_user, require_staff
from app.models.user import LoginRequest, StudentRegister, TokenResponse, UserPublic

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
def register(payload: StudentRegister):
    """Self-registration always creates a student. Staff accounts are created via the seed script only."""
    if users.find_one({"email": payload.email}):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "An account with this email already exists")

    user_doc = {
        "name": payload.name,
        "email": payload.email,
        "password_hash": hash_password(payload.password),
        "role": "student",
        "roll_number": payload.roll_number,
    }
    result = users.insert_one(user_doc)

    access_token = create_access_token({"user_id": str(result.inserted_id), "role": "student"})
    return TokenResponse(access_token=access_token, role="student", name=payload.name)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    user = users.find_one({"email": payload.email})
    if user is None or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")

    access_token = create_access_token({"user_id": str(user["_id"]), "role": user["role"]})
    return TokenResponse(access_token=access_token, role=user["role"], name=user["name"])


@router.get("/me", response_model=UserPublic)
def get_me(current_user: dict = Depends(get_current_user)):
    return UserPublic(
        id=current_user["_id"],
        name=current_user["name"],
        email=current_user["email"],
        role=current_user["role"],
        roll_number=current_user.get("roll_number"),
    )


@router.get("/staff-ping")
def staff_ping(current_user: dict = Depends(require_staff)):
    """Temporary staff-only route used to prove the role guard works before any real
    staff-only feature (menu management, etc.) exists. Remove once one does."""
    return {"ok": True}
