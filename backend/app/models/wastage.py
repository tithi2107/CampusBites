"""Pydantic schemas for food wastage records."""
from pydantic import BaseModel, Field

WASTAGE_REASONS = ["Unclaimed order", "Over-preparation", "Expired food", "Damaged food", "Other"]


class WastageRecordCreate(BaseModel):
    food_name: str = Field(min_length=1, max_length=100)
    wasted_quantity: float = Field(gt=0)
    date: str  # YYYY-MM-DD
    reason: str
    notes: str = Field(default="", max_length=300)
