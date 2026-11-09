from tests.conftest import auth_headers


def _place_and_complete_order(api_client, student_headers, staff_headers, menu_item, pickup_slot):
    order = api_client.post("/api/orders", json={
        "items": [{"menu_item_id": str(menu_item["_id"]), "quantity": 1}],
        "pickup_slot_id": str(pickup_slot["_id"]),
    }, headers=student_headers).json()

    for next_status in ["Preparing", "Ready for Pickup", "Picked Up"]:
        api_client.patch(f"/api/orders/{order['id']}/status", json={"status": next_status}, headers=staff_headers)

    return order


def test_feedback_requires_picked_up_order(api_client, student_user, menu_item, pickup_slot):
    headers = auth_headers(api_client, student_user["email"])
    order = api_client.post("/api/orders", json={
        "items": [{"menu_item_id": str(menu_item["_id"]), "quantity": 1}],
        "pickup_slot_id": str(pickup_slot["_id"]),
    }, headers=headers).json()

    response = api_client.post("/api/feedback", json={"order_id": order["id"], "rating": 5}, headers=headers)
    assert response.status_code == 400


def test_feedback_can_be_submitted_after_pickup(api_client, student_user, staff_user, menu_item, pickup_slot):
    student_headers = auth_headers(api_client, student_user["email"])
    staff_headers = auth_headers(api_client, staff_user["email"])
    order = _place_and_complete_order(api_client, student_headers, staff_headers, menu_item, pickup_slot)

    response = api_client.post("/api/feedback", json={"order_id": order["id"], "rating": 4, "comment": "Good"}, headers=student_headers)
    assert response.status_code == 201


def test_duplicate_feedback_is_rejected(api_client, student_user, staff_user, menu_item, pickup_slot):
    student_headers = auth_headers(api_client, student_user["email"])
    staff_headers = auth_headers(api_client, staff_user["email"])
    order = _place_and_complete_order(api_client, student_headers, staff_headers, menu_item, pickup_slot)

    api_client.post("/api/feedback", json={"order_id": order["id"], "rating": 4}, headers=student_headers)
    response = api_client.post("/api/feedback", json={"order_id": order["id"], "rating": 5}, headers=student_headers)
    assert response.status_code == 400
