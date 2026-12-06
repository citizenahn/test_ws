"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [grade, setGrade] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          age: age ? Number(age) : undefined,
          demographics: grade ? { grade } : undefined,
          agreed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "회원가입에 실패했습니다.");
      } else {
        setRecoveryCode(data.recoveryCode);
        router.refresh();
      }
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  if (recoveryCode) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-teal-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">가입이 완료되었습니다</h1>
        <p className="mt-2 text-sm text-slate-600">
          최소 수집 원칙에 따라 이메일·전화번호를 받지 않습니다. 비밀번호를
          분실했을 때 사용할 아래 <strong>복구 코드</strong>를 안전한 곳에
          보관해 주세요.
        </p>
        <div className="mt-4 rounded-lg bg-slate-100 p-4 text-center font-mono text-lg font-bold tracking-wider text-teal-800">
          {recoveryCode}
        </div>
        <Link
          href="/assess"
          className="mt-5 block w-full rounded-lg bg-teal-700 py-2.5 text-center text-sm font-semibold text-white hover:bg-teal-800"
        >
          검사 시작하러 가기
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold text-slate-900">익명 ID 회원가입</h1>
      <p className="mt-1 text-xs text-slate-500">
        실명·이메일·전화번호 없이 익명 ID만으로 가입할 수 있습니다.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">
            익명 ID (3자 이상)
          </label>
          <input
            type="text"
            required
            minLength={3}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="예: blue_campus_26"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            비밀번호 (6자 이상)
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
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
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              학년 (선택)
            </label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="">선택 안 함</option>
              <option value="1학년">1학년</option>
              <option value="2학년">2학년</option>
              <option value="3학년">3학년</option>
              <option value="4학년 이상">4학년 이상</option>
              <option value="대학원">대학원</option>
            </select>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
          <p className="font-semibold">[개인정보 및 학술 연구 이용 동의]</p>
          <p className="mt-1 leading-relaxed text-slate-600">
            수집된 익명 응답과 인구통계 정보는 자기점검 결과 제공 및 IRB 승인
            범위 내 학술 연구 분석에만 사용되며, 개인을 특정할 수 있는 정보는
            수집하지 않습니다.
          </p>
          <label className="mt-2 flex items-center gap-2 font-medium text-slate-800">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            위 내용에 동의합니다. (필수)
          </label>
        </div>

        {error && (
          <p className="rounded-md bg-red-50 p-2.5 text-xs text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-teal-700 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
        >
          {loading ? "가입 처리 중..." : "동의하고 가입하기"}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-slate-500">
        이미 계정이 있나요?{" "}
        <Link href="/login" className="font-medium text-teal-700 hover:underline">
          로그인
        </Link>
      </p>
    </div>
  );
}
