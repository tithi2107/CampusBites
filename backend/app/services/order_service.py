"""
Core ordering business logic: placing orders.

IMPORTANT (documented limitation): this project does not use MongoDB multi-document
transactions, because those require a replica set, which is unnecessary setup for a
college project running a single local MongoDB instance. Instead we use conditional
atomic updates (e.g. "only decrement stock if enough is available") for each step, and
if a later step fails we compensate by reversing the earlier steps we already applied.
This is safe for the simple, low-concurrency usage this project targets, but it is not
a true all-or-nothing transaction under heavy concurrent load.
"""
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import HTTPException, status

from app.config import settings
from app.database import menu_items, orders, pickup_slots, users, wastage_records
from app.models.order import ORDER_STATUSES
from app.services.helpers import generate_token

ACTIVE_STATUSES = ["Order Confirmed", "Preparing", "Ready for Pickup"]

# Which status a given status is allowed to move to next.
VALID_TRANSITIONS = {
    "Order Confirmed": ["Preparing", "Cancelled", "Not Picked Up"],
    "Preparing": ["Ready for Pickup", "Not Picked Up"],
    "Ready for Pickup": ["Picked Up", "Not Picked Up"],
    "Picked Up": [],
    "Not Picked Up": [],
    "Cancelled": [],
}


def create_order(student: dict, items_payload: list, pickup_slot_id: str) -> dict:
    student_id = ObjectId(student["_id"])

    if student.get("is_restricted"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Your pre-ordering has been restricted due to repeated no-shows. Please contact canteen staff.")

    active_count = orders.count_documents({"student_id": student_id, "status": {"$in": ACTIVE_STATUSES}})
    if active_count >= settings.max_active_orders_per_student:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"You already have {active_count} active orders. Please complete or cancel one before placing another.",
        )

    try:
        slot_object_id = ObjectId(pickup_slot_id)
    except Exception:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid pickup slot")

    slot = pickup_slots.find_one({"_id": slot_object_id})
    if slot is None or not slot.get("is_active", True):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Selected pickup slot is not available")

    # Step 1: look up and validate every requested item from the database (never trust the frontend's price/name).
    order_items = []
    total_amount = 0.0
    for requested in items_payload:
        try:
            menu_item_object_id = ObjectId(requested.menu_item_id)
        except Exception:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid menu item")

        menu_item = menu_items.find_one({"_id": menu_item_object_id})
        if menu_item is None:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "One of the selected items no longer exists")
        if not menu_item.get("is_available", True):
            raise HTTPException(status.HTTP_400_BAD_REQUEST, f"{menu_item['name']} is sold out")
        if menu_item["available_quantity"] < requested.quantity:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Only {menu_item['available_quantity']} of {menu_item['name']} left")

        subtotal = menu_item["price"] * requested.quantity
        total_amount += subtotal
        order_items.append({
            "menu_item_id": str(menu_item_object_id),
            # Snapshot the name/price so this record stays meaningful even if staff edit the menu later.
            "name": menu_item["name"],
            "price": menu_item["price"],
            "quantity": requested.quantity,
            "subtotal": subtotal,
        })

    # Step 2: reserve the pickup slot capacity atomically (only succeeds if there's still room).
    slot_reserved = pickup_slots.update_one(
        {"_id": slot_object_id, "$expr": {"$lt": ["$reserved_count", "$max_capacity"]}},
        {"$inc": {"reserved_count": 1}},
    )
    if slot_reserved.modified_count == 0:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This pickup slot is full. Please choose another.")

    # Step 3: decrement stock for each item atomically. If any item fails (e.g. another
    # student just bought the last unit), roll back everything reserved so far.
    decremented_items = []
    try:
        for item in order_items:
            result = menu_items.update_one(
                {"_id": ObjectId(item["menu_item_id"]), "available_quantity": {"$gte": item["quantity"]}},
                {"$inc": {"available_quantity": -item["quantity"]}},
            )
            if result.modified_count == 0:
                raise HTTPException(status.HTTP_400_BAD_REQUEST, f"{item['name']} just went out of stock. Please update your cart.")
            decremented_items.append(item)
    except HTTPException:
        for item in decremented_items:
            menu_items.update_one({"_id": ObjectId(item["menu_item_id"])}, {"$inc": {"available_quantity": item["quantity"]}})
        pickup_slots.update_one({"_id": slot_object_id}, {"$inc": {"reserved_count": -1}})
        raise

    # Step 4: create the order record with a unique token (retry on the rare token collision).
    token = generate_token()
    order_doc = {
        "student_id": student_id,
        "student_name": student["name"],
        "items": order_items,
        "total_amount": round(total_amount, 2),
        "pickup_slot_id": slot_object_id,
        "pickup_date": slot["date"],
        "pickup_start_time": slot["start_time"],
        "pickup_end_time": slot["end_time"],
        "token": token,
        "status": "Order Confirmed",
        "created_at": datetime.now(timezone.utc),
    }
    try:
        result = orders.insert_one(order_doc)
    except Exception:
        order_doc["token"] = generate_token()
        result = orders.insert_one(order_doc)

    order_doc["_id"] = result.inserted_id
    return order_doc


