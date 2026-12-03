from collections.abc import Callable
from typing import Any

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Middleware enforcing OWASP-recommended security headers and request limits."""

    async def dispatch(self, request: Request, call_next: Callable[[Request], Any]) -> Response:
        # Enforce maximum payload size (1MB) to protect against payload flood DoS
        content_length = request.headers.get("content-length")
        if content_length and int(content_length) > 1_048_576:
            return Response(
                content='{"detail":"Request payload exceeds maximum allowed size of 1MB."}',
                status_code=413,
                media_type="application/json",
            )

        response: Response = await call_next(request)

        # Standard OWASP defensive security headers
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = (
            "geolocation=(), camera=(), microphone=(), payment=()"
        )
        response.headers["X-Permitted-Cross-Domain-Policies"] = "none"

        return response
