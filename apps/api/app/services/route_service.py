import uuid
from typing import Sequence

from fastapi import HTTPException, status
from sqlalchemy import delete, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.day_itinerary import DayItinerary
from app.models.enums import RouteDifficulty, RouteStatus
from app.models.inquiry import Inquiry
from app.models.permit import trek_route_permit
from app.models.pricing_tier import PricingTier
from app.models.trek_route import TrekRoute
from app.schemas.route import (
    DayItineraryCreate,
    DayItineraryUpdate,
    PricingTierCreate,
    RouteCreate,
    RouteUpdate,
)


async def get_admin_routes(db: AsyncSession) -> Sequence[TrekRoute]:
    stmt = (
        select(TrekRoute)
        .options(
            selectinload(TrekRoute.itineraries),
            selectinload(TrekRoute.pricing_tiers),
        )
        .order_by(TrekRoute.created_at.desc())
    )
    result = await db.execute(stmt)
    return result.scalars().all()


async def get_admin_route_by_id(route_id: uuid.UUID, db: AsyncSession) -> TrekRoute:
    stmt = (
        select(TrekRoute)
        .where(TrekRoute.id == route_id)
        .options(
            selectinload(TrekRoute.itineraries),
            selectinload(TrekRoute.pricing_tiers),
        )
    )
    result = await db.execute(stmt)
    route = result.scalar_one_or_none()
    if not route:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Route with id '{route_id}' not found",
        )
    return route


async def create_route(payload: RouteCreate, db: AsyncSession) -> TrekRoute:
    # Check for existing slug
    stmt = select(TrekRoute).where(TrekRoute.slug == payload.slug)
    existing = (await db.execute(stmt)).scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Route slug '{payload.slug}' already exists",
        )

    route = TrekRoute(**payload.model_dump())
    db.add(route)
    await db.commit()
    await db.refresh(route, ["itineraries", "pricing_tiers"])
    return route


async def update_route(
    route_id: uuid.UUID,
    payload: RouteUpdate,
    db: AsyncSession,
) -> TrekRoute:
    route = await get_admin_route_by_id(route_id, db)

    update_data = payload.model_dump(exclude_unset=True)
    if "slug" in update_data and update_data["slug"] != route.slug:
        stmt = select(TrekRoute).where(TrekRoute.slug == update_data["slug"])
        existing = (await db.execute(stmt)).scalar_one_or_none()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Route slug '{update_data['slug']}' already exists",
            )

    for field, value in update_data.items():
        setattr(route, field, value)

    await db.commit()
    await db.refresh(route, ["itineraries", "pricing_tiers"])
    return route


async def delete_route(route_id: uuid.UUID, db: AsyncSession) -> None:
    route = await get_admin_route_by_id(route_id, db)
    # Remove all secondary permit associations for this route
    await db.execute(
        trek_route_permit.delete().where(trek_route_permit.c.trek_route_id == route_id)
    )
    # Clear route reference from existing inquiries (soft detach)
    await db.execute(
        update(Inquiry).where(Inquiry.trek_route_id == route_id).values(trek_route_id=None)
    )
    # Remove associated itineraries and pricing tiers
    await db.execute(
        delete(DayItinerary).where(DayItinerary.trek_route_id == route_id)
    )
    await db.execute(
        delete(PricingTier).where(PricingTier.trek_route_id == route_id)
    )
    await db.delete(route)
    await db.commit()


# Sub-resource: Route Images
async def add_route_image(
    route_id: uuid.UUID,
    image_url: str,
    db: AsyncSession,
) -> TrekRoute:
    route = await get_admin_route_by_id(route_id, db)
    current_images = list(route.gallery_images or [])
    if image_url not in current_images:
        current_images.append(image_url)
        route.gallery_images = current_images
    if not route.hero_image_url:
        route.hero_image_url = image_url
    await db.commit()
    await db.refresh(route, ["itineraries", "pricing_tiers"])
    return route


async def remove_route_image(
    route_id: uuid.UUID,
    image_url: str,
    db: AsyncSession,
) -> TrekRoute:
    route = await get_admin_route_by_id(route_id, db)
    current_images = [img for img in (route.gallery_images or []) if img != image_url]
    route.gallery_images = current_images
    if route.hero_image_url == image_url:
        route.hero_image_url = current_images[0] if current_images else None
    await db.commit()
    await db.refresh(route, ["itineraries", "pricing_tiers"])
    return route


async def set_route_hero_image(
    route_id: uuid.UUID,
    image_url: str | None,
    db: AsyncSession,
) -> TrekRoute:
    route = await get_admin_route_by_id(route_id, db)
    route.hero_image_url = image_url
    if image_url:
        current_images = list(route.gallery_images or [])
        if image_url not in current_images:
            current_images.append(image_url)
            route.gallery_images = current_images
    await db.commit()
    await db.refresh(route, ["itineraries", "pricing_tiers"])
    return route


