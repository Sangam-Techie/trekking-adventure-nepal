from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.models.enums import RouteDifficulty
from app.schemas.route import RouteDetailResponse, RouteSummaryResponse
from app.services import route_service

router = APIRouter(prefix="/routes", tags=["routes"])


@router.get("", response_model=list[RouteSummaryResponse])
async def list_routes(
    difficulty: RouteDifficulty | None = Query(default=None),
    max_duration_days: int | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
) -> list[RouteSummaryResponse]:
    routes = await route_service.get_public_routes(
        difficulty=difficulty,
        max_duration_days=max_duration_days,
        db=db,
    )
    return [RouteSummaryResponse.model_validate(r) for r in routes]


@router.get("/{slug}", response_model=RouteDetailResponse)
async def get_route(
    slug: str,
    db: AsyncSession = Depends(get_db),
) -> RouteDetailResponse:
    route = await route_service.get_public_route_by_slug(slug, db)
    return RouteDetailResponse(
        id=route.id,
        slug=route.slug,
        title=route.title,
        summary=route.summary,
        description_md=route.description_md,
        difficulty=route.difficulty,
        duration_days_min=route.duration_days_min,
        duration_days_max=route.duration_days_max,
        max_altitude_m=route.max_altitude_m,
        trailhead_access=route.trailhead_access,
        price_usd_min=route.price_usd_min,
        price_usd_max=route.price_usd_max,
        hero_image_url=route.hero_image_url,
        status=route.status,
        seo_title=route.seo_title,
        seo_description=route.seo_description,
        itinerary=route.itineraries,
        pricing_tiers=route.pricing_tiers,
        permits=route.permits,
    )
