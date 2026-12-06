import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { ScoringRule } from "@/lib/scoring";

export default async function ResultSummaryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const response = await prisma.assessmentResponse.findUnique({
    where: { id },
    include: { scale: true },
  });

  if (!response) notFound();

  const rule = JSON.parse(response.scale.scoringRuleJson) as ScoringRule;
  const matchedCutoff = rule.cutoffs.find(
    (c) => response.totalScore >= c.min && response.totalScore <= c.max
  );

  return (
    <div className="space-y-5">
      {response.isHighRisk && (
        <section
          role="alert"
          className="rounded-xl border-2 border-red-400 bg-red-50 p-5 text-red-950 shadow-sm"
        >
          <h2 className="text-base font-bold text-red-800">
            전문가의 도움이 필요할 수 있습니다
          </h2>
          <p className="mt-1 text-sm leading-relaxed">
            응답 결과에서 높은 스트레스 또는 위기 신호가 확인되었습니다. 혼자
            고민하지 말고 아래 24시간 무료 상담 전화를 통해 전문가와 이야기해
            보세요.
          </p>
          <div className="mt-3 flex flex-wrap gap-3 text-sm font-bold">
            <a
              href="tel:109"
              className="rounded-lg bg-red-700 px-4 py-2 text-white hover:bg-red-800"
            >
              자살예방 상담전화 109
            </a>
            <a
              href="tel:1577-0199"
              className="rounded-lg border border-red-300 bg-white px-4 py-2 text-red-800 hover:bg-red-100"
            >
              정신건강 상담전화 1577-0199
            </a>
          </div>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">
            {response.scale.title} · 시점: {response.timePoint}
          </span>
          <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
            자기점검 참고용 (비진단)
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-baseline gap-3">
          <span className="text-4xl font-extrabold text-teal-800">
            {response.totalScore}점
          </span>
          <span className="rounded-full bg-teal-50 px-3 py-1 text-sm font-bold text-teal-800">
            수준: {response.levelLabel}
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          {matchedCutoff?.description ?? "결과 해석 기준이 설정되지 않았습니다."}
        </p>

        <div className="mt-5 space-y-2">
          <p className="text-xs font-semibold text-slate-600">
            컷오프 구간 비교
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {rule.cutoffs.map((c) => {
              const active = c.label === response.levelLabel;
              return (
                <div
                  key={c.label}
                  className={`rounded-lg border p-3 text-xs ${
                    active
                      ? "border-teal-700 bg-teal-50 font-semibold text-teal-900"
                      : "border-slate-200 bg-slate-50 text-slate-600"
                  }`}
                >
                  <div>
                    {c.label} ({c.min}~{c.max}점)
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
          본 결과는 의학적 진단이 아니며, 자신의 상태를 돌아보기 위한
          참고 자료입니다.
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/result/${response.id}/report`}
            className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            상세 피드백 · 보고서 보기
          </Link>
          <Link
            href="/assess"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            다시 검사하기
          </Link>
        </div>
      </section>
    </div>
  );
}
