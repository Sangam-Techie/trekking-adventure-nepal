import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import RouteDifficulty, RouteStatus
from app.schemas.permit import PermitResponse


class DayItineraryBase(BaseModel):
    day_number: int = Field(..., ge=1)
    title: str
    description_md: str = ""
    elevation_m: int | None = None


class DayItineraryCreate(DayItineraryBase):
    pass


class DayItineraryUpdate(BaseModel):
    title: str | None = None
    description_md: str | None = None
    elevation_m: int | None = None


class DayItineraryResponse(DayItineraryBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    trek_route_id: uuid.UUID


class PricingTierBase(BaseModel):
    group_size_min: int = Field(..., ge=1)
    group_size_max: int | None = None
    price_usd_min: float = Field(..., ge=0)
    price_usd_max: float = Field(..., ge=0)


class PricingTierCreate(PricingTierBase):
    pass


class PricingTierResponse(PricingTierBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    trek_route_id: uuid.UUID


class RouteBase(BaseModel):
    slug: str
    title: str
    summary: str
    description_md: str = ""
    difficulty: RouteDifficulty
    duration_days_min: int = Field(..., ge=1)
    duration_days_max: int = Field(..., ge=1)
    max_altitude_m: int = Field(..., ge=0)
    trailhead_access: str
    price_usd_min: float = Field(..., ge=0)
    price_usd_max: float = Field(..., ge=0)
    hero_image_url: str | None = None
    gallery_images: list[str] = []
    status: RouteStatus = RouteStatus.draft
    seo_title: str | None = None
    seo_description: str | None = None


class RouteCreate(RouteBase):
    pass


class RouteUpdate(BaseModel):
    slug: str | None = None
    title: str | None = None
    summary: str | None = None
    description_md: str | None = None
    difficulty: RouteDifficulty | None = None
    duration_days_min: int | None = Field(default=None, ge=1)
    duration_days_max: int | None = Field(default=None, ge=1)
    max_altitude_m: int | None = Field(default=None, ge=0)
    trailhead_access: str | None = None
    price_usd_min: float | None = Field(default=None, ge=0)
    price_usd_max: float | None = Field(default=None, ge=0)
    hero_image_url: str | None = None
    gallery_images: list[str] | None = None
    status: RouteStatus | None = None
    seo_title: str | None = None
    seo_description: str | None = None


class RouteImageAdd(BaseModel):
    image_url: str = Field(..., min_length=1)


class RouteImageSetHero(BaseModel):
    image_url: str | None = None


class RouteAdminResponse(RouteBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    itineraries: list[DayItineraryResponse] = []
    pricing_tiers: list[PricingTierResponse] = []


# Public Route schemas matching docs/api-contracts.md
class RouteSummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    title: str
    summary: str
    difficulty: RouteDifficulty
    duration_days_min: int
    duration_days_max: int
    max_altitude_m: int
    price_usd_min: float
    price_usd_max: float
    hero_image_url: str | None = None


class RouteDetailResponse(RouteSummaryResponse):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    description_md: str
    trailhead_access: str
    gallery_images: list[str] = []
    status: RouteStatus
    seo_title: str | None = None
    seo_description: str | None = None
    itinerary: list[DayItineraryResponse] = []
    pricing_tiers: list[PricingTierResponse] = []
    permits: list[PermitResponse] = []
