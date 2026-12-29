import { NextRequest, NextResponse } from "next/server";
import { API_URL, ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE, USER_COOKIE } from "@/lib/server-api";
import { AuthResponseSchema } from "@/lib/schemas";
import { toApiError } from "@/lib/api-error";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return NextResponse.json(toApiError(res.status, data), { status: res.status });
    }

    const parsed = AuthResponseSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { status: 500, code: "INVALID_RESPONSE", message: "Phản hồi đăng ký không hợp lệ." },
        { status: 500 }
      );
    }

    const response = NextResponse.json({ user: parsed.data.user }, { status: 201 });
    const secure = process.env.NODE_ENV === "production";

    response.cookies.set(ACCESS_TOKEN_COOKIE, parsed.data.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: 60 * 30,
    });
    response.cookies.set(REFRESH_TOKEN_COOKIE, parsed.data.refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    response.cookies.set(USER_COOKIE, JSON.stringify(parsed.data.user), {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { status: 503, code: "BACKEND_UNAVAILABLE", message: "Chưa kết nối được API Backend (localhost:8080)." },
      { status: 503 }
    );
  }
}
