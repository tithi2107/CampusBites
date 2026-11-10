"""Pydantic schemas for orders."""
from pydantic import BaseModel, Field

# Statuses, in their normal forward progression. "Cancelled" and "Not Picked Up"
# are terminal states reachable from the earlier statuses (see services/order_service.py).
ORDER_STATUSES = [
    "Order Confirmed",
    "Preparing",
    "Ready for Pickup",
    "Picked Up",
    "Not Picked Up",
    "Cancelled",
]


class OrderItemRequest(BaseModel):
    menu_item_id: str
    quantity: int = Field(gt=0, le=20)


class OrderCreate(BaseModel):
    items: list[OrderItemRequest] = Field(min_length=1)
    pickup_slot_id: str


class OrderStatusUpdate(BaseModel):
    status: str


class TokenVerifyRequest(BaseModel):
    token: str
