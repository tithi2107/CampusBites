"""Pydantic schemas for pickup slots."""
from pydantic import BaseModel, Field


class PickupSlotCreate(BaseModel):
    date: str  # YYYY-MM-DD
    start_time: str  # HH:MM (24-hour)
    end_time: str  # HH:MM (24-hour)
    max_capacity: int = Field(gt=0)
    is_active: bool = True


class PickupSlotUpdate(BaseModel):
    start_time: str | None = None
    end_time: str | None = None
    max_capacity: int | None = Field(default=None, gt=0)
    is_active: bool | None = None


class PickupSlotPublic(BaseModel):
    id: str
    date: str
    start_time: str
    end_time: str
    max_capacity: int
    reserved_count: int
    is_active: bool
