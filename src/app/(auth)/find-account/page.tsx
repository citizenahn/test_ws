"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function FindAccountPage() {
  const [username, setUsername] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/auth/recover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, recoveryCode, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "비밀번호 재설정에 실패했습니다.");
    } else {
      setMessage("비밀번호가 재설정되었습니다. 새 비밀번호로 로그인해 주세요.");
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold text-slate-900">
        비밀번호 재설정 (복구 코드)
      </h1>
      <p className="mt-1 text-xs text-slate-500">
        가입 시 발급받은 복구 코드를 입력해 새 비밀번호를 설정합니다.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">
            익명 ID
          </label>
          <input
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">
            복구 코드
          </label>
          <input
            type="text"
            required
            value={recoveryCode}
            onChange={(e) => setRecoveryCode(e.target.value)}
            placeholder="예: REC-A1B2C3D4"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">
            새 비밀번호 (6자 이상)
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        {error && (
          <p className="rounded-md bg-red-50 p-2.5 text-xs text-red-700">
            {error}
          </p>
        )}
        {message && (
          <p className="rounded-md bg-teal-50 p-2.5 text-xs text-teal-800">
            {message}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-lg bg-teal-700 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          비밀번호 재설정
        </button>
      </form>

      <div className="mt-4 text-center text-xs text-slate-500">
        <Link href="/login" className="hover:underline">
          로그인으로 돌아가기
        </Link>
      </div>
    </div>
  );
}
