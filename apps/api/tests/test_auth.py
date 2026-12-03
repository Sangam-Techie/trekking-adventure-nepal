import pytest
from httpx import AsyncClient

from app.models.admin_user import AdminUser


@pytest.mark.asyncio
async def test_login_success(client: AsyncClient, test_admin: AdminUser) -> None:
    response = await client.post(
        "/api/auth/login",
        json={"email": test_admin.email, "password": "testpassword123"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["expires_in"] == 15 * 60
    assert "refresh_token" in response.cookies


@pytest.mark.asyncio
async def test_login_wrong_password(client: AsyncClient, test_admin: AdminUser) -> None:
    response = await client.post(
        "/api/auth/login",
        json={"email": test_admin.email, "password": "wrongpassword"},
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"


@pytest.mark.asyncio
async def test_login_nonexistent_email(client: AsyncClient) -> None:
    response = await client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "anypassword"},
    )
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_refresh_flow(client: AsyncClient, test_admin: AdminUser) -> None:
    # 1. Login to get cookie
    login_resp = await client.post(
        "/api/auth/login",
        json={"email": test_admin.email, "password": "testpassword123"},
    )
    assert login_resp.status_code == 200
    refresh_token = login_resp.cookies.get("refresh_token")
    assert refresh_token is not None

    # 2. Call refresh endpoint with cookie
    client.cookies.set("refresh_token", refresh_token)
    refresh_resp = await client.post("/api/auth/refresh")
    assert refresh_resp.status_code == 200
    assert "access_token" in refresh_resp.json()


@pytest.mark.asyncio
async def test_refresh_missing_cookie(client: AsyncClient) -> None:
    response = await client.post("/api/auth/refresh")
    assert response.status_code == 401
