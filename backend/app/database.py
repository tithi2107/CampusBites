"""MongoDB connection module."""
from pymongo import MongoClient

from app.config import settings

client = MongoClient(settings.mongodb_uri)
db = client[settings.database_name]

users = db["users"]


def ensure_indexes() -> None:
    """Create indexes used by common queries. Safe to call every startup (no-op if they already exist)."""
    users.create_index("email", unique=True)
