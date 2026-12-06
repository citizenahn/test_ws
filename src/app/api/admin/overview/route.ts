import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "STAFF")) {
    return NextResponse.json({ error: "권한이 없습니다." }, { status: 403 });
  }

  const [users, scales, responses] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        username: true,
        role: true,
        age: true,
        consentedAt: true,
        createdAt: true,
        _count: { select: { responses: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.scale.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.assessmentResponse.findMany({
      include: { scale: { select: { title: true, code: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  // 기술통계 (N, Mean, SD, 수준별 빈도)
  const n = responses.length;
  const scores = responses.map((r) => r.totalScore);
  const mean = n > 0 ? scores.reduce((a, b) => a + b, 0) / n : 0;
  const variance =
    n > 1
      ? scores.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / (n - 1)
      : 0;
  const sd = Math.sqrt(variance);

  const levelCounts: Record<string, number> = {};
  let highRiskCount = 0;
  for (const r of responses) {
    levelCounts[r.levelLabel] = (levelCounts[r.levelLabel] ?? 0) + 1;
    if (r.isHighRisk) highRiskCount += 1;
  }

  return NextResponse.json({
    users,
    scales,
    responses,
    stats: {
      totalResponses: n,
      mean: Number(mean.toFixed(2)),
      sd: Number(sd.toFixed(2)),
      highRiskCount,
      levelCounts,
    },
  });
}
