from fastapi import APIRouter, HTTPException, status

from app.models.user import LoginRequest, StudentRegister, TokenResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
def register(payload: StudentRegister):
    raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED, "Registration not implemented yet")


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    raise HTTPException(status.HTTP_501_NOT_IMPLEMENTED, "Login not implemented yet")
