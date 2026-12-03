from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded

from app.core.config import settings
from app.core.database import engine
from app.core.limiter import limiter
from app.middleware.security import SecurityHeadersMiddleware
from app.routers.admin_bookings import router as admin_bookings_router
from app.routers.admin_dashboard import router as admin_dashboard_router
from app.routers.admin_inquiries import router as admin_inquiries_router
from app.routers.admin_permits import router as admin_permits_router
from app.routers.admin_routes import router as admin_routes_router
from app.routers.auth import router as auth_router
from app.routers.bookings import router as bookings_router
from app.routers.inquiries import router as inquiries_router
from app.routers.permits import router as permits_router
from app.routers.routes import router as routes_router


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    # Startup: ensure tables exist if using dev SQLite
    yield
    # Shutdown: dispose of database engine
    await engine.dispose()


app = FastAPI(
    title="Pokhara Trekking Platform API",
    description="FastAPI backend for Pokhara Trek Platform",
    version="0.1.0",
    lifespan=lifespan,
)

# SlowAPI Rate Limiting setup
app.state.limiter = limiter


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    return JSONResponse(
        status_code=429,
        content={"detail": "Rate limit exceeded. Please try again later."},
    )


# Security headers and payload limit middleware
app.add_middleware(SecurityHeadersMiddleware)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers under /api prefix per docs/api-contracts.md
app.include_router(auth_router, prefix="/api")
app.include_router(admin_routes_router, prefix="/api")
app.include_router(admin_permits_router, prefix="/api")
app.include_router(admin_inquiries_router, prefix="/api")
app.include_router(admin_dashboard_router, prefix="/api")
app.include_router(admin_bookings_router, prefix="/api")
app.include_router(routes_router, prefix="/api")
app.include_router(permits_router, prefix="/api")
app.include_router(inquiries_router, prefix="/api")

# Feature-flagged booking router: only registered when ENABLE_BOOKING=true
if settings.ENABLE_BOOKING:
    app.include_router(bookings_router, prefix="/api")


@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok"}
