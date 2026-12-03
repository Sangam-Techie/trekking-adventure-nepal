import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    const apiUrl = process.env.API_URL || "http://127.0.0.1:8000";

    const backendRes = await fetch(`${apiUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!backendRes.ok) {
      const err = await backendRes.json().catch(() => ({}));
      return NextResponse.json(
        { detail: err.detail || "Invalid credentials" },
        { status: backendRes.status }
      );
    }

    const data = await backendRes.json();
    const response = NextResponse.json({
      access_token: data.access_token,
      expires_in: data.expires_in,
      email,
    });

    // Set secure, httpOnly session cookie for Server Component route guards
    response.cookies.set("admin_session", data.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: data.expires_in || 900,
    });

    // Also forward refresh token if set by backend
    const setCookieHeader = backendRes.headers.get("set-cookie");
    if (setCookieHeader) {
      response.headers.append("set-cookie", setCookieHeader);
    }

    return response;
  } catch (error) {
    return NextResponse.json(
      { detail: "Internal server error during authentication" },
      { status: 500 }
    );
  }
}
