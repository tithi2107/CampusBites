"""
Verifies the inventory manager's Observer + Simple Factory wiring: updating an
item's stock to/below its minimum raises a low-stock notification, and staff
can list and mark it as read.
"""
from tests.conftest import auth_headers

from app.database import notifications


def _create_item(api_client, headers, quantity=10, minimum_stock_level=5):
    response = api_client.post(
        "/api/inventory",
        json={
            "name": "Rice",
            "quantity": quantity,
            "unit": "kg",
            "minimum_stock_level": minimum_stock_level,
            "is_available": True,
        },
        headers=headers,
    )
    assert response.status_code == 201
    return response.json()


def test_create_item_already_low_raises_notification(api_client, staff_user):
    headers = auth_headers(api_client, staff_user["email"])
    _create_item(api_client, headers, quantity=3, minimum_stock_level=5)

    docs = list(notifications.find())
    assert len(docs) == 1
    assert docs[0]["type"] == "low_stock"
    assert "Rice" in docs[0]["message"]
    assert docs[0]["is_read"] is False


def test_update_above_minimum_raises_no_notification(api_client, staff_user):
    headers = auth_headers(api_client, staff_user["email"])
    item = _create_item(api_client, headers, quantity=10, minimum_stock_level=5)
    assert notifications.count_documents({}) == 0

    response = api_client.put(f"/api/inventory/{item['id']}", json={"quantity": 8}, headers=headers)
    assert response.status_code == 200
    assert notifications.count_documents({}) == 0


def test_update_dropping_to_minimum_raises_notification(api_client, staff_user):
    headers = auth_headers(api_client, staff_user["email"])
    item = _create_item(api_client, headers, quantity=10, minimum_stock_level=5)

    response = api_client.put(f"/api/inventory/{item['id']}", json={"quantity": 5}, headers=headers)
    assert response.status_code == 200
    assert response.json()["is_low_stock"] is True
    assert notifications.count_documents({}) == 1


def test_list_and_mark_notification_as_read(api_client, staff_user):
    headers = auth_headers(api_client, staff_user["email"])
    _create_item(api_client, headers, quantity=1, minimum_stock_level=5)

    list_response = api_client.get("/api/notifications", headers=headers)
    assert list_response.status_code == 200
    items = list_response.json()
    assert len(items) == 1
    assert items[0]["is_read"] is False
    notification_id = items[0]["id"]

    read_response = api_client.patch(f"/api/notifications/{notification_id}/read", headers=headers)
    assert read_response.status_code == 200
    assert read_response.json()["is_read"] is True
