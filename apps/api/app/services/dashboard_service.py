from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.ai_draft import AIDraft
from app.models.enums import DraftStatus, InquiryStatus, RouteStatus
from app.models.inquiry import Inquiry
from app.models.trek_route import TrekRoute
from app.schemas.dashboard import DashboardStatsResponse


async def get_dashboard_stats(db: AsyncSession) -> DashboardStatsResponse:
    # 1. Open inquiries count (new or in_progress)
    open_stmt = (
        select(func.count())
        .select_from(Inquiry)
        .where(Inquiry.status.in_([InquiryStatus.new, InquiryStatus.in_progress]))
    )
    open_count = (await db.execute(open_stmt)).scalar() or 0

    # 2. Published routes count
    routes_stmt = (
        select(func.count()).select_from(TrekRoute).where(TrekRoute.status == RouteStatus.published)
    )
    published_count = (await db.execute(routes_stmt)).scalar() or 0

    # 3. Average response time in hours
    # Look for drafts that have been approved
    drafts_stmt = (
        select(Inquiry.created_at, AIDraft.approved_at)
        .join(AIDraft, AIDraft.inquiry_id == Inquiry.id)
        .where(
            AIDraft.status.in_([DraftStatus.approved, DraftStatus.sent]),
            AIDraft.approved_at.isnot(None),
        )
    )
    rows = (await db.execute(drafts_stmt)).all()

    if rows:
        total_hours = sum(
            max(0.0, (approved_at - created_at).total_seconds() / 3600.0)
            for created_at, approved_at in rows
        )
        avg_hours = round(total_hours / len(rows), 1)
    else:
        avg_hours = 0.0

    return DashboardStatsResponse(
        open_inquiries=open_count,
        avg_response_hours=avg_hours,
        routes_published=published_count,
    )
