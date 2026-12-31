def test_customer_register_and_login(client):
    # Register a new customer
    register_response = client.post(
        "/register",
        json={
            "name": "Test Customer",
            "email": "customer@test.com",
            "password": "TestPassword123"
        }
    )

    assert register_response.status_code == 201

    # Log in with the same account
    login_response = client.post(
        "/login",
        json={
            "email": "customer@test.com",
            "password": "TestPassword123"
        }
    )

    assert login_response.status_code == 200

    # Confirm that the API returned an access token
    assert "access_token" in login_response.json()