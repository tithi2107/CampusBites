"""Staff-only view of alerts raised by the inventory manager's Observer pattern."""
from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, status

from app.database import notifications
from app.dependencies import require_staff
from app.services.helpers import serialize_doc

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


def _serialize_notification(doc: dict) -> dict:
    out = serialize_doc(doc)
    out["inventory_item_id"] = str(out["inventory_item_id"])
    return out


@router.get("")
def list_notifications(staff: dict = Depends(require_staff)):
    docs = notifications.find().sort("created_at", -1)
    return [_serialize_notification(doc) for doc in docs]


@router.patch("/{notification_id}/read")
def mark_as_read(notification_id: str, staff: dict = Depends(require_staff)):
    try:
        object_id = ObjectId(notification_id)
    except InvalidId:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Notification not found")

    result = notifications.update_one({"_id": object_id}, {"$set": {"is_read": True}})
    if result.matched_count == 0:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Notification not found")
    return _serialize_notification(notifications.find_one({"_id": object_id}))
