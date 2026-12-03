from pydantic import BaseModel


class DashboardStatsResponse(BaseModel):
    open_inquiries: int
    avg_response_hours: float
    routes_published: int