# Sub-resource: Itinerary
async def get_route_itineraries(
    route_id: uuid.UUID,
    db: AsyncSession,
) -> Sequence[DayItinerary]:
    await get_admin_route_by_id(route_id, db)
    stmt = (
        select(DayItinerary)
        .where(DayItinerary.trek_route_id == route_id)
        .order_by(DayItinerary.day_number.asc())
    )
    result = await db.execute(stmt)
    return result.scalars().all()


async def add_route_itinerary(
    route_id: uuid.UUID,
    payload: DayItineraryCreate,
    db: AsyncSession,
) -> DayItinerary:
    await get_admin_route_by_id(route_id, db)
    # Check duplicate day_number
    stmt = select(DayItinerary).where(
        DayItinerary.trek_route_id == route_id,
        DayItinerary.day_number == payload.day_number,
    )
    existing = (await db.execute(stmt)).scalar_one_or_none()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Day {payload.day_number} already exists for this route",
        )

    itinerary = DayItinerary(trek_route_id=route_id, **payload.model_dump())
    db.add(itinerary)
    await db.commit()
    await db.refresh(itinerary)
    return itinerary


async def update_route_itinerary(
    route_id: uuid.UUID,
    itinerary_id: uuid.UUID,
    payload: DayItineraryUpdate,
    db: AsyncSession,
) -> DayItinerary:
    await get_admin_route_by_id(route_id, db)
    stmt = select(DayItinerary).where(
        DayItinerary.id == itinerary_id,
        DayItinerary.trek_route_id == route_id,
    )
    itinerary = (await db.execute(stmt)).scalar_one_or_none()
    if not itinerary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Itinerary day not found",
        )

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(itinerary, field, value)

    await db.commit()
    await db.refresh(itinerary)
    return itinerary


async def delete_route_itinerary(
    route_id: uuid.UUID,
    itinerary_id: uuid.UUID,
    db: AsyncSession,
) -> None:
    await get_admin_route_by_id(route_id, db)
    stmt = select(DayItinerary).where(
        DayItinerary.id == itinerary_id,
        DayItinerary.trek_route_id == route_id,
    )
    itinerary = (await db.execute(stmt)).scalar_one_or_none()
    if not itinerary:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Itinerary day not found",
        )
    await db.delete(itinerary)
    await db.commit()


# Sub-resource: Pricing Tiers
async def get_route_pricing_tiers(
    route_id: uuid.UUID,
    db: AsyncSession,
) -> Sequence[PricingTier]:
    await get_admin_route_by_id(route_id, db)
    stmt = (
        select(PricingTier)
        .where(PricingTier.trek_route_id == route_id)
        .order_by(PricingTier.group_size_min.asc())
    )
    result = await db.execute(stmt)
    return result.scalars().all()


async def add_route_pricing_tier(
    route_id: uuid.UUID,
    payload: PricingTierCreate,
    db: AsyncSession,
) -> PricingTier:
    await get_admin_route_by_id(route_id, db)
    tier = PricingTier(trek_route_id=route_id, **payload.model_dump())
    db.add(tier)
    await db.commit()
    await db.refresh(tier)
    return tier


async def delete_route_pricing_tier(
    route_id: uuid.UUID,
    pricing_tier_id: uuid.UUID,
    db: AsyncSession,
) -> None:
    await get_admin_route_by_id(route_id, db)
    stmt = select(PricingTier).where(
        PricingTier.id == pricing_tier_id,
        PricingTier.trek_route_id == route_id,
    )
    tier = (await db.execute(stmt)).scalar_one_or_none()
    if not tier:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pricing tier not found",
        )
    await db.delete(tier)
    await db.commit()


# Public Queries
async def get_public_routes(
    difficulty: RouteDifficulty | None,
    max_duration_days: int | None,
    db: AsyncSession,
) -> Sequence[TrekRoute]:
    stmt = select(TrekRoute).where(TrekRoute.status == RouteStatus.published)
    if difficulty:
        stmt = stmt.where(TrekRoute.difficulty == difficulty)
    if max_duration_days:
        stmt = stmt.where(TrekRoute.duration_days_max <= max_duration_days)

    stmt = stmt.order_by(TrekRoute.duration_days_min.asc())
    result = await db.execute(stmt)
    return result.scalars().all()


async def get_public_route_by_slug(
    slug: str,
    db: AsyncSession,
) -> TrekRoute:
    stmt = (
        select(TrekRoute)
        .where(
            TrekRoute.slug == slug,
            TrekRoute.status == RouteStatus.published,
        )
        .options(
            selectinload(TrekRoute.itineraries),
            selectinload(TrekRoute.pricing_tiers),
            selectinload(TrekRoute.permits),
        )
    )
    result = await db.execute(stmt)
    route = result.scalar_one_or_none()
    if not route:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Route '{slug}' not found",
        )
    return route
