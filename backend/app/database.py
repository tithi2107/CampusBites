from pymongo import MongoClient

from app.config import settings

client = MongoClient(settings.mongodb_uri)
db = client[settings.database_name]

users = db["users"]


def ensure_indexes() -> None:
    users.create_index("email", unique=True)
