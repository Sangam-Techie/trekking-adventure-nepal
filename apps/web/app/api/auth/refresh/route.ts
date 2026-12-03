import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const apiUrl = process.env.API_URL || "http://127.0.0.1:8000";

    // Forward the cookies (including refresh_token) to backend
    const cookieHeader = cookieStore.toString();

    const backendRes = await fetch(`${apiUrl}/api/auth/refresh`, {
      method: "POST",
      headers: {
        Cookie: cookieHeader,
      },
    });

    if (!backendRes.ok) {
      return NextResponse.json(
        { detail: "Session refresh failed" },
        { status: backendRes.status }
      );
    }

    const data = await backendRes.json();

    const response = NextResponse.json({
      access_token: data.access_token,
      expires_in: data.expires_in,
    });

    // Re-set the admin_session cookie
    response.cookies.set("admin_session", data.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: data.expires_in || 900,
    });

    const setCookieHeader = backendRes.headers.get("set-cookie");
    if (setCookieHeader) {
      response.headers.append("set-cookie", setCookieHeader);
    }

    return response;
  } catch {
    return NextResponse.json(
      { detail: "Internal error during session refresh" },
      { status: 500 }
    );
  }
}
