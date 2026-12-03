from enum import Enum


class RouteDifficulty(str, Enum):
    easy = "easy"
    easy_moderate = "easy_moderate"
    moderate = "moderate"
    moderate_strenuous = "moderate_strenuous"
    strenuous = "strenuous"


class RouteStatus(str, Enum):
    draft = "draft"
    published = "published"
    archived = "archived"


class InquiryChannel(str, Enum):
    web_form = "web_form"
    email = "email"
    whatsapp = "whatsapp"


class InquiryStatus(str, Enum):
    new = "new"
    in_progress = "in_progress"
    responded = "responded"
    closed = "closed"


class DraftStatus(str, Enum):
    pending = "pending"
    edited = "edited"
    approved = "approved"
    sent = "sent"
    rejected = "rejected"


class PermitDemographic(str, Enum):
    non_saarc = "non_saarc"
    saarc = "saarc"
    child_under_10 = "child_under_10"


class AdminRole(str, Enum):
    admin = "admin"
