import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password, age, demographics, agreed } = body;

    if (!agreed) {
      return NextResponse.json(
        { error: "개인정보 및 연구 이용 동의가 필요합니다." },
        { status: 400 }
      );
    }

    if (
      typeof username !== "string" ||
      username.trim().length < 3 ||
      typeof password !== "string" ||
      password.length < 6
    ) {
      return NextResponse.json(
        { error: "익명 ID는 3자 이상, 비밀번호는 6자 이상이어야 합니다." },
        { status: 400 }
      );
    }

    const cleanUsername = username.trim();
    const existing = await prisma.user.findUnique({
      where: { username: cleanUsername },
    });

    if (existing) {
      return NextResponse.json(
        { error: "이미 사용 중인 익명 ID입니다." },
        { status: 409 }
      );
    }

    // 익명 ID 기반 서비스이므로 분실 대비 1회성 복구 코드 발급
    const recoveryCode = `REC-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const [passwordHash, recoveryCodeHash] = await Promise.all([
      bcrypt.hash(password, 10),
      bcrypt.hash(recoveryCode, 10),
    ]);

    const user = await prisma.user.create({
      data: {
        username: cleanUsername,
        passwordHash,
        recoveryCodeHash,
        role: "USER",
        age: typeof age === "number" ? age : null,
        demographicsJson: demographics ? JSON.stringify(demographics) : null,
        consentedAt: new Date(),
      },
    });

    const token = await createSessionToken({
      userId: user.id,
      username: user.username,
      role: "USER",
    });
    await setSessionCookie(token, true);

    return NextResponse.json(
      {
        user: { id: user.id, username: user.username, role: user.role },
        recoveryCode,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "회원가입 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
