"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import type { QuestionItem, ScoringRule } from "@/lib/scoring";

interface ScaleData {
  id: string;
  code: string;
  title: string;
  sourceCitation: string;
  description: string;
  questionsJson: string;
  scoringRuleJson: string;
}

export default function AssessPage() {
  const router = useRouter();
  const [scales, setScales] = useState<ScaleData[]>([]);
  const [selectedScaleId, setSelectedScaleId] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [timePoint, setTimePoint] = useState(
    `daily-${new Date().toISOString().slice(0, 10)}`
  );
  const [age, setAge] = useState("");
  const [grade, setGrade] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/scales").then((r) => r.json()),
      fetch("/api/auth/me").then((r) => r.json()),
    ]).then(([scaleRes, meRes]) => {
      const list: ScaleData[] = scaleRes.scales ?? [];
      setScales(list);
      if (list.length > 0) setSelectedScaleId(list[0].id);
      setIsLoggedIn(Boolean(meRes.user));
    });
  }, []);

  const currentScale = scales.find((s) => s.id === selectedScaleId);
  const questions: QuestionItem[] = currentScale
    ? JSON.parse(currentScale.questionsJson)
    : [];
  const rule: ScoringRule | null = currentScale
    ? JSON.parse(currentScale.scoringRuleJson)
    : null;

  const optionLabels = ["전혀 아니다", "가끔 그렇다", "자주 그렇다", "매우 자주 그렇다"];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!currentScale) return;
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scaleId: currentScale.id,
          answers,
          age: age ? Number(age) : undefined,
          demographics: grade ? { grade } : undefined,
          timePoint: isLoggedIn ? timePoint : "one-time",
          agreed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "응답 제출에 실패했습니다.");
      } else {
        router.push(`/result/${data.responseId}`);
      }
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!currentScale || !rule) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
        척도 정보를 불러오는 중입니다...
      </div>
    );
  }

  const values = Array.from(
    { length: rule.maxValue - rule.minValue + 1 },
    (_, i) => rule.minValue + i
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-slate-900">
            {currentScale.title}
          </h1>
          {scales.length > 1 && (
            <select
              value={selectedScaleId}
              onChange={(e) => {
                setSelectedScaleId(e.target.value);
                setAnswers({});
              }}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            >
              {scales.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          )}
        </div>

        <p className="mt-2 text-xs text-slate-500">
          <strong>출처:</strong> {currentScale.sourceCitation}
        </p>
        <p className="mt-2 text-sm text-slate-700">{currentScale.description}</p>

        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          본 검사는 의학적 진단이 아닌 자기점검 및 학술 연구 참고용입니다.
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          참여 정보 및 동의
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              나이 (선택)
            </label>
            <input
              type="number"
              min={15}
              max={99}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="예: 21"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              학년 (선택)
            </label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">선택 안 함</option>
              <option value="1학년">1학년</option>
              <option value="2학년">2학년</option>
              <option value="3학년">3학년</option>
              <option value="4학년 이상">4학년 이상</option>
              <option value="대학원">대학원</option>
            </select>
          </div>
          {isLoggedIn && (
            <div>
              <label className="block text-xs font-medium text-slate-700">
                측정 시점 (Daily–Weekly)
              </label>
              <select
                value={timePoint}
                onChange={(e) => setTimePoint(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value={`daily-${new Date().toISOString().slice(0, 10)}`}>
                  Daily ({new Date().toISOString().slice(0, 10)})
                </option>
                <option value="weekly-check">Weekly 모니터링</option>
                <option value="baseline">Baseline (초기)</option>
              </select>
            </div>
          )}
        </div>

        <label className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5"
          />
          <span>
            자기점검 결과 제공 및 익명 연구 데이터 수집에 동의합니다. (필수)
          </span>
        </label>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
        <h2 className="text-base font-bold text-slate-900">
          문항 응답 (총 {questions.length}문항)
        </h2>

        {questions.map((q, idx) => (
          <div
            key={q.id}
            className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
          >
            <p className="text-sm font-medium text-slate-900">
              {idx + 1}. {q.text}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {values.map((val, vIdx) => {
                const selected = answers[q.id] === val;
                return (
                  <label
                    key={val}
                    className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2 text-center text-xs font-medium transition ${
                      selected
                        ? "border-teal-700 bg-teal-50 text-teal-900"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      value={val}
                      checked={selected}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: val }))
                      }
                      className="sr-only"
                    />
                    <span>
                      {val}점
                      {values.length <= 4 && optionLabels[vIdx]
                        ? ` (${optionLabels[vIdx]})`
                        : ""}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-xs text-red-700">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-teal-700 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-50"
      >
        {submitting ? "채점 및 저장 중..." : "응답 제출하고 결과 보기"}
      </button>
    </form>
  );
}
