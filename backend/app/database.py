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


def ensure_indexes() -> None:
    """Create indexes used by common queries. Safe to call every startup (no-op if they already exist)."""
    users.create_index("email", unique=True)

    menu_items.create_index([("available_date", ASCENDING)])

    orders.create_index("token", unique=True)
