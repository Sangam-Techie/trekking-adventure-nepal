from decimal import Decimal

import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.enums import RouteStatus
from app.models.trek_route import TrekRoute
from app.seed import ROUTES_DATA, seed_admin, seed_permits, seed_routes, seed_transport


@pytest.mark.asyncio
async def test_seed_script_produces_6_routes(db_session: AsyncSession) -> None:
    # 1. Run seed procedures on the test session
    await seed_admin(db_session)
    permit_map = await seed_permits(db_session)
    await seed_transport(db_session)
    await seed_routes(db_session, permit_map)

    # 2. Query all published routes
    stmt = select(TrekRoute).where(TrekRoute.status == RouteStatus.published)
    routes = (await db_session.execute(stmt)).scalars().all()

    # Exactly 6 routes
    assert len(routes) == 6

    # Verify exact prices, altitudes, durations from docs/seed-content.md
    expected_data = {r["slug"]: r for r in ROUTES_DATA}

    for route in routes:
        exp = expected_data[route.slug]
        assert route.status == RouteStatus.published
        assert route.duration_days_min == exp["duration_days_min"]
        assert route.duration_days_max == exp["duration_days_max"]
        assert route.max_altitude_m == exp["max_altitude_m"]
        assert Decimal(str(route.price_usd_min)) == Decimal(str(exp["price_usd_min"]))
        assert Decimal(str(route.price_usd_max)) == Decimal(str(exp["price_usd_max"]))
        assert route.title == exp["title"]
        assert route.trailhead_access == exp["trailhead_access"]
