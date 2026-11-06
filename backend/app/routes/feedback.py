"""Student feedback on picked-up orders, and staff's view of it."""
from datetime import date, datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status

from app.database import feedback, orders
from app.dependencies import require_staff, require_student
from app.models.feedback import FeedbackCreate
from app.services.helpers import serialize_doc

router = APIRouter(prefix="/api/feedback", tags=["feedback"])


@router.post("", status_code=status.HTTP_201_CREATED)
def submit_feedback(payload: FeedbackCreate, student: dict = Depends(require_student)):
    try:
        order_object_id = ObjectId(payload.order_id)
    except Exception:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid order")

    order = orders.find_one({"_id": order_object_id})
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    if str(order["student_id"]) != student["_id"]:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You can only give feedback on your own order")
    if order["status"] != "Picked Up":
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "You can only give feedback after picking up your order")
    if feedback.find_one({"order_id": order_object_id}):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "You already submitted feedback for this order")

    doc = {
        "order_id": order_object_id,
        "student_id": ObjectId(student["_id"]),
        "rating": payload.rating,
        "comment": payload.comment,
        "date": date.today().isoformat(),
        "created_at": datetime.now(timezone.utc),
    }
    result = feedback.insert_one(doc)
    created = feedback.find_one({"_id": result.inserted_id})
    return _serialize(created)


@router.get("/my")
def my_feedback(student: dict = Depends(require_student)):
    records = feedback.find({"student_id": ObjectId(student["_id"])}).sort("created_at", -1)
    return [_serialize(record) for record in records]


@router.get("")
def all_feedback(staff: dict = Depends(require_staff)):
    records = list(feedback.find().sort("created_at", -1))
    serialized = [_serialize(record) for record in records]
    average_rating = round(sum(r["rating"] for r in serialized) / len(serialized), 2) if serialized else None
    return {"records": serialized, "average_rating": average_rating, "total_feedback": len(serialized)}


def _serialize(record: dict) -> dict:
    doc = serialize_doc(record)
    doc["order_id"] = str(doc["order_id"])
    doc["student_id"] = str(doc["student_id"])
    if isinstance(doc.get("created_at"), datetime):
        doc["created_at"] = doc["created_at"].isoformat()
    return doc
