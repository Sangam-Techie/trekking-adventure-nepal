import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_session");
  cookieStore.delete("refresh_token");

  return NextResponse.json({ message: "Logged out successfully" });
}
