def test_customer_can_create_ticket(client):
    # Register customer
    client.post(
        "/register",
        json={
            "name": "Ticket Customer",
            "email": "ticket@test.com",
            "password": "TestPassword123"
        }
    )

    # Login
    login_response = client.post(
        "/login",
        json={
            "email": "ticket@test.com",
            "password": "TestPassword123"
        }
    )

    token = login_response.json()["access_token"]

    # Create ticket
    response = client.post(
        "/tickets",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Test ticket",
            "description": "Testing ticket creation"
        }
    )

    assert response.status_code == 201
    assert response.json()["title"] == "Test ticket"
    assert response.json()["status"] == "open"