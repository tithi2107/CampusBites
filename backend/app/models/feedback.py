"""Pydantic schemas for student feedback."""
from pydantic import BaseModel, Field


class FeedbackCreate(BaseModel):
    order_id: str
    rating: int = Field(ge=1, le=5)
    comment: str = Field(default="", max_length=500)
