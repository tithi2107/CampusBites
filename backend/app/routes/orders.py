"""Order placement."""
from datetime import datetime

from fastapi import APIRouter, Depends, status

from app.dependencies import require_student
from app.models.order import OrderCreate
from app.services.helpers import serialize_doc
from app.services.order_service import create_order

router = APIRouter(prefix="/api/orders", tags=["orders"])


def _serialize_order(order: dict) -> dict:
    doc = serialize_doc(order)
    doc["student_id"] = str(doc["student_id"])
    doc["pickup_slot_id"] = str(doc["pickup_slot_id"])
    if isinstance(doc.get("created_at"), datetime):
        doc["created_at"] = doc["created_at"].isoformat()
    return doc


@router.post("", status_code=status.HTTP_201_CREATED)
def place_order(payload: OrderCreate, student: dict = Depends(require_student)):
    order = create_order(student, payload.items, payload.pickup_slot_id)
    return _serialize_order(order)
