import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import InquiryChannel, InquiryStatus, RouteDifficulty, RouteStatus
from app.models.inquiry import Inquiry
from app.models.trek_route import TrekRoute


@pytest.mark.asyncio
async def test_dashboard_stats_auth_required(client: AsyncClient):
    resp = await client.get("/api/admin/dashboard/stats")
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_dashboard_stats_success(
    client: AsyncClient,
    auth_headers: dict[str, str],
    db_session: AsyncSession,
):
    # Create sample route with published status
    route = TrekRoute(
        slug="test-stats-route",
        title="Test Stats Route",
        summary="Summary",
        description_md="Description",
        difficulty=RouteDifficulty.moderate,
        duration_days_min=3,
        duration_days_max=5,
        max_altitude_m=3200,
        trailhead_access="Pokhara",
        price_usd_min=200,
        price_usd_max=400,
        hero_image_url="https://images.unsplash.com/photo-1",
        status=RouteStatus.published,
    )
    db_session.add(route)

    # Create 2 open inquiries and 1 closed
    inquiry1 = Inquiry(
        name="User 1",
        email="user1@example.com",
        message="Inquiry 1",
        channel=InquiryChannel.web_form,
        status=InquiryStatus.new,
    )
    inquiry2 = Inquiry(
        name="User 2",
        email="user2@example.com",
        message="Inquiry 2",
        channel=InquiryChannel.email,
        status=InquiryStatus.in_progress,
    )
    inquiry3 = Inquiry(
        name="User 3",
        email="user3@example.com",
        message="Inquiry 3",
        channel=InquiryChannel.web_form,
        status=InquiryStatus.closed,
    )
    db_session.add_all([inquiry1, inquiry2, inquiry3])
    await db_session.commit()

    resp = await client.get("/api/admin/dashboard/stats", headers=auth_headers)
    assert resp.status_code == 200
    data = resp.json()

    assert data["open_inquiries"] == 2
    assert data["routes_published"] >= 1
    assert "avg_response_hours" in data
    assert isinstance(data["avg_response_hours"], (int, float))
