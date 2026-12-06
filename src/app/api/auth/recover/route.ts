import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { username, recoveryCode, newPassword } = await request.json();

    if (
      typeof username !== "string" ||
      typeof recoveryCode !== "string" ||
      typeof newPassword !== "string" ||
      newPassword.length < 6
    ) {
      return NextResponse.json(
        { error: "익명 ID, 복구 코드, 새 비밀번호(6자 이상)를 모두 입력해 주세요." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { username: username.trim() },
    });

    if (
      !user ||
      !user.recoveryCodeHash ||
      !(await bcrypt.compare(recoveryCode.trim(), user.recoveryCodeHash))
    ) {
      return NextResponse.json(
        { error: "익명 ID 또는 복구 코드가 일치하지 않습니다." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Recover error:", err);
    return NextResponse.json(
      { error: "비밀번호 재설정 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
