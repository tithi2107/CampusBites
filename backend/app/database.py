"""MongoDB connection module."""
from pymongo import ASCENDING, MongoClient

from app.config import settings

client = MongoClient(settings.mongodb_uri)
db = client[settings.database_name]

users = db["users"]
menu_items = db["menu_items"]


def ensure_indexes() -> None:
    """Create indexes used by common queries. Safe to call every startup (no-op if they already exist)."""
    users.create_index("email", unique=True)

    menu_items.create_index([("available_date", ASCENDING)])
