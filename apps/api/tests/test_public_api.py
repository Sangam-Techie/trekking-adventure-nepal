import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import RouteDifficulty, RouteStatus
from app.models.trek_route import TrekRoute


@pytest.mark.asyncio
async def test_get_public_routes(client: AsyncClient, db_session: AsyncSession) -> None:
    published_route = TrekRoute(
        slug="test-trek",
        title="Test Trek",
        summary="A scenic test trek in the Annapurna range.",
        description_md="# Test Trek\nBeautiful mountains.",
        difficulty=RouteDifficulty.moderate,
        duration_days_min=3,
        duration_days_max=5,
        max_altitude_m=3200,
        trailhead_access="Nayapul",
        price_usd_min=250.0,
        price_usd_max=400.0,
        hero_image_url="/images/treks/test.jpg",
        status=RouteStatus.published,
    )
    draft_route = TrekRoute(
        slug="draft-trek",
        title="Draft Trek",
        summary="Draft only route.",
        description_md="Hidden",
        difficulty=RouteDifficulty.easy,
        duration_days_min=1,
        duration_days_max=2,
        max_altitude_m=1500,
        trailhead_access="Pokhara",
        price_usd_min=100.0,
        price_usd_max=150.0,
        status=RouteStatus.draft,
    )
    db_session.add_all([published_route, draft_route])
    await db_session.commit()

    response = await client.get("/api/routes")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["slug"] == "test-trek"
    assert data[0]["title"] == "Test Trek"

    # Detail route
    detail_res = await client.get("/api/routes/test-trek")
    assert detail_res.status_code == 200
    detail_data = detail_res.json()
    assert detail_data["slug"] == "test-trek"
    assert detail_data["trailhead_access"] == "Nayapul"

    # Non-existent or draft route
    not_found = await client.get("/api/routes/draft-trek")
    assert not_found.status_code == 404


@pytest.mark.asyncio
async def test_post_inquiry_and_admin_view(
    client: AsyncClient,
    auth_headers: dict[str, str],
) -> None:
    inquiry_payload = {
        "name": "Alex Smith",
        "email": "alex@example.com",
        "route_id": None,
        "travel_dates": "April 2026",
        "party_size": 2,
        "message": "Interested in Mardi Himal trek with a private guide.",
    }
    response = await client.post("/api/inquiries", json=inquiry_payload)
    assert response.status_code == 201
    created = response.json()
    assert "id" in created
    assert created["status"] == "new"

    # Admin inquiry listing
    admin_res = await client.get("/api/admin/inquiries", headers=auth_headers)
    assert admin_res.status_code == 200
    inquiries = admin_res.json()
    assert len(inquiries) == 1
    assert inquiries[0]["name"] == "Alex Smith"
    assert inquiries[0]["email"] == "alex@example.com"
