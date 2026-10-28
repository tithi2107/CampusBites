"""Pydantic schemas for menu items."""
from pydantic import BaseModel, Field


class MenuItemCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: str = Field(default="", max_length=500)
    price: float = Field(gt=0)
    image_url: str = Field(default="")
    category: str = Field(min_length=2, max_length=50)
    available_quantity: int = Field(ge=0)
    is_available: bool = True
    available_date: str  # YYYY-MM-DD


class MenuItemUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    price: float | None = Field(default=None, gt=0)
    image_url: str | None = None
    category: str | None = None
    available_quantity: int | None = Field(default=None, ge=0)
    is_available: bool | None = None
    available_date: str | None = None
