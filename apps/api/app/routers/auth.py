from fastapi import APIRouter, Cookie, Depends, Request, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.core.limiter import limiter
from app.schemas.auth import LoginRequest, TokenResponse
from app.services.auth_service import authenticate_admin, refresh_admin_token

router = APIRouter(prefix="/auth", tags=["auth"])


def _is_secure_context(request: Request) -> bool:
    """Determine whether the current request is served over HTTPS."""
    return request.url.scheme == "https" or request.headers.get("x-forwarded-proto") == "https"


@router.post("/login", response_model=TokenResponse)
@limiter.limit("5/minute")
async def login(
    request: Request,
    response: Response,
    payload: LoginRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    token_resp, refresh_token = await authenticate_admin(
        email=payload.email,
        password=payload.password,
        db=db,
    )

    is_secure = _is_secure_context(request)

    # Set httpOnly refresh cookie — secure flag adapts to the request context
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=is_secure,
        samesite="strict" if is_secure else "lax",
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 3600,
        path="/api/auth",
    )

    return token_resp


@router.post("/refresh", response_model=TokenResponse)
@limiter.limit("10/minute")
async def refresh(
    request: Request,
    response: Response,
    refresh_token: str | None = Cookie(default=None),
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    token_resp = await refresh_admin_token(refresh_token, db)
    return token_resp
