"use client";

import React from "react";
import { Flame, RefreshCw, Globe } from "lucide-react";

interface NavbarProps {
  onResetAll: () => Promise<void>;
  isResetting: boolean;
}

export default function Navbar({ onResetAll, isResetting }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-emerald-100 bg-white/80 backdrop-blur-md px-6 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        {/* Left Side: Logo & Subtitle */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-emerald-950 shadow-lg shadow-emerald-500/10">
            <Flame className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-emerald-950">
              HanaLoop <span className="text-emerald-600">GHG Center</span>
            </h1>
            <p className="text-xs text-emerald-800/60 font-semibold">
              ESG & PCF Carbon Dashboard
            </p>
          </div>
        </div>

        {/* Right Side: Global Controls */}
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50/60 px-3 py-1 text-xs font-semibold text-emerald-800 md:flex">
            <Globe className="h-3.5 w-3.5 text-emerald-600" />
            <span>KOREA STANDARD Factor System</span>
          </div>

          <button
            onClick={onResetAll}
            disabled={isResetting}
            className="flex items-center gap-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/60 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-all duration-300 active:scale-95 disabled:opacity-50"
            title="초기 상태 데이터로 리셋"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isResetting ? "animate-spin" : ""}`} />
            {isResetting ? "리셋 중..." : "Seed 초기화"}
          </button>
        </div>
      </div>
    </header>
  );
}
