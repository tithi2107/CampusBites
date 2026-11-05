"""Daily sales / completed-order records. Figures come from 'Picked Up' orders, since
payment happens in person at the canteen — these are order records, not verified
online payment transactions."""
from datetime import date as date_cls, datetime

from fastapi import APIRouter, Depends, Query

from app.database import orders
from app.dependencies import require_staff
from app.services.helpers import serialize_doc

router = APIRouter(prefix="/api/sales", tags=["sales"])


@router.get("/daily")
def daily_sales(date: str | None = Query(default=None), staff: dict = Depends(require_staff)):
    target_date = date or date_cls.today().isoformat()
    completed = list(orders.find({"pickup_date": target_date, "status": "Picked Up"}))

    item_totals: dict[str, dict] = {}
    for order in completed:
        for item in order["items"]:
            entry = item_totals.setdefault(item["name"], {"name": item["name"], "quantity_sold": 0, "amount": 0.0})
            entry["quantity_sold"] += item["quantity"]
            entry["amount"] += item["subtotal"]

    return {
        "date": target_date,
        "total_completed_orders": len(completed),
        "total_sales_amount": round(sum(o["total_amount"] for o in completed), 2),
        "items_sold": list(item_totals.values()),
    }


@router.get("/orders")
def order_sales_records(
    date: str | None = Query(default=None),
    staff: dict = Depends(require_staff),
):
    target_date = date or date_cls.today().isoformat()
    completed = orders.find({"pickup_date": target_date, "status": "Picked Up"}).sort("pickup_start_time", 1)

    records = []
    for order in completed:
        doc = serialize_doc(order)
        if isinstance(doc.get("created_at"), datetime):
            doc["created_at"] = doc["created_at"].isoformat()
        doc["student_id"] = str(doc["student_id"])
        doc["pickup_slot_id"] = str(doc["pickup_slot_id"])
        records.append(doc)
    return records
