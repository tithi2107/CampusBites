"""Order placement, tracking, and status updates."""
from datetime import datetime
from zoneinfo import ZoneInfo

CANADA_TIMEZONE = ZoneInfo("America/Regina")

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.config import settings
from app.database import orders, users
from app.dependencies import get_current_user, require_staff, require_student
from app.models.order import OrderCreate, OrderStatusUpdate, TokenVerifyRequest
from app.services.helpers import serialize_doc
from app.services.order_service import cancel_order, change_status, create_order

router = APIRouter(prefix="/api/orders", tags=["orders"])


def _serialize_order(order: dict) -> dict:
    doc = serialize_doc(order)
    doc["student_id"] = str(doc["student_id"])
    doc["pickup_slot_id"] = str(doc["pickup_slot_id"])
    if isinstance(doc.get("created_at"), datetime):
        doc["created_at"] = doc["created_at"].isoformat()
    return doc


def _find_order_or_404(order_id: str) -> dict:
    try:
        order = orders.find_one({"_id": ObjectId(order_id)})
    except InvalidId:
        order = None
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Order not found")
    return order


@router.post("", status_code=status.HTTP_201_CREATED)
def place_order(payload: OrderCreate, student: dict = Depends(require_student)):
    order = create_order(student, payload.items, payload.pickup_slot_id)
    return _serialize_order(order)


@router.get("/my")
def list_my_orders(student: dict = Depends(require_student)):
    my_orders = orders.find({"student_id": ObjectId(student["_id"])}).sort("created_at", -1)
    return [_serialize_order(order) for order in my_orders]


@router.get("")
def list_all_orders(
    status_filter: str | None = Query(default=None, alias="status"),
    date: str | None = Query(default=None, description="Filter by pickup date YYYY-MM-DD"),
    staff: dict = Depends(require_staff),
):
    query: dict = {}
    if status_filter:
        query["status"] = status_filter
    if date:
        query["pickup_date"] = date
    all_orders = orders.find(query).sort([("pickup_date", 1), ("pickup_start_time", 1)])
    return [_serialize_order(order) for order in all_orders]


@router.get("/no-shows")
def list_no_shows(staff: dict = Depends(require_staff)):
    """Students with at least one no-show, most repeat offenders first."""
    repeat_students = users.find({"no_show_count": {"$gt": 0}, "role": "student"}).sort("no_show_count", -1)
    return [
        {
            "id": str(s["_id"]),
            "name": s["name"],
            "email": s["email"],
            "no_show_count": s.get("no_show_count", 0),
            "is_restricted": s.get("is_restricted", False),
        }
        for s in repeat_students
    ]


@router.post("/verify-token")
def verify_token(payload: TokenVerifyRequest, staff: dict = Depends(require_staff)):
    order = orders.find_one({"token": payload.token.strip().upper()})
    if order is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No order found with this token")
    return _serialize_order(order)


@router.get("/{order_id}")
def get_order(order_id: str, current_user: dict = Depends(get_current_user)):
    order = _find_order_or_404(order_id)
    # Students may only view their own orders; staff may view any order.
    if current_user["role"] == "student" and str(order["student_id"]) != current_user["_id"]:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You cannot view another student's order")
    return _serialize_order(order)


@router.post("/{order_id}/cancel")
def cancel(order_id: str, student: dict = Depends(require_student)):
    order = _find_order_or_404(order_id)
    if str(order["student_id"]) != student["_id"]:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "You cannot cancel another student's order")
    cancel_order(order)
    return _serialize_order(_find_order_or_404(order_id))


@router.patch("/{order_id}/status")
def update_status(order_id: str, payload: OrderStatusUpdate, staff: dict = Depends(require_staff)):
    order = _find_order_or_404(order_id)

    if payload.status == "Not Picked Up":
        _assert_grace_period_passed(order)

    change_status(order, payload.status)
    return _serialize_order(_find_order_or_404(order_id))


def _assert_grace_period_passed(order: dict) -> None:
    """Staff may only mark 'Not Picked Up' once the pickup window's grace period has elapsed."""
    pickup_end = datetime.strptime(
        f"{order['pickup_date']} {order['pickup_end_time']}", "%Y-%m-%d %H:%M"
    ).replace(tzinfo=CANADA_TIMEZONE)
    grace_deadline = pickup_end.timestamp() + settings.pickup_grace_period_minutes * 60
    if datetime.now(CANADA_TIMEZONE).timestamp() < grace_deadline:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"Cannot mark as not picked up until {settings.pickup_grace_period_minutes} minutes after the pickup window ends",
        )
