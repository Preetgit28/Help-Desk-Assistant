def test_customer_cannot_access_admin_users(client):
    # Register customer
    client.post(
        "/register",
        json={
            "name": "Normal Customer",
            "email": "normal@test.com",
            "password": "TestPassword123"
        }
    )

    # Login
    login_response = client.post(
        "/login",
        json={
            "email": "normal@test.com",
            "password": "TestPassword123"
        }
    )

    token = login_response.json()["access_token"]

    # Try to access admin-only API
    response = client.get(
        "/admin/users",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert response.status_code == 403

def test_customer_cannot_update_ticket(client):
    # Register customer
    client.post(
        "/register",
        json={
            "name": "Update Customer",
            "email": "update@test.com",
            "password": "TestPassword123"
        }
    )

    # Login
    login_response = client.post(
        "/login",
        json={
            "email": "update@test.com",
            "password": "TestPassword123"
        }
    )

    token = login_response.json()["access_token"]

    # Create ticket
    create_response = client.post(
        "/tickets",
        headers={"Authorization": f"Bearer {token}"},
        json={
            "title": "Original title",
            "description": "Testing permissions"
        }
    )

    ticket_id = create_response.json()["id"]

    # Try to update ticket
    response = client.patch(
        f"/tickets/{ticket_id}",
        headers={"Authorization": f"Bearer {token}"},
        json={"status": "closed"}
    )

    assert response.status_code == 403