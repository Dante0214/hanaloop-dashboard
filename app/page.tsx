"use client";

import React, { useState, useEffect } from "react";
import Navbar from "../components/dashboard/Navbar";
import OverviewTab from "../components/dashboard/OverviewTab";
import ActivityTab from "../components/dashboard/ActivityTab";
import FactorTab from "../components/dashboard/FactorTab";
import RecipeTab from "../components/dashboard/RecipeTab";
import PostTab from "../components/dashboard/PostTab";

// Import simulated API & types
import {
  initDB,
  fetchActivities,
  fetchEmissionFactors,
  fetchFactorHistory,
  fetchRecipes,
  fetchPosts,
  fetchCompanies,
  fetchCountries,
  saveActivity,
  deleteActivity,
  importActivitiesBunch,
  updateEmissionFactor,
  resetEmissionFactors,
  saveRecipe,
  deleteRecipe,
  createOrUpdatePost,
  deletePost,
  resetAllDataToSeeds,
} from "../lib/api/db";

import {
  ActivityData,
  EmissionFactor,
  EmissionFactorHistory,
  PcfRecipe,
  Post,
  Company,
  Country,
} from "../lib/types";

import {
  BarChart3,
  Database,
  Sliders,
  Layers,
  FileText,
  AlertTriangle,
  Loader2,
  Sparkles,
} from "lucide-react";

