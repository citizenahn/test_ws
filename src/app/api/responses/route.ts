import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { QuestionItem, ScoringRule, scoreAssessment } from "@/lib/scoring";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ responses: [] });
  }

  const responses = await prisma.assessmentResponse.findMany({
    where: { userId: session.userId },
    include: { scale: { select: { title: true, code: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ responses });
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    const body = await request.json();
    const { scaleId, answers, age, demographics, timePoint, agreed } = body;

    if (!agreed) {
      return NextResponse.json(
        { error: "검사 참여 및 데이터 수집 동의가 필요합니다." },
        { status: 400 }
      );
    }

    const scale = await prisma.scale.findUnique({
      where: { id: String(scaleId ?? "") },
    });

    if (!scale || !scale.isActive) {
      return NextResponse.json(
        { error: "유효한 척도를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const questions = JSON.parse(scale.questionsJson) as QuestionItem[];
    const rule = JSON.parse(scale.scoringRuleJson) as ScoringRule;
    const scored = scoreAssessment(questions, rule, answers ?? {});

    const participantCode = session
      ? session.username
      : `GUEST-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

    const resolvedTimePoint = session
      ? String(timePoint || `daily-${new Date().toISOString().slice(0, 10)}`)
      : "one-time";

    const created = await prisma.assessmentResponse.create({
      data: {
        userId: session?.userId ?? null,
        participantCode,
        scaleId: scale.id,
        timePoint: resolvedTimePoint,
        age: typeof age === "number" ? age : null,
        demographicsJson: demographics ? JSON.stringify(demographics) : null,
        answersJson: JSON.stringify(scored.rawAnswers),
        totalScore: scored.totalScore,
        levelLabel: scored.levelLabel,
        isHighRisk: scored.isHighRisk,
      },
    });

    return NextResponse.json(
      {
        responseId: created.id,
        totalScore: created.totalScore,
        levelLabel: created.levelLabel,
        isHighRisk: created.isHighRisk,
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "응답 저장 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
