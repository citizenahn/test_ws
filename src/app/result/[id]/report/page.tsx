import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ShareControl } from "@/components/ShareControl";

export default async function ReportPage({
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

  const feedback = await prisma.feedbackRule.findFirst({
    where: {
      scaleId: response.scaleId,
      levelLabel: response.levelLabel,
    },
  });

  const history = response.userId
    ? await prisma.assessmentResponse.findMany({
        where: {
          userId: response.userId,
          scaleId: response.scaleId,
        },
        orderBy: { createdAt: "asc" },
        take: 20,
      })
    : [response];

  const maxScore = Math.max(...history.map((h) => h.totalScore), 10);

  return (
    <div className="space-y-5">
      <div className="no-print flex items-center justify-between">
        <Link
          href={`/result/${response.id}`}
          className="text-xs font-medium text-teal-700 hover:underline"
        >
          ← 결과 요약으로 돌아가기
        </Link>
        <span className="text-xs text-slate-500">
          참여자 ID: {response.participantCode}
        </span>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h1 className="text-xl font-bold text-slate-900">
          상세 피드백 및 변화 보고서
        </h1>

        <div className="rounded-lg border border-teal-200 bg-teal-50 p-4">
          <h2 className="text-sm font-bold text-teal-900">
            {feedback?.title ?? `${response.levelLabel} 수준 안내`}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-teal-950">
            {feedback?.content ??
              "현재 점수 수준에 맞는 맞춤형 피드백이 준비되어 있습니다."}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-900">
            시점(time point)별 점수 변화 추이 ({history.length}건)
          </h2>
          <div className="mt-3 space-y-2">
            {history.map((item) => {
              const widthPct = Math.max(
                6,
                Math.round((item.totalScore / maxScore) * 100)
              );
              const isCurrent = item.id === response.id;
              return (
                <div key={item.id} className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>
                      {item.timePoint}{" "}
                      {isCurrent && (
                        <strong className="text-teal-700">(현재)</strong>
                      )}
                    </span>
                    <span className="font-semibold">
                      {item.totalScore}점 ({item.levelLabel})
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100">
                    <div
                      className={`h-3 rounded-full ${
                        isCurrent ? "bg-teal-700" : "bg-slate-400"
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {response.userId && <ShareControl responseId={response.id} />}
    </div>
  );
}
