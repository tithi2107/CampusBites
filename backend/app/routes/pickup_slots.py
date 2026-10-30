"""Pickup slot browsing (all users) and management (staff only)."""
from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.database import pickup_slots
from app.dependencies import require_staff
from app.models.pickup_slot import PickupSlotCreate, PickupSlotUpdate
from app.services.helpers import serialize_doc

router = APIRouter(prefix="/api/pickup-slots", tags=["pickup-slots"])


def _find_slot_or_404(slot_id: str) -> dict:
    try:
        slot = pickup_slots.find_one({"_id": ObjectId(slot_id)})
    except InvalidId:
        slot = None
    if slot is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Pickup slot not found")
    return slot


@router.get("")
def list_pickup_slots(date: str | None = Query(default=None), active_only: bool = Query(default=True)):
    query: dict = {}
    if date:
        query["date"] = date
    if active_only:
        query["is_active"] = True
    slots = pickup_slots.find(query).sort("start_time", 1)
    return [serialize_doc(slot) for slot in slots]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_pickup_slot(payload: PickupSlotCreate, staff: dict = Depends(require_staff)):
    doc = payload.model_dump()
    doc["reserved_count"] = 0
    result = pickup_slots.insert_one(doc)
    return serialize_doc(pickup_slots.find_one({"_id": result.inserted_id}))


@router.put("/{slot_id}")
def update_pickup_slot(slot_id: str, payload: PickupSlotUpdate, staff: dict = Depends(require_staff)):
    slot = _find_slot_or_404(slot_id)
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}

    if "max_capacity" in updates and updates["max_capacity"] < slot["reserved_count"]:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"Cannot set capacity below the {slot['reserved_count']} orders already reserved",
        )

    if updates:
        pickup_slots.update_one({"_id": ObjectId(slot_id)}, {"$set": updates})
    return serialize_doc(pickup_slots.find_one({"_id": ObjectId(slot_id)}))


@router.delete("/{slot_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_pickup_slot(slot_id: str, staff: dict = Depends(require_staff)):
    slot = _find_slot_or_404(slot_id)
    if slot["reserved_count"] > 0:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Cannot delete a slot that has reserved orders")
    pickup_slots.delete_one({"_id": ObjectId(slot_id)})
