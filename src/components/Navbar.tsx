"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface UserInfo {
  userId: string;
  username: string;
  role: string;
}

export function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => setUser(data.user ?? null))
      .catch(() => setUser(null));
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="no-print border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link
          href="/"
          className="text-base font-bold tracking-tight text-slate-900"
        >
          마음점검 <span className="text-xs font-normal text-teal-700">대학생 자기점검</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-3 text-sm">
          <Link href="/assess" className="font-medium text-teal-700 hover:underline">
            검사하기
          </Link>
          {user ? (
            <>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                {user.username}
              </span>
              {(user.role === "ADMIN" || user.role === "STAFF") && (
                <Link
                  href="/admin"
                  className="font-medium text-indigo-700 hover:underline"
                >
                  관리자
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="text-slate-600 hover:text-slate-900"
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-slate-700 hover:underline">
                로그인
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800"
              >
                회원가입
              </Link>
              <Link
                href="/admin/login"
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                관리자
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
