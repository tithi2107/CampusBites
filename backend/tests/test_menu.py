from tests.conftest import auth_headers

# NOTE: issue #5 ("sold-out items can be ordered") is really about order placement
# rejecting them at checkout, but that endpoint doesn't exist yet. For now this only
# checks that the menu API correctly reports an item as sold out; the actual checkout
# rejection gets its own test once order placement is built.


def test_menu_item_reports_unavailable_when_flagged(api_client, staff_user):
    headers = auth_headers(api_client, staff_user["email"])
    payload = {
        "name": "Sold Out Item", "description": "", "price": 20, "category": "Snacks",
        "available_quantity": 5, "is_available": False, "available_date": "2030-01-01",
    }
    created = api_client.post("/api/menu", json=payload, headers=headers).json()

    response = api_client.get(f"/api/menu/{created['id']}")
    assert response.status_code == 200
    assert response.json()["is_available"] is False


def test_menu_item_reports_zero_quantity_when_out_of_stock(api_client, staff_user):
    headers = auth_headers(api_client, staff_user["email"])
    payload = {
        "name": "Out Of Stock Item", "description": "", "price": 20, "category": "Snacks",
        "available_quantity": 0, "is_available": True, "available_date": "2030-01-01",
    }
    created = api_client.post("/api/menu", json=payload, headers=headers).json()

    response = api_client.get(f"/api/menu/{created['id']}")
    assert response.status_code == 200
    assert response.json()["available_quantity"] == 0


def test_inventory_rejects_negative_quantity(api_client, staff_user):
    headers = auth_headers(api_client, staff_user["email"])
    response = api_client.post("/api/inventory", json={
        "name": "Rice", "quantity": -5, "unit": "kg", "minimum_stock_level": 10,
    }, headers=headers)
    assert response.status_code == 422


def test_inventory_rejects_invalid_unit(api_client, staff_user):
    headers = auth_headers(api_client, staff_user["email"])
    response = api_client.post("/api/inventory", json={
        "name": "Rice", "quantity": 10, "unit": "", "minimum_stock_level": 10,
    }, headers=headers)
    assert response.status_code == 422
