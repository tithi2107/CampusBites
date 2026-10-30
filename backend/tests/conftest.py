"""
Shared pytest fixtures. Tests run against a separate database
(canteen_food_saver_test) so they never touch real development data.
The env var must be set before 'app.database' is imported anywhere.
"""
import os

os.environ["DATABASE_NAME"] = "canteen_food_saver_test"

import pytest
from fastapi.testclient import TestClient

from app.auth import hash_password
from app.database import client, db, ensure_indexes, menu_items, pickup_slots, users
from app.main import app

TEST_DATE = "2030-01-01"


@pytest.fixture(autouse=True)
def clean_database():
    """Wipe every collection before each test so tests don't leak state into each other."""
    for name in db.list_collection_names():
        db[name].delete_many({})
    ensure_indexes()
    yield
    for name in db.list_collection_names():
        db[name].delete_many({})


@pytest.fixture(scope="session", autouse=True)
def close_client_after_tests():
    yield
    client.drop_database("canteen_food_saver_test")
    client.close()


@pytest.fixture
def api_client():
    return TestClient(app)


@pytest.fixture
def student_user():
    user_doc = {
        "name": "Test Student",
        "email": "student@test.com",
        "password_hash": hash_password("password123"),
        "role": "student",
        "roll_number": "T100",
    }
    result = users.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id
    return user_doc


@pytest.fixture
def staff_user():
    user_doc = {
        "name": "Test Staff",
        "email": "staff@test.com",
        "password_hash": hash_password("password123"),
        "role": "staff",
        "roll_number": None,
    }
    result = users.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id
    return user_doc


def auth_headers(api_client: TestClient, email: str, password: str = "password123") -> dict:
    response = api_client.post("/api/auth/login", json={"email": email, "password": password})
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def pickup_slot():
    slot_doc = {
        "date": TEST_DATE,
        "start_time": "12:00",
        "end_time": "12:15",
        "max_capacity": 2,
        "reserved_count": 0,
        "is_active": True,
    }
    result = pickup_slots.insert_one(slot_doc)
    slot_doc["_id"] = result.inserted_id
    return slot_doc


@pytest.fixture
def menu_item():
    item_doc = {
        "name": "Veg Sandwich",
        "description": "Tasty",
        "price": 40,
        "image_url": "",
        "category": "Snacks",
        "available_quantity": 5,
        "is_available": True,
        "available_date": TEST_DATE,
    }
    result = menu_items.insert_one(item_doc)
    item_doc["_id"] = result.inserted_id
    return item_doc
