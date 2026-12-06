import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { id } = await context.params;
  const { shareScope = "summary" } = await request.json();

  const existing = await prisma.assessmentResponse.findUnique({
    where: { id },
  });

  if (!existing || existing.userId !== session.userId) {
    return NextResponse.json(
      { error: "본인의 결과만 공유 설정할 수 있습니다." },
      { status: 403 }
    );
  }

  const shareToken =
    existing.shareToken ?? crypto.randomBytes(8).toString("hex");

  const updated = await prisma.assessmentResponse.update({
    where: { id },
    data: {
      shareToken,
      shareScope: shareScope === "full" ? "full" : "summary",
    },
  });

  return NextResponse.json({
    shareToken: updated.shareToken,
    shareScope: updated.shareScope,
  });
}
