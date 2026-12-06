import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "STAFF")) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { code, title, sourceCitation, description, questions, scoringRule } =
      body;

    if (!code || !title || !sourceCitation || !Array.isArray(questions)) {
      return NextResponse.json(
        { error: "척도 코드, 제목, 출처, 문항 목록을 모두 입력해 주세요." },
        { status: 400 }
      );
    }

    const scale = await prisma.scale.create({
      data: {
        code: String(code).trim(),
        title: String(title).trim(),
        sourceCitation: String(sourceCitation).trim(),
        description: String(description ?? ""),
        questionsJson: JSON.stringify(questions),
        scoringRuleJson: JSON.stringify(scoringRule),
        isActive: true,
      },
    });

    return NextResponse.json({ scale }, { status: 201 });
  } catch (err) {
    console.error("Scale create error:", err);
    return NextResponse.json(
      { error: "척도 등록 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "STAFF")) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
  }

  const { id, isActive } = await request.json();
  const updated = await prisma.scale.update({
    where: { id: String(id) },
    data: { isActive: Boolean(isActive) },
  });

  return NextResponse.json({ scale: updated });
}
