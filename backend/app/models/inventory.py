"""Pydantic schemas for inventory items."""
from pydantic import BaseModel, Field


class InventoryItemCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    quantity: float = Field(ge=0)
    unit: str = Field(min_length=1, max_length=20)  # e.g. kg, litre, piece
    minimum_stock_level: float = Field(ge=0)
    is_available: bool = True


class InventoryItemUpdate(BaseModel):
    quantity: float | None = Field(default=None, ge=0)
    unit: str | None = None
    minimum_stock_level: float | None = Field(default=None, ge=0)
    is_available: bool | None = None


class StockAddRequest(BaseModel):
    quantity_added: float = Field(gt=0)
