import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_admin
from app.models.admin_user import AdminUser
from app.schemas.route import (
    DayItineraryCreate,
    DayItineraryResponse,
    DayItineraryUpdate,
    PricingTierCreate,
    PricingTierResponse,
    RouteAdminResponse,
    RouteCreate,
    RouteImageAdd,
    RouteImageSetHero,
    RouteUpdate,
)
from app.services import route_service

router = APIRouter(
    prefix="/admin/routes",
    tags=["admin-routes"],
    dependencies=[Depends(get_current_admin)],
)


@router.get("", response_model=list[RouteAdminResponse])
async def list_routes(
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> list[RouteAdminResponse]:
    routes = await route_service.get_admin_routes(db)
    return [RouteAdminResponse.model_validate(r) for r in routes]


@router.get("/{id}", response_model=RouteAdminResponse)
async def get_route(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> RouteAdminResponse:
    route = await route_service.get_admin_route_by_id(id, db)
    return RouteAdminResponse.model_validate(route)


@router.post("", response_model=RouteAdminResponse, status_code=status.HTTP_201_CREATED)
async def create_route(
    payload: RouteCreate,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> RouteAdminResponse:
    route = await route_service.create_route(payload, db)
    return RouteAdminResponse.model_validate(route)


@router.put("/{id}", response_model=RouteAdminResponse)
async def update_route(
    id: uuid.UUID,
    payload: RouteUpdate,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> RouteAdminResponse:
    route = await route_service.update_route(id, payload, db)
    return RouteAdminResponse.model_validate(route)


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_route(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> None:
    await route_service.delete_route(id, db)


# Image Sub-resource
@router.post("/{id}/images", response_model=RouteAdminResponse)
async def add_image(
    id: uuid.UUID,
    payload: RouteImageAdd,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> RouteAdminResponse:
    route = await route_service.add_route_image(id, payload.image_url, db)
    return RouteAdminResponse.model_validate(route)


@router.delete("/{id}/images", response_model=RouteAdminResponse)
async def remove_image(
    id: uuid.UUID,
    payload: RouteImageAdd,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> RouteAdminResponse:
    route = await route_service.remove_route_image(id, payload.image_url, db)
    return RouteAdminResponse.model_validate(route)


@router.put("/{id}/hero-image", response_model=RouteAdminResponse)
async def set_hero_image(
    id: uuid.UUID,
    payload: RouteImageSetHero,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> RouteAdminResponse:
    route = await route_service.set_route_hero_image(id, payload.image_url, db)
    return RouteAdminResponse.model_validate(route)


# Itinerary Sub-resource
@router.get("/{id}/itinerary", response_model=list[DayItineraryResponse])
async def get_itinerary(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> list[DayItineraryResponse]:
    itineraries = await route_service.get_route_itineraries(id, db)
    return [DayItineraryResponse.model_validate(item) for item in itineraries]


@router.post(
    "/{id}/itinerary",
    response_model=DayItineraryResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_itinerary(
    id: uuid.UUID,
    payload: DayItineraryCreate,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> DayItineraryResponse:
    itinerary = await route_service.add_route_itinerary(id, payload, db)
    return DayItineraryResponse.model_validate(itinerary)


@router.put("/{id}/itinerary/{itinerary_id}", response_model=DayItineraryResponse)
async def update_itinerary(
    id: uuid.UUID,
    itinerary_id: uuid.UUID,
    payload: DayItineraryUpdate,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> DayItineraryResponse:
    itinerary = await route_service.update_route_itinerary(id, itinerary_id, payload, db)
    return DayItineraryResponse.model_validate(itinerary)


@router.delete("/{id}/itinerary/{itinerary_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_itinerary(
    id: uuid.UUID,
    itinerary_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> None:
    await route_service.delete_route_itinerary(id, itinerary_id, db)


# Pricing Tiers Sub-resource
@router.get("/{id}/pricing-tiers", response_model=list[PricingTierResponse])
async def get_pricing_tiers(
    id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> list[PricingTierResponse]:
    tiers = await route_service.get_route_pricing_tiers(id, db)
    return [PricingTierResponse.model_validate(item) for item in tiers]


@router.post(
    "/{id}/pricing-tiers",
    response_model=PricingTierResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_pricing_tier(
    id: uuid.UUID,
    payload: PricingTierCreate,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> PricingTierResponse:
    tier = await route_service.add_route_pricing_tier(id, payload, db)
    return PricingTierResponse.model_validate(tier)


@router.delete("/{id}/pricing-tiers/{tier_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_pricing_tier(
    id: uuid.UUID,
    tier_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin: AdminUser = Depends(get_current_admin),
) -> None:
    await route_service.delete_route_pricing_tier(id, tier_id, db)
