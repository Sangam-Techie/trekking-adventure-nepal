import uuid
from decimal import Decimal

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.main import app
from app.models.enums import RouteDifficulty, RouteStatus
from app.models.trek_route import TrekRoute
from app.routers.bookings import router as bookings_router


@pytest.fixture
async def published_route(db_session: AsyncSession) -> TrekRoute:
    route = TrekRoute(
        slug="annapurna-circuit",
        title="Annapurna Circuit Trek",
        summary="A classic Himalayan trekking circuit around the Annapurna massif.",
        description_md="Detailed markdown content.",
        difficulty=RouteDifficulty.strenuous,
        duration_days_min=12,
        duration_days_max=16,
        max_altitude_m=5416,
        trailhead_access="Besisahar",
        price_usd_min=Decimal("800.00"),
        price_usd_max=Decimal("1400.00"),
        hero_image_url="https://images.unsplash.com/photo-1544735716-392fe2489ffa",
        status=RouteStatus.published,
    )
    db_session.add(route)
    await db_session.commit()
    await db_session.refresh(route)
    return route


@pytest.mark.asyncio
async def test_booking_endpoint_404_when_feature_flag_false(client: AsyncClient) -> None:
    """When ENABLE_BOOKING=False (default), /api/bookings is completely unregistered and returns 404."""
    assert settings.ENABLE_BOOKING is False
    res = await client.post(
        "/api/bookings",
        json={
            "trek_route_id": str(uuid.uuid4()),
            "customer_email": "traveler@example.com",
            "payment_provider": "swift_wire",
            "amount_usd": 1200.00,
            "currency": "USD",
        },
    )
    assert res.status_code == 404


@pytest.mark.asyncio
async def test_booking_endpoint_works_when_feature_flag_enabled(
    db_session: AsyncSession,
    published_route: TrekRoute,
) -> None:
    """When ENABLE_BOOKING is enabled, /api/bookings handles creation and generates payment intent."""
    from fastapi import FastAPI

    test_app = FastAPI()
    test_app.state.limiter = app.state.limiter
    test_app.include_router(bookings_router, prefix="/api")

    async def override_get_db():
        yield db_session

    test_app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=test_app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        # 1. Test SWIFT Wire intent
        swift_res = await client.post(
            "/api/bookings",
            json={
                "trek_route_id": str(published_route.id),
                "customer_email": "traveler@example.com",
                "payment_provider": "swift_wire",
                "amount_usd": 950.00,
                "currency": "USD",
            },
        )
        assert swift_res.status_code == 201
        swift_data = swift_res.json()
        assert swift_data["booking"]["payment_provider"] == "swift_wire"
        assert swift_data["booking"]["payment_status"] == "pending"
        assert "POK-SWIFT-" in swift_data["payment_intent"]["transaction_id"]
        assert "Nepal Investment Mega Bank" in swift_data["payment_intent"]["instructions"]

        # 2. Test CyberSource Card intent
        cs_res = await client.post(
            "/api/bookings",
            json={
                "trek_route_id": str(published_route.id),
                "customer_email": "traveler@example.com",
                "payment_provider": "cybersource",
                "amount_usd": 1250.00,
                "currency": "USD",
            },
        )
        assert cs_res.status_code == 201
        cs_data = cs_res.json()
        assert cs_data["booking"]["payment_provider"] == "cybersource"
        assert cs_data["payment_intent"]["status"] == "requires_action"
        assert "testsecureacceptance.cybersource.com" in cs_data["payment_intent"]["payment_url"]

    app.dependency_overrides.clear()


@pytest.mark.asyncio
async def test_admin_bookings_auth_and_management(
    client: AsyncClient,
    db_session: AsyncSession,
    auth_headers: dict[str, str],
    published_route: TrekRoute,
) -> None:
    """Admin bookings endpoint requires authentication and allows manual wire confirmation."""
    # Unauthenticated request returns 401
    unauth_res = await client.get("/api/admin/bookings")
    assert unauth_res.status_code == 401

    # Authenticated request succeeds
    auth_res = await client.get("/api/admin/bookings", headers=auth_headers)
    assert auth_res.status_code == 200
    assert isinstance(auth_res.json(), list)

    # Directly create a booking via service to test admin confirmation
    from app.schemas.booking import BookingCreate
    from app.services.booking_service import create_booking

    booking, _ = await create_booking(
        db_session,
        BookingCreate(
            trek_route_id=published_route.id,
            customer_email="bankwire@example.com",
            payment_provider="swift_wire",
            amount_usd=Decimal("1100.00"),
        ),
    )
    assert booking.payment_status == "pending"

    # Admin verifies the booking in the list
    list_res = await client.get("/api/admin/bookings", headers=auth_headers)
    assert list_res.status_code == 200
    booking_ids = [b["id"] for b in list_res.json()]
    assert str(booking.id) in booking_ids

    # Admin manually confirms the SWIFT wire
    confirm_res = await client.post(
        f"/api/admin/bookings/{booking.id}/confirm",
        headers=auth_headers,
        json={"reference": "NIBL-WIRE-998811"},
    )
    assert confirm_res.status_code == 200
    confirmed_data = confirm_res.json()
    assert confirmed_data["payment_status"] == "paid"
