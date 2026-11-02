from tests.conftest import auth_headers


def _place_order(api_client, headers, menu_item, pickup_slot, quantity=1):
    return api_client.post("/api/orders", json={
        "items": [{"menu_item_id": str(menu_item["_id"]), "quantity": quantity}],
        "pickup_slot_id": str(pickup_slot["_id"]),
    }, headers=headers)


def test_place_order_generates_unique_token_and_reduces_stock(api_client, student_user, menu_item, pickup_slot):
    headers = auth_headers(api_client, student_user["email"])
    response = _place_order(api_client, headers, menu_item, pickup_slot, quantity=2)
    assert response.status_code == 201
    body = response.json()
    assert body["token"].startswith("CF-")
    assert body["status"] == "Order Confirmed"
    assert body["total_amount"] == 80

    menu_response = api_client.get(f"/api/menu/{menu_item['_id']}")
    assert menu_response.json()["available_quantity"] == 3  # 5 - 2


def test_cannot_order_more_than_available_stock(api_client, student_user, menu_item, pickup_slot):
    headers = auth_headers(api_client, student_user["email"])
    response = _place_order(api_client, headers, menu_item, pickup_slot, quantity=10)  # menu_item has only 5 in stock
    assert response.status_code == 400


def test_pickup_slot_capacity_is_enforced(api_client, staff_user, menu_item, pickup_slot):
    # pickup_slot fixture has max_capacity=2
    for i in range(2):
        student_email = f"student{i}@test.com"
        api_client.post("/api/auth/register", json={
            "name": f"S{i}", "email": student_email, "password": "password123", "roll_number": f"T{i}",
        })
        headers = auth_headers(api_client, student_email)
        response = _place_order(api_client, headers, menu_item, pickup_slot)
        assert response.status_code == 201

    api_client.post("/api/auth/register", json={
        "name": "S3", "email": "student3@test.com", "password": "password123", "roll_number": "T3",
    })
    headers = auth_headers(api_client, "student3@test.com")
    response = _place_order(api_client, headers, menu_item, pickup_slot)
    assert response.status_code == 400


def test_invalid_status_transition_is_rejected(api_client, student_user, staff_user, menu_item, pickup_slot):
    student_headers = auth_headers(api_client, student_user["email"])
    staff_headers = auth_headers(api_client, staff_user["email"])
    order = _place_order(api_client, student_headers, menu_item, pickup_slot).json()

    # Cannot jump straight from Order Confirmed to Picked Up
    response = api_client.patch(f"/api/orders/{order['id']}/status", json={"status": "Picked Up"}, headers=staff_headers)
    assert response.status_code == 400


def test_student_cannot_view_another_students_order(api_client, student_user, menu_item, pickup_slot):
    headers = auth_headers(api_client, student_user["email"])
    order = _place_order(api_client, headers, menu_item, pickup_slot).json()

    api_client.post("/api/auth/register", json={
        "name": "Other", "email": "other@test.com", "password": "password123", "roll_number": "T9",
    })
    other_headers = auth_headers(api_client, "other@test.com")

    response = api_client.get(f"/api/orders/{order['id']}", headers=other_headers)
    assert response.status_code == 403


def test_verify_token_finds_order(api_client, student_user, staff_user, menu_item, pickup_slot):
    student_headers = auth_headers(api_client, student_user["email"])
    staff_headers = auth_headers(api_client, staff_user["email"])
    order = _place_order(api_client, student_headers, menu_item, pickup_slot).json()

    response = api_client.post("/api/orders/verify-token", json={"token": order["token"]}, headers=staff_headers)
    assert response.status_code == 200
    assert response.json()["id"] == order["id"]


def test_token_cannot_be_collected_twice(api_client, student_user, staff_user, menu_item, pickup_slot):
    student_headers = auth_headers(api_client, student_user["email"])
    staff_headers = auth_headers(api_client, staff_user["email"])
    order = _place_order(api_client, student_headers, menu_item, pickup_slot).json()
    order_id = order["id"]

    api_client.patch(f"/api/orders/{order_id}/status", json={"status": "Preparing"}, headers=staff_headers)
    api_client.patch(f"/api/orders/{order_id}/status", json={"status": "Ready for Pickup"}, headers=staff_headers)

    first = api_client.patch(f"/api/orders/{order_id}/status", json={"status": "Picked Up"}, headers=staff_headers)
    assert first.status_code == 200

    second = api_client.patch(f"/api/orders/{order_id}/status", json={"status": "Picked Up"}, headers=staff_headers)
    assert second.status_code == 400
