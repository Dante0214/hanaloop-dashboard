"use client";

import React, { useState, useEffect } from "react";
import { Flame, Globe, RefreshCw, Loader2 } from "lucide-react";
import OverviewTab from "../../components/dashboard/OverviewTab";

// Import DB APIs
import {
  initDB,
  fetchActivities,
  fetchEmissionFactors,
  fetchCompanies,
  resetAllDataToSeeds,
} from "../../lib/api/db";

import { ActivityData, EmissionFactor, Company } from "../../lib/types";

export default function OverviewOnlyPage() {
  // Global State
  const [activities, setActivities] = useState<ActivityData[]>([]);
  const [factors, setFactors] = useState<EmissionFactor[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  
  // Loading State
  const [isLoading, setIsLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);

  // Load Database
  const loadData = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    try {
      initDB();
      const [acts, efs, comps] = await Promise.all([
        fetchActivities(),
        fetchEmissionFactors(),
        fetchCompanies(),
      ]);
      setActivities(acts);
      setFactors(efs);
      setCompanies(comps);
    } catch (err) {
      console.error("데이터 로드 오류:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData(true);
  }, []);

  // Seed Reset handler
  const handleResetAll = async () => {
    if (!confirm("모든 데이터를 초기 Seed 상태로 리셋하시겠습니까?")) return;
    setIsResetting(true);
    try {
      await resetAllDataToSeeds();
      await loadData(false);
    } catch (err) {
      console.error("리셋 실패:", err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-emerald-955 font-sans antialiased flex flex-col">
      {/* Navbar Section */}
      <header className="sticky top-0 z-50 w-full border-b border-emerald-100 bg-white/85 backdrop-blur-md px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-emerald-95 shadow-md shadow-emerald-500/10">
              <Flame className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-emerald-955">
                HanaLoop <span className="text-emerald-600">Overview Panel</span>
              </h1>
              <p className="text-xs text-emerald-800/60 font-bold">OverviewTab 컴포넌트 연동형 페이지</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50/60 px-3 py-1 text-xs font-semibold text-emerald-800 md:flex">
              <Globe className="h-3.5 w-3.5 text-emerald-600" />
              <span>Component Import Page</span>
            </div>

            <button
              onClick={handleResetAll}
              disabled={isResetting}
              className="flex items-center gap-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isResetting ? "animate-spin" : ""}`} />
              <span>Seed 데이터 리셋</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8">
        {isLoading ? (
          <div className="h-96 w-full flex flex-col items-center justify-center gap-3 text-emerald-800/60 font-bold text-xs">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
            <span>종합 모니터링 데이터를 집계하는 중...</span>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Page Title Header */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-emerald-955">실시간 탄소 모니터링 리포트</h2>
                <p className="text-xs text-emerald-700/60 mt-0.5">외부 OverviewTab 컴포넌트를 주입받아 렌더링한 종합 현황판입니다.</p>
              </div>
            </div>

            {/* Render Component */}
            <OverviewTab
              activities={activities}
              factors={factors}
              companies={companies}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-emerald-100 bg-white py-6 px-6 text-center text-[10px] text-emerald-700/40 font-bold uppercase tracking-wider mt-auto">
        <span>© 2026 HanaLoop Inc. Componentized Overview Page.</span>
      </footer>
    </div>
  );
}
