import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie, UserRole } from "@/lib/auth";
import { ensureSeeded } from "../../../../../prisma/seed";

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();
    const { username, password } = await request.json();

    const user = await prisma.user.findUnique({
      where: { username: String(username ?? "").trim() },
    });

    if (!user || !(await bcrypt.compare(String(password ?? ""), user.passwordHash))) {
      return NextResponse.json(
        { error: "관리자·스태프 계정 정보가 올바르지 않습니다." },
        { status: 401 }
      );
    }

    if (user.role !== "ADMIN" && user.role !== "STAFF") {
      return NextResponse.json(
        { error: "관리자 또는 스태프 권한이 없는 계정입니다." },
        { status: 403 }
      );
    }

    const token = await createSessionToken(
      {
        userId: user.id,
        username: user.username,
        role: user.role as UserRole,
      },
      false
    );
    await setSessionCookie(token, false);

    return NextResponse.json({
      user: { id: user.id, username: user.username, role: user.role },
    });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "로그인 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
