"""Pydantic schemas for orders."""
from pydantic import BaseModel, Field


class OrderItemRequest(BaseModel):
    menu_item_id: str
    quantity: int = Field(gt=0, le=20)


class OrderCreate(BaseModel):
    items: list[OrderItemRequest] = Field(min_length=1)
    pickup_slot_id: str
