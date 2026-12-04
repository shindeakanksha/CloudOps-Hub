import pytest

from users.models import User

REGISTER_URL = "/api/auth/register/"
LOGIN_URL = "/api/auth/login/"
ME_URL = "/api/auth/me/"
PASSWORD = "Test#Pass2026!"


@pytest.mark.django_db
def test_register_creates_a_member_even_if_role_is_sent(api_client):
    response = api_client.post(
        REGISTER_URL,
        {
            "username": "newuser",
            "email": "new@example.com",
            "password": "Strong#Pass2026!",
            "role": "admin",
        },
        format="json",
    )

    assert response.status_code == 201
    assert "password" not in response.json()
    assert User.objects.get(username="newuser").role == User.Role.MEMBER


@pytest.mark.django_db
def test_register_rejects_a_weak_password(api_client):
    response = api_client.post(
        REGISTER_URL,
        {"username": "weak", "email": "weak@example.com", "password": "12345678"},
        format="json",
    )

    assert response.status_code == 400
    assert "password" in response.json()


@pytest.mark.django_db
def test_register_rejects_a_duplicate_email(api_client, make_user):
    make_user("first")

    response = api_client.post(
        REGISTER_URL,
        {
            "username": "second",
            "email": "first@example.com",
            "password": "Strong#Pass2026!",
        },
        format="json",
    )

    assert response.status_code == 400
    assert "email" in response.json()


@pytest.mark.django_db
def test_login_returns_access_and_refresh_tokens(api_client, make_user):
    make_user("loginuser")

    response = api_client.post(
        LOGIN_URL,
        {"username": "loginuser", "password": PASSWORD},
        format="json",
    )

    assert response.status_code == 200
    assert "access" in response.json()
    assert "refresh" in response.json()


@pytest.mark.django_db
def test_login_with_wrong_password_is_refused(api_client, make_user):
    make_user("loginuser")

    response = api_client.post(
        LOGIN_URL,
        {"username": "loginuser", "password": "wrong-password"},
        format="json",
    )

    assert response.status_code == 401


@pytest.mark.django_db
def test_me_requires_a_token(api_client):
    response = api_client.get(ME_URL)

    assert response.status_code == 401


@pytest.mark.django_db
def test_me_returns_the_user_when_a_valid_token_is_sent(api_client, make_user):
    make_user("loginuser")
    login = api_client.post(
        LOGIN_URL,
        {"username": "loginuser", "password": PASSWORD},
        format="json",
    )
    token = login.json()["access"]

    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
    response = api_client.get(ME_URL)

    assert response.status_code == 200
    assert response.json()["username"] == "loginuser"
    assert response.json()["role"] == "member"