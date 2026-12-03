import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_admin_routes_unauthenticated_returns_401(client: AsyncClient) -> None:
    response = await client.get("/api/admin/routes")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_admin_routes_crud(client: AsyncClient, auth_headers: dict[str, str]) -> None:
    # 1. Create a route
    create_payload = {
        "slug": "test-circuit",
        "title": "Test Circuit Trek",
        "summary": "A test trek summary.",
        "description_md": "Full markdown description.",
        "difficulty": "moderate",
        "duration_days_min": 5,
        "duration_days_max": 7,
        "max_altitude_m": 4000,
        "trailhead_access": "Kande",
        "price_usd_min": 400.0,
        "price_usd_max": 700.0,
        "status": "published",
    }
    create_resp = await client.post(
        "/api/admin/routes",
        json=create_payload,
        headers=auth_headers,
    )
    assert create_resp.status_code == 201
    route_data = create_resp.json()
    route_id = route_data["id"]
    assert route_data["slug"] == "test-circuit"

    # 2. List routes
    list_resp = await client.get("/api/admin/routes", headers=auth_headers)
    assert list_resp.status_code == 200
    assert len(list_resp.json()) == 1

    # 3. Get single route
    get_resp = await client.get(f"/api/admin/routes/{route_id}", headers=auth_headers)
    assert get_resp.status_code == 200
    assert get_resp.json()["title"] == "Test Circuit Trek"

    # 4. Update route
    update_resp = await client.put(
        f"/api/admin/routes/{route_id}",
        json={"title": "Updated Test Circuit Trek"},
        headers=auth_headers,
    )
    assert update_resp.status_code == 200
    assert update_resp.json()["title"] == "Updated Test Circuit Trek"

    # 5. Add Day Itinerary
    itin_resp = await client.post(
        f"/api/admin/routes/{route_id}/itinerary",
        json={
            "day_number": 1,
            "title": "Day 1: Hike to Camp",
            "description_md": "Begin hiking.",
            "elevation_m": 2500,
        },
        headers=auth_headers,
    )
    assert itin_resp.status_code == 201
    assert itin_resp.json()["day_number"] == 1

    # 6. Add Pricing Tier
    tier_resp = await client.post(
        f"/api/admin/routes/{route_id}/pricing-tiers",
        json={
            "group_size_min": 1,
            "group_size_max": 2,
            "price_usd_min": 500.0,
            "price_usd_max": 600.0,
        },
        headers=auth_headers,
    )
    assert tier_resp.status_code == 201

    # 7. Add images
    img_resp = await client.post(
        f"/api/admin/routes/{route_id}/images",
        json={"image_url": "/images/treks/test-photo-1.jpg"},
        headers=auth_headers,
    )
    assert img_resp.status_code == 200
    assert "/images/treks/test-photo-1.jpg" in img_resp.json()["gallery_images"]

    # 8. Set Hero Image
    hero_resp = await client.put(
        f"/api/admin/routes/{route_id}/hero-image",
        json={"image_url": "/images/treks/test-hero.jpg"},
        headers=auth_headers,
    )
    assert hero_resp.status_code == 200
    assert hero_resp.json()["hero_image_url"] == "/images/treks/test-hero.jpg"

    # 9. Remove image
    del_img_resp = await client.request(
        "DELETE",
        f"/api/admin/routes/{route_id}/images",
        json={"image_url": "/images/treks/test-photo-1.jpg"},
        headers=auth_headers,
    )
    assert del_img_resp.status_code == 200
    assert "/images/treks/test-photo-1.jpg" not in del_img_resp.json()["gallery_images"]

    # 10. Delete route
    del_resp = await client.delete(f"/api/admin/routes/{route_id}", headers=auth_headers)
    assert del_resp.status_code == 204

    # 8. Verify 404 after deletion
    get_del_resp = await client.get(f"/api/admin/routes/{route_id}", headers=auth_headers)
    assert get_del_resp.status_code == 404


@pytest.mark.asyncio
async def test_admin_create_route_validation_failure(
    client: AsyncClient,
    auth_headers: dict[str, str],
) -> None:
    # Invalid: missing required fields and negative days
    bad_payload = {
        "slug": "bad-route",
        "duration_days_min": -1,
    }
    response = await client.post(
        "/api/admin/routes",
        json=bad_payload,
        headers=auth_headers,
    )
    assert response.status_code == 422
