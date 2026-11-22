"""MongoDB connection module."""
from pymongo import ASCENDING, MongoClient

from app.config import settings

client = MongoClient(settings.mongodb_uri)
db = client[settings.database_name]

users = db["users"]
menu_items = db["menu_items"]
orders = db["orders"]
# Order documents snapshot item name/price/quantity at order time (not just a menu_item_id
# reference), so a later price or menu change never rewrites the history of a past order.
# Fields: student_id, items (list of {menu_item_id, name, price, quantity}), total_price,
# pickup_slot_id, token (unique, used at the pickup counter), status, created_at.
pickup_slots = db["pickup_slots"]
# Fields: date, start_time, end_time, max_capacity, reserved_count (incremented atomically
# on order placement so two students can't both grab the last spot), is_active.
inventory_items = db["inventory_items"]
# Raw ingredient stock, tracked separately from menu item availability (no automatic
# recipe-to-ingredient deduction). Fields: name, quantity, unit, minimum_stock_level,
# is_available, last_updated.
stock_transactions = db["stock_transactions"]
# A log entry per stock addition (e.g. a delivery). Fields: inventory_item_id,
# quantity_added, recorded_by, created_at.
wastage_records = db["wastage_records"]
# Fields: food_name, wasted_quantity, date, reason, notes, created_at. Entries come from
# manual staff logging or are auto-logged when an order goes unclaimed (see no-show handling).
feedback = db["feedback"]
# One per order (unique on order_id), submitted only after pickup. Fields: order_id,
# student_id, rating, comment, created_at.
notifications = db["notifications"]
# Low-stock alerts raised by the inventory manager's Observer pattern (see
# app/patterns/observer.py). Fields: type, message, inventory_item_id, is_read, created_at.


def ensure_indexes() -> None:
    """Create indexes used by common queries. Safe to call every startup (no-op if they already exist)."""
    users.create_index("email", unique=True)

    menu_items.create_index([("available_date", ASCENDING)])

    orders.create_index("token", unique=True)
    orders.create_index("student_id")
    orders.create_index("status")
    orders.create_index("created_at")

    pickup_slots.create_index([("date", ASCENDING), ("start_time", ASCENDING)])

    inventory_items.create_index("name")

    wastage_records.create_index("date")

    feedback.create_index("order_id", unique=True)

    notifications.create_index("created_at")
