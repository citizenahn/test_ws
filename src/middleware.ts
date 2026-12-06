import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "./lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 관리자 로그인 페이지 및 로그인 API는 예외
  if (pathname === "/admin/login" || pathname === "/api/auth/admin-login") {
    return NextResponse.next();
  }

  // /admin/* 또는 /api/admin/* 경로는 ADMIN 또는 STAFF만 허용
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const token = request.cookies.get("psy_session")?.value;
    const session = token ? await verifySessionToken(token) : null;

    if (!session || (session.role !== "ADMIN" && session.role !== "STAFF")) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "관리자 또는 스태프 권한이 필요합니다." },
          { status: 403 }
        );
      }
      const loginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
