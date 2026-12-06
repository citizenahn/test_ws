"use client";

import { useState } from "react";

export function ShareControl({ responseId }: { responseId: string }) {
  const [scope, setScope] = useState<"summary" | "full">("summary");
  const [shareUrl, setShareUrl] = useState("");
  const [error, setError] = useState("");

  async function handleShare() {
    setError("");
    const res = await fetch(`/api/responses/${responseId}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shareScope: scope }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "공유 링크 생성에 실패했습니다.");
    } else {
      setShareUrl(`${window.location.origin}/share/${data.shareToken}`);
    }
  }

  return (
    <div className="no-print rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
      <h3 className="text-sm font-bold text-slate-900">
        결과 저장 및 범위 지정 공유
      </h3>
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={scope}
          onChange={(e) =>
            setScope(e.target.value === "full" ? "full" : "summary")
          }
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        >
          <option value="summary">요약 점수·수준만 공유</option>
          <option value="full">상세 피드백 포함 전체 공유</option>
        </select>
        <button
          type="button"
          onClick={handleShare}
          className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900"
        >
          공유 링크 생성
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          인쇄 / PDF 저장
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {shareUrl && (
        <div className="rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700 break-all">
          공유 링크: <span className="font-mono text-teal-800">{shareUrl}</span>
        </div>
      )}
    </div>
  );
}