def change_status(order: dict, new_status: str) -> None:
    current_status = order["status"]
    if new_status not in ORDER_STATUSES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Unknown order status")
    if new_status not in VALID_TRANSITIONS.get(current_status, []):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"Cannot move an order from '{current_status}' to '{new_status}'")

    if new_status == "Not Picked Up":
        mark_not_picked_up(order)
        return

    orders.update_one({"_id": order["_id"]}, {"$set": {"status": new_status}})


def mark_not_picked_up(order: dict) -> None:
    """
    Staff-only action once the pickup grace period has passed.

    Logic: the food was already prepared for this slot, so unlike a cancellation we do
    NOT restore the menu item stock (it was effectively used/wasted). Instead we log a
    wastage record per item with reason "Unclaimed order" so it shows up in the wastage
    report. We DO release the pickup slot's reserved capacity, since that pickup window
    is now over. We also increment the student's no-show count and auto-restrict them
    once it reaches the configured threshold.
    """
    pickup_slots.update_one({"_id": order["pickup_slot_id"]}, {"$inc": {"reserved_count": -1}})

    today = order["pickup_date"]
    for item in order["items"]:
        wastage_records.insert_one({
            "food_name": item["name"],
            "wasted_quantity": item["quantity"],
            "date": today,
            "reason": "Unclaimed order",
            "notes": f"Auto-logged from unclaimed order token {order['token']}",
            "created_at": datetime.now(timezone.utc),
        })

    orders.update_one({"_id": order["_id"]}, {"$set": {"status": "Not Picked Up"}})

    users.update_one({"_id": order["student_id"]}, {"$inc": {"no_show_count": 1}})
    student = users.find_one({"_id": order["student_id"]})
    if student and student.get("no_show_count", 0) >= settings.no_show_restriction_threshold:
        users.update_one({"_id": order["student_id"]}, {"$set": {"is_restricted": True}})


def cancel_order(order: dict) -> None:
    """Students may only cancel while the order is still 'Order Confirmed'. Releases the slot and stock."""
    if order["status"] != "Order Confirmed":
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This order can no longer be cancelled because preparation has started")

    _release_slot_and_restock(order)
    orders.update_one({"_id": order["_id"]}, {"$set": {"status": "Cancelled"}})


def _release_slot_and_restock(order: dict) -> None:
    pickup_slots.update_one({"_id": order["pickup_slot_id"]}, {"$inc": {"reserved_count": -1}})
    for item in order["items"]:
        menu_items.update_one({"_id": ObjectId(item["menu_item_id"])}, {"$inc": {"available_quantity": item["quantity"]}})
