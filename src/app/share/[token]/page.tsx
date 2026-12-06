import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function SharedResultPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const response = await prisma.assessmentResponse.findUnique({
    where: { shareToken: token },
    include: { scale: true },
  });

  if (!response) notFound();

  const feedback =
    response.shareScope === "full"
      ? await prisma.feedbackRule.findFirst({
          where: {
            scaleId: response.scaleId,
            levelLabel: response.levelLabel,
          },
        })
      : null;

  return (
    <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <span className="inline-block rounded bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
        공유된 자기점검 결과 ({response.shareScope === "full" ? "전체" : "요약"})
      </span>
      <h1 className="text-lg font-bold text-slate-900">
        {response.scale.title}
      </h1>
      <div className="flex items-baseline gap-3">
        <span className="text-3xl font-extrabold text-teal-800">
          {response.totalScore}점
        </span>
        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
          {response.levelLabel}
        </span>
      </div>
      {feedback && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 p-4 text-sm text-teal-950">
          <p className="font-bold">{feedback.title}</p>
          <p className="mt-1">{feedback.content}</p>
        </div>
      )}
      <p className="text-xs text-slate-500">
        본 결과는 의학적 진단이 아닌 자기점검 참고용입니다.
      </p>
    </div>
  );
}
