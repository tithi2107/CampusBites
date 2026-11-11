"""Staff-only endpoints for managing student no-show restrictions and the staff dashboard summary."""
from datetime import date as date_cls

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.database import orders, users
from app.dependencies import require_staff

router = APIRouter(prefix="/api/staff", tags=["staff"])


class RestrictionUpdate(BaseModel):
    is_restricted: bool


@router.patch("/students/{student_id}/restriction")
def set_restriction(student_id: str, payload: RestrictionUpdate, staff: dict = Depends(require_staff)):
    """
    Lift or (re-)apply a pre-ordering restriction for a student.

    Restrictions are applied automatically once a student's no_show_count reaches
    settings.no_show_restriction_threshold (see order_service.mark_not_picked_up).
    This endpoint lets staff manually review a student's history and remove the
    restriction (e.g. after speaking with the student), or reapply it if needed.
    """
    try:
        object_id = ObjectId(student_id)
    except InvalidId:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Student not found")

    result = users.update_one({"_id": object_id, "role": "student"}, {"$set": {"is_restricted": payload.is_restricted}})
    if result.matched_count == 0:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Student not found")
    return {"student_id": student_id, "is_restricted": payload.is_restricted}


@router.get("/dashboard-summary")
def dashboard_summary(staff: dict = Depends(require_staff)):
    today = date_cls.today().isoformat()
    today_orders = list(orders.find({"pickup_date": today}))

    return {
        "date": today,
        "total_orders_today": len(today_orders),
        "pending_orders": len([o for o in today_orders if o["status"] == "Order Confirmed"]),
        "preparing_orders": len([o for o in today_orders if o["status"] == "Preparing"]),
        "ready_orders": len([o for o in today_orders if o["status"] == "Ready for Pickup"]),
        "completed_orders": len([o for o in today_orders if o["status"] == "Picked Up"]),
        "sales_today": round(sum(o["total_amount"] for o in today_orders if o["status"] == "Picked Up"), 2),
    }