type TabType = "overview" | "activities" | "factors" | "recipes" | "posts";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("overview");

  // Global State
  const [activities, setActivities] = useState<ActivityData[]>([]);
  const [factors, setFactors] = useState<EmissionFactor[]>([]);
  const [history, setHistory] = useState<EmissionFactorHistory[]>([]);
  const [recipes, setRecipes] = useState<PcfRecipe[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);

  // Loading & Error States
  const [isLoading, setIsLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const loadAllData = async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    setErrorToast(null);
    try {
      initDB();

      const [
        acts,
        efs,
        hist,
        recs,
        pts,
        comps,
        cntrs,
      ] = await Promise.all([
        fetchActivities(),
        fetchEmissionFactors(),
        fetchFactorHistory(),
        fetchRecipes(),
        fetchPosts(),
        fetchCompanies(),
        fetchCountries(),
      ]);

      setActivities(acts);
      setFactors(efs);
      setHistory(hist);
      setRecipes(recs);
      setPosts(pts);
      setCompanies(comps);
      setCountries(cntrs);
    } catch (err: any) {
      console.error(err);
      setErrorToast("데이터 로드 중 가상 네트워크 에러가 발생했습니다. 새로고침을 시도해 보세요.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData(true);
  }, []);

  useEffect(() => {
    if (errorToast) {
      const timer = setTimeout(() => setErrorToast(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [errorToast]);

  useEffect(() => {
    if (successToast) {
      const timer = setTimeout(() => setSuccessToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [successToast]);

  // 1. Reset all data
  const handleResetAll = async () => {
    if (!confirm("모든 데이터를 지우고 초기의 Seed 데이터 상태로 복구하시겠습니까?")) return;
    setIsResetting(true);
    setErrorToast(null);
    try {
      await resetAllDataToSeeds();
      setSuccessToast("데모 데이터베이스가 성공적으로 Seed 상태로 리셋되었습니다.");
      await loadAllData(false);
      setActiveTab("overview");
    } catch (err: any) {
      setErrorToast(err.message || "리셋 작업에 실패했습니다.");
    } finally {
      setIsResetting(false);
    }
  };

  // 2. Save Activity
  const handleSaveActivity = async (act: Omit<ActivityData, "id"> & { id?: string }) => {
    setErrorToast(null);
    try {
      await saveActivity(act);
      setSuccessToast("활동 데이터가 성공적으로 반영되었습니다.");
      await loadAllData(false);
    } catch (err: any) {
      setErrorToast(err.message || "저장 실패. (10% 확률 모의 네트워크 에러가 발생했습니다. 다시 시도해 주세요)");
      throw err;
    }
  };

  // 3. Delete Activity
  const handleDeleteActivity = async (id: string) => {
    setErrorToast(null);
    try {
      await deleteActivity(id);
      setSuccessToast("활동 데이터를 정상적으로 삭제하였습니다.");
      await loadAllData(false);
    } catch (err: any) {
      setErrorToast(err.message || "삭제 실패. 네트워크를 확인해 주세요.");
    }
  };

  // 4. Import Activities Bunch
  const handleImportBunch = async (list: Omit<ActivityData, "id">[]) => {
    setErrorToast(null);
    try {
      await importActivitiesBunch(list);
      setSuccessToast(`성공적으로 ${list.length}개의 대량 데이터를 임포트 완료하였습니다.`);
      await loadAllData(false);
    } catch (err: any) {
      setErrorToast(err.message || "임포트 오류 발생.");
      throw err;
    }
  };

  // 5. Update Emission Factor
  const handleUpdateFactor = async (factorId: string, value: number, changeNote: string) => {
    setErrorToast(null);
    try {
      await updateEmissionFactor(factorId, value, changeNote);
      setSuccessToast("배출 계수를 갱신하고 새 버전을 등록하였습니다.");
      await loadAllData(false);
    } catch (err: any) {
      setErrorToast(err.message || "배출계수 업데이트 실패. 다시 시도해 주세요.");
      throw err;
    }
  };

  // 6. Reset Factors
  const handleResetFactors = async () => {
    if (!confirm("모든 배출계수를 초기 v1.0 기준치 상태로 리셋하시겠습니까? (이력도 삭제됩니다)")) return;
    setErrorToast(null);
    setIsResetting(true);
    try {
      await resetEmissionFactors();
      setSuccessToast("배출계수 기준치가 원복되었습니다.");
      await loadAllData(false);
    } catch (err: any) {
      setErrorToast(err.message || "배출계수 초기화 실패.");
    } finally {
      setIsResetting(false);
    }
  };

  // 7. Save PCF Recipe
  const handleSaveRecipe = async (recipe: Omit<PcfRecipe, "id"> & { id?: string }) => {
    setErrorToast(null);
    try {
      await saveRecipe(recipe);
      setSuccessToast("PCF 탄소발자국 레시피가 성공적으로 등록되었습니다.");
      await loadAllData(false);
    } catch (err: any) {
      setErrorToast(err.message || "레시피 저장 실패.");
      throw err;
    }
  };

  // 8. Delete PCF Recipe
  const handleDeleteRecipe = async (id: string) => {
    setErrorToast(null);
    try {
      await deleteRecipe(id);
      setSuccessToast("레시피 설계를 삭제하였습니다.");
      await loadAllData(false);
    } catch (err: any) {
      setErrorToast(err.message || "레시피 삭제 실패.");
    }
  };

  // 9. Save Post
  const handleSavePost = async (post: Omit<Post, "id"> & { id?: string }) => {
    setErrorToast(null);
    try {
      await createOrUpdatePost(post);
      setSuccessToast("새로운 ESG 리포트를 성공적으로 포스팅하였습니다.");
      await loadAllData(false);
    } catch (err: any) {
      setErrorToast(err.message || "글 등록 실패. (모의 에러 발생)");
      throw err;
    }
  };

  // 10. Delete Post
  const handleDeletePost = async (id: string) => {
    setErrorToast(null);
    try {
      await deletePost(id);
      setSuccessToast("포스트를 삭제하였습니다.");
      await loadAllData(false);
    } catch (err: any) {
      setErrorToast(err.message || "글 삭제에 실패했습니다.");
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-emerald-950 font-sans antialiased selection:bg-emerald-200 selection:text-emerald-900 flex flex-col">
      {/* 1. Header Navbar */}
      <Navbar onResetAll={handleResetAll} isResetting={isResetting} />

      {/* 2. Error & Success Toast system */}
      <div className="fixed top-20 right-6 z-40 max-w-sm space-y-2 pointer-events-none">
        {errorToast && (
          <div className="pointer-events-auto flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4 shadow-xl shadow-rose-200/50 backdrop-blur-md animate-slideDown font-semibold">
            <AlertTriangle className="h-5 w-5 text-rose-600 flex-shrink-0" />
            <div>
              <h5 className="text-xs font-bold text-rose-900">에러 안내</h5>
              <p className="text-[11px] text-rose-800/80 leading-normal mt-0.5">{errorToast}</p>
            </div>
          </div>
        )}

        {successToast && (
          <div className="pointer-events-auto flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/90 p-4 shadow-xl shadow-emerald-200/50 backdrop-blur-md animate-slideDown font-semibold">
            <Sparkles className="h-5 w-5 text-emerald-600 flex-shrink-0 animate-pulse" />
            <div>
              <h5 className="text-xs font-bold text-emerald-900">성공</h5>
              <p className="text-[11px] text-emerald-800/80 leading-normal mt-0.5">{successToast}</p>
            </div>
          </div>
        )}
      </div>

      {/* 3. Main Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar Tab Navs */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <nav className="sticky top-28 space-y-1.5 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-800/40 mb-4 px-3">
              대시보드 메뉴
            </span>

            {/* Overview */}
            <button
              onClick={() => setActiveTab("overview")}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                activeTab === "overview"
                  ? "bg-gradient-to-r from-emerald-500/10 to-teal-500/5 border border-emerald-300 text-emerald-900 font-extrabold"
                  : "text-emerald-700/60 hover:bg-emerald-50 hover:text-emerald-800"
              }`}
            >
              <BarChart3 className="h-4 w-4 text-emerald-600" />
              <span>종합 모니터링 (Overview)</span>
            </button>

            {/* Activities */}
            <button
              onClick={() => setActiveTab("activities")}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                activeTab === "activities"
                  ? "bg-gradient-to-r from-emerald-500/10 to-teal-500/5 border border-emerald-300 text-emerald-900 font-extrabold"
                  : "text-emerald-700/60 hover:bg-emerald-50 hover:text-emerald-800"
              }`}
            >
              <Database className="h-4 w-4 text-emerald-600" />
              <span>활동 데이터 (Activity Data)</span>
            </button>

            {/* Factors */}
            <button
              onClick={() => setActiveTab("factors")}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                activeTab === "factors"
                  ? "bg-gradient-to-r from-emerald-500/10 to-teal-500/5 border border-emerald-300 text-emerald-900 font-extrabold"
                  : "text-emerald-700/60 hover:bg-emerald-50 hover:text-emerald-800"
              }`}
            >
              <Sliders className="h-4 w-4 text-emerald-600" />
              <span>배출 계수 (Emission Factors)</span>
            </button>

            {/* PCF Recipes */}
            <button
              onClick={() => setActiveTab("recipes")}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                activeTab === "recipes"
                  ? "bg-gradient-to-r from-emerald-500/10 to-teal-500/5 border border-emerald-300 text-emerald-900 font-extrabold"
                  : "text-emerald-700/60 hover:bg-emerald-50 hover:text-emerald-800"
              }`}
            >
              <Layers className="h-4 w-4 text-emerald-600" />
              <span>탄소 발자국 (PCF Recipes)</span>
            </button>

            {/* ESG Posts */}
            <button
              onClick={() => setActiveTab("posts")}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                activeTab === "posts"
                  ? "bg-gradient-to-r from-emerald-500/10 to-teal-500/5 border border-emerald-300 text-emerald-900 font-extrabold"
                  : "text-emerald-700/60 hover:bg-emerald-50 hover:text-emerald-800"
              }`}
            >
              <FileText className="h-4 w-4 text-emerald-600" />
              <span>리포트 & 공지 (ESG Posts)</span>
            </button>
          </nav>
        </aside>

        {/* Right Content Space */}
        <section className="flex-1 min-w-0">
          {isLoading ? (
            <div className="h-96 w-full flex flex-col items-center justify-center gap-3 text-emerald-800/60 font-bold text-xs">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
              <span>데이터를 안전하게 불러오는 중...</span>
            </div>
          ) : (
            <div className="relative">
              {activeTab === "overview" && (
                <OverviewTab
                  activities={activities}
                  factors={factors}
                  companies={companies}
                />
              )}
              {activeTab === "activities" && (
                <ActivityTab
                  activities={activities}
                  factors={factors}
                  companies={companies}
                  onSaveActivity={handleSaveActivity}
                  onDeleteActivity={handleDeleteActivity}
                  onImportBunch={handleImportBunch}
                />
              )}
              {activeTab === "factors" && (
                <FactorTab
                  factors={factors}
                  history={history}
                  onUpdateFactor={handleUpdateFactor}
                  onResetFactors={handleResetFactors}
                  isResetting={isResetting}
                />
              )}
              {activeTab === "recipes" && (
                <RecipeTab
                  recipes={recipes}
                  factors={factors}
                  onSaveRecipe={handleSaveRecipe}
                  onDeleteRecipe={handleDeleteRecipe}
                />
              )}
              {activeTab === "posts" && (
                <PostTab
                  posts={posts}
                  companies={companies}
                  onSavePost={handleSavePost}
                  onDeletePost={handleDeletePost}
                />
              )}
            </div>
          )}
        </section>
      </main>

      {/* 4. Footer */}
      <footer className="w-full border-t border-emerald-100 bg-white py-6 px-6 text-center text-[10px] text-emerald-700/40 font-bold uppercase tracking-wider">
        <span>© 2026 HanaLoop Inc. All Rights Reserved. ESG Carbon Footprint Platform.</span>
      </footer>
    </div>
  );
}
