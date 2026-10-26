from tests.conftest import auth_headers


def test_register_creates_student_account(api_client):
    response = api_client.post("/api/auth/register", json={
        "name": "New Student", "email": "new@test.com", "password": "password123", "roll_number": "T200",
    })
    assert response.status_code == 200
    assert response.json()["role"] == "student"


def test_register_rejects_duplicate_email(api_client):
    payload = {"name": "AB", "email": "dup@test.com", "password": "password123", "roll_number": "T1"}
    api_client.post("/api/auth/register", json=payload)
    response = api_client.post("/api/auth/register", json=payload)
    assert response.status_code == 400


def test_register_rejects_weak_password(api_client):
    response = api_client.post("/api/auth/register", json={
        "name": "New Student", "email": "weak@test.com", "password": "123", "roll_number": "T201",
    })
    assert response.status_code == 422


def test_login_with_wrong_password_fails(api_client, student_user):
    response = api_client.post("/api/auth/login", json={"email": student_user["email"], "password": "wrong"})
    assert response.status_code == 401


def test_login_with_correct_password_succeeds(api_client, student_user):
    response = api_client.post("/api/auth/login", json={"email": student_user["email"], "password": "password123"})
    assert response.status_code == 200
    assert "access_token" in response.json()


def test_me_returns_current_user(api_client, student_user):
    headers = auth_headers(api_client, student_user["email"])
    response = api_client.get("/api/auth/me", headers=headers)
    assert response.status_code == 200
    assert response.json()["email"] == student_user["email"]


def test_staff_only_route_rejects_unauthenticated_request(api_client):
    response = api_client.get("/api/auth/staff-ping")
    assert response.status_code == 401


def test_staff_only_route_rejects_student(api_client, student_user):
    headers = auth_headers(api_client, student_user["email"])
    response = api_client.get("/api/auth/staff-ping", headers=headers)
    assert response.status_code == 403


def test_staff_only_route_allows_staff(api_client, staff_user):
    headers = auth_headers(api_client, staff_user["email"])
    response = api_client.get("/api/auth/staff-ping", headers=headers)
    assert response.status_code == 200
