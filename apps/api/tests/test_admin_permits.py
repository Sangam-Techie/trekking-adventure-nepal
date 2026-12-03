import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_admin_permits_unauthenticated_returns_401(client: AsyncClient) -> None:
    response = await client.get("/api/admin/permits")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_admin_permits_crud(client: AsyncClient, auth_headers: dict[str, str]) -> None:
    # 1. Create a permit
    create_payload = {
        "name": "Special Test Permit",
        "demographic": "non_saarc",
        "cost_npr": 3000.0,
        "cost_usd_min": 25.0,
        "cost_usd_max": 30.0,
        "issuing_authority": "NTB Pokhara",
        "notes": "Test notes",
    }
    create_resp = await client.post(
        "/api/admin/permits",
        json=create_payload,
        headers=auth_headers,
    )
    assert create_resp.status_code == 201
    permit_data = create_resp.json()
    permit_id = permit_data["id"]

    # 2. List permits
    list_resp = await client.get("/api/admin/permits", headers=auth_headers)
    assert list_resp.status_code == 200
    assert len(list_resp.json()) == 1

    # 3. Get single permit
    get_resp = await client.get(f"/api/admin/permits/{permit_id}", headers=auth_headers)
    assert get_resp.status_code == 200
    assert get_resp.json()["name"] == "Special Test Permit"

    # 4. Update permit
    update_resp = await client.put(
        f"/api/admin/permits/{permit_id}",
        json={"notes": "Updated notes"},
        headers=auth_headers,
    )
    assert update_resp.status_code == 200
    assert update_resp.json()["notes"] == "Updated notes"

    # 5. Delete permit
    del_resp = await client.delete(f"/api/admin/permits/{permit_id}", headers=auth_headers)
    assert del_resp.status_code == 204


@pytest.mark.asyncio
async def test_admin_create_permit_validation_failure(
    client: AsyncClient,
    auth_headers: dict[str, str],
) -> None:
    bad_payload = {
        "name": "Invalid Permit",
        "demographic": "invalid_demographic_value",
    }
    response = await client.post(
        "/api/admin/permits",
        json=bad_payload,
        headers=auth_headers,
    )
    assert response.status_code == 422
