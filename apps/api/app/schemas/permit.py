import uuid

from pydantic import BaseModel, ConfigDict

from app.models.enums import PermitDemographic


class PermitBase(BaseModel):
    name: str
    demographic: PermitDemographic
    cost_npr: float | None = None
    cost_usd_min: float | None = None
    cost_usd_max: float | None = None
    issuing_authority: str
    notes: str | None = None


class PermitCreate(PermitBase):
    pass


class PermitUpdate(BaseModel):
    name: str | None = None
    demographic: PermitDemographic | None = None
    cost_npr: float | None = None
    cost_usd_min: float | None = None
    cost_usd_max: float | None = None
    issuing_authority: str | None = None
    notes: str | None = None


class PermitResponse(PermitBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID


class TransportOptionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    mode: str
    destination_label: str
    pickup_location: str
    duration_label: str
    price_npr_min: float | None = None
    price_npr_max: float | None = None
    price_usd_min: float | None = None
    price_usd_max: float | None = None
    price_unit: str
