"use client";

import { FormEvent, useEffect, useState } from "react";

interface OverviewData {
  users: Array<{
    id: string;
    username: string;
    role: string;
    age: number | null;
    createdAt: string;
    _count: { responses: number };
  }>;
  scales: Array<{
    id: string;
    code: string;
    title: string;
    sourceCitation: string;
    isActive: boolean;
  }>;
  responses: Array<{
    id: string;
    participantCode: string;
    timePoint: string;
    totalScore: number;
    levelLabel: string;
    isHighRisk: boolean;
    createdAt: string;
    scale: { title: string; code: string };
  }>;
  stats: {
    totalResponses: number;
    mean: number;
    sd: number;
    highRiskCount: number;
    levelCounts: Record<string, number>;
  };
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [tab, setTab] = useState<"responses" | "users" | "scales">("responses");
  const [newCode, setNewCode] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newSource, setNewSource] = useState("");
  const [newQuestionText, setNewQuestionText] = useState("");
  const [msg, setMsg] = useState("");

  async function loadOverview() {
    const res = await fetch("/api/admin/overview");
    if (res.ok) {
      setData(await res.json());
    }
  }

  useEffect(() => {
    loadOverview();
  }, []);

  async function toggleScale(id: string, current: boolean) {
    await fetch("/api/admin/scales", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !current }),
    });
    loadOverview();
  }

  async function handleCreateScale(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    const questions = newQuestionText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((text, idx) => ({
        id: `q${idx + 1}`,
        text,
        reverse: false,
      }));

    const scoringRule = {
      minValue: 0,
      maxValue: 3,
      method: "sum",
      highRiskThreshold: 1,
      cutoffs: [
        { min: 0, max: 0, label: "안정", description: "특이 징후 없음" },
        { min: 1, max: 5, label: "경도", description: "가벼운 스트레스" },
        { min: 6, max: 99, label: "고위험", description: "전문 상담 권장" },
      ],
    };

    const res = await fetch("/api/admin/scales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCode,
        title: newTitle,
        sourceCitation: newSource,
        description: "0: 전혀 아니다 ~ 3: 매우 자주 그렇다",
        questions,
        scoringRule,
      }),
    });
    if (res.ok) {
      setNewCode("");
      setNewTitle("");
      setNewSource("");
      setNewQuestionText("");
      setMsg("새 척도가 등록되었습니다.");
      loadOverview();
    } else {
      const err = await res.json();
      setMsg(err.error ?? "등록 실패");
    }
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        관리자 대시보드를 불러오는 중입니다...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            연구 운영자 대시보드
          </h1>
          <p className="text-xs text-slate-500">
            기술통계(M, SD), 응답 데이터 내보내기, 회원·척도 관리
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/admin/export?format=xlsx"
            className="rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800"
          >
            Excel(.xlsx) 다운로드
          </a>
          <a
            href="/api/admin/export?format=csv"
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            CSV(.csv) 다운로드
          </a>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">총 응답 수 (N)</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {data.stats.totalResponses}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">평균 (M)</p>
          <p className="mt-1 text-2xl font-bold text-teal-800">
            {data.stats.mean}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">표준편차 (SD)</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {data.stats.sd}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">고위험군</p>
          <p className="mt-1 text-2xl font-bold text-red-700">
            {data.stats.highRiskCount}
          </p>
        </div>
      </section>

      <div className="flex gap-2 border-b border-slate-200 pb-2 text-sm">
        <button
          onClick={() => setTab("responses")}
          className={`rounded-lg px-3 py-1.5 font-medium ${
            tab === "responses"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          데이터 목록 ({data.responses.length})
        </button>
        <button
          onClick={() => setTab("users")}
          className={`rounded-lg px-3 py-1.5 font-medium ${
            tab === "users"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          회원정보목록 ({data.users.length})
        </button>
        <button
          onClick={() => setTab("scales")}
          className={`rounded-lg px-3 py-1.5 font-medium ${
            tab === "scales"
              ? "bg-slate-900 text-white"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          척도 관리 ({data.scales.length})
        </button>
      </div>

      {tab === "responses" && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">참가자 ID</th>
                <th className="px-4 py-3">시점(time point)</th>
                <th className="px-4 py-3">척도</th>
                <th className="px-4 py-3">점수</th>
                <th className="px-4 py-3">수준</th>
                <th className="px-4 py-3">고위험</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.responses.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2.5 font-mono">{r.participantCode}</td>
                  <td className="px-4 py-2.5">{r.timePoint}</td>
                  <td className="px-4 py-2.5">{r.scale.code}</td>
                  <td className="px-4 py-2.5 font-semibold">{r.totalScore}</td>
                  <td className="px-4 py-2.5">{r.levelLabel}</td>
                  <td className="px-4 py-2.5">
                    {r.isHighRisk ? (
                      <span className="rounded bg-red-100 px-2 py-0.5 font-semibold text-red-700">
                        Y
                      </span>
                    ) : (
                      "N"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "users" && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">익명 ID</th>
                <th className="px-4 py-3">역할</th>
                <th className="px-4 py-3">나이</th>
                <th className="px-4 py-3">응답 건수</th>
                <th className="px-4 py-3">가입일</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2.5 font-mono">{u.username}</td>
                  <td className="px-4 py-2.5">{u.role}</td>
                  <td className="px-4 py-2.5">{u.age ?? "-"}</td>
                  <td className="px-4 py-2.5">{u._count.responses}</td>
                  <td className="px-4 py-2.5">
                    {new Date(u.createdAt).toLocaleDateString("ko-KR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "scales" && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">등록된 척도</h2>
            {data.scales.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 p-3 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">
                    [{s.code}] {s.title}
                  </p>
                  <p className="text-slate-500">출처: {s.sourceCitation}</p>
                </div>
                <button
                  onClick={() => toggleScale(s.id, s.isActive)}
                  className={`rounded px-3 py-1 font-semibold ${
                    s.isActive
                      ? "bg-teal-100 text-teal-800"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {s.isActive ? "활성" : "비활성"}
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCreateScale}
            className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-slate-900">새 척도 등록</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="척도 코드 (예: pss-10)"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                placeholder="척도 제목"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              required
              placeholder="출처 및 설명 (원저자·번안자)"
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <textarea
              required
              rows={4}
              placeholder="문항을 한 줄에 하나씩 입력하세요."
              value={newQuestionText}
              onChange={(e) => setNewQuestionText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            {msg && <p className="text-xs text-teal-700">{msg}</p>}
            <button
              type="submit"
              className="rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
            >
              척도 등록하기
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
