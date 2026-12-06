import Link from "next/link";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  const session = await getSession();
  const recentResponses = session
    ? await prisma.assessmentResponse.findMany({
        where: { userId: session.userId },
        include: { scale: { select: { title: true } } },
        orderBy: { createdAt: "desc" },
        take: 5,
      })
    : [];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
          대학생 스트레스 자기점검 · 연구 참여
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          오늘 나의 스트레스 수준을 가볍게 점검해 보세요
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          비로그인 방문자도 1회성 자기점검을 바로 진행할 수 있으며, 익명 ID로
          가입하면 일간·주간(Daily–Weekly) 변화 추이 보고서를 누적해 확인할 수
          있습니다.
        </p>

        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <strong>안내:</strong> 본 검사는 의학적 진단 도구가 아닌 자기점검 및
          학술 연구 참고용입니다.
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/assess"
            className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            검사 시작하기
          </Link>
          {!session && (
            <Link
              href="/register"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              익명 ID로 가입하기
            </Link>
          )}
        </div>
      </section>

      {session && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            내 최근 점검 이력 ({session.username})
          </h2>
          {recentResponses.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">
              아직 참여한 검사 이력이 없습니다. 위 버튼을 눌러 첫 점검을 시작해
              보세요.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {recentResponses.map((r) => (
                <li
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-900">{r.scale.title}</p>
                    <p className="text-xs text-slate-500">
                      시점: {r.timePoint} ·{" "}
                      {new Date(r.createdAt).toLocaleString("ko-KR")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-teal-800">
                      {r.totalScore}점 ({r.levelLabel})
                    </span>
                    <Link
                      href={`/result/${r.id}`}
                      className="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                    >
                      결과 보기
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
