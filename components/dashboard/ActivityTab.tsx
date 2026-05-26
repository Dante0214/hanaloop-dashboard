"use client";

import React, { useState, useMemo } from "react";
import { ActivityData, EmissionFactor, Company, ActivityType } from "../../lib/types";
import { Plus, Edit2, Trash2, Filter, Upload, AlertCircle, Sparkles, X } from "lucide-react";

interface ActivityTabProps {
  activities: ActivityData[];
  factors: EmissionFactor[];
  companies: Company[];
  onSaveActivity: (act: Omit<ActivityData, "id"> & { id?: string }) => Promise<void>;
  onDeleteActivity: (id: string) => Promise<void>;
  onImportBunch: (list: Omit<ActivityData, "id">[]) => Promise<void>;
}

export default function ActivityTab({
  activities,
  factors,
  companies,
  onSaveActivity,
  onDeleteActivity,
  onImportBunch,
}: ActivityTabProps) {
  // Filters & State
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [companyFilter, setCompanyFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAct, setEditingAct] = useState<ActivityData | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    activityType: "전기" as ActivityType,
    description: "한국전력",
    amount: 100,
    unit: "kWh",
    companyId: "c1",
  });

  // Bunch Import State
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importJson, setImportJson] = useState("");
  const [importError, setImportError] = useState("");

  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // 1. Matched description options
  const descriptionOptions = useMemo(() => {
    return factors
      .filter((f) => f.activityType === formData.activityType)
      .map((f) => f.description);
  }, [formData.activityType, factors]);

  // 2. Default unit auto-filler
  const handleTypeChange = (type: ActivityType) => {
    let unit = "kWh";
    let desc = "한국전력";
    if (type === "원소재") {
      unit = "kg";
      desc = "플라스틱 1";
    } else if (type === "운송") {
      unit = "ton-km";
      desc = "트럭";
    }
    setFormData((prev) => ({
      ...prev,
      activityType: type,
      description: desc,
      unit,
    }));
  };

  // 3. Helper: convert factor to emissions
  const getEmissions = (act: ActivityData) => {
    const matchedFactor = factors.find(
      (f) => f.activityType === act.activityType && f.description === act.description
    );
    const factorValue = matchedFactor ? matchedFactor.factor : 0;
    return parseFloat(((act.amount * factorValue) / 1000).toFixed(4));
  };

  // 4. Live Factor preview
  const liveEmissionsPreview = useMemo(() => {
    const matchedFactor = factors.find(
      (f) => f.activityType === formData.activityType && f.description === formData.description
    );
    const factorValue = matchedFactor ? matchedFactor.factor : 0;
    return parseFloat(((formData.amount * factorValue) / 1000).toFixed(4));
  }, [formData, factors]);

  // 5. Open add/edit modal
  const openModal = (act: ActivityData | null = null) => {
    setFormError("");
    if (act) {
      setEditingAct(act);
      setFormData({
        date: act.date,
        activityType: act.activityType,
        description: act.description,
        amount: act.amount,
        unit: act.unit,
        companyId: act.companyId,
      });
    } else {
      setEditingAct(null);
      setFormData({
        date: new Date().toISOString().split("T")[0],
        activityType: "전기",
        description: "한국전력",
        amount: 100,
        unit: "kWh",
        companyId: "c1",
      });
    }
    setIsModalOpen(true);
  };

  // 6. Form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setIsSaving(true);
    try {
      if (formData.amount <= 0) {
        throw new Error("활동량은 0보다 커야 합니다.");
      }
      await onSaveActivity({
        ...formData,
        id: editingAct?.id,
      });
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || "저장 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  // 7. Bunch Import Handler
  const handleImport = async () => {
    setImportError("");
    try {
      const parsed = JSON.parse(importJson);
      if (!Array.isArray(parsed)) {
        throw new Error("데이터 형식이 올바르지 않습니다. JSON 배열 구조여야 합니다.");
      }
      parsed.forEach((item, idx) => {
        if (!item.date || !item.activityType || !item.description || item.amount === undefined || !item.companyId) {
          throw new Error(`[라인 ${idx + 1}] 필수 값이 유실되었습니다.`);
        }
      });
      await onImportBunch(parsed);
      setImportJson("");
      setIsImportOpen(false);
    } catch (err: any) {
      setImportError(err.message || "JSON 파싱 오류가 발생했습니다.");
    }
  };

  const handleInsertSampleJson = () => {
    const sample = [
      {
        date: "2025-05-15",
        activityType: "전기",
        description: "한국전력",
        amount: 550,
        unit: "kWh",
        companyId: "c1",
      },
      {
        date: "2025-05-20",
        activityType: "원소재",
        description: "플라스틱 2",
        amount: 120,
        unit: "kg",
        companyId: "c2",
      },
    ];
    setImportJson(JSON.stringify(sample, null, 2));
  };

  // 9. Filter activities
  const filteredActivities = useMemo(() => {
    return activities
      .filter((act) => {
        const matchesType = typeFilter === "all" || act.activityType === typeFilter;
        const matchesCompany = companyFilter === "all" || act.companyId === companyFilter;
        const matchesSearch =
          act.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          act.activityType.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesType && matchesCompany && matchesSearch;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [activities, typeFilter, companyFilter, searchQuery]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Table Title & Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold text-emerald-950">활동 데이터 관리 (Activity Log)</h3>
          <p className="text-xs text-emerald-800/60">온실가스 산정의 원천이 되는 원부자재 사용량 및 탄소 배출량을 추적합니다.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsImportOpen(!isImportOpen)}
            className="flex items-center gap-2 rounded-lg bg-emerald-50/60 border border-emerald-200/80 hover:bg-emerald-100/60 px-3 py-2 text-xs font-semibold text-emerald-800 transition"
          >
            <Upload className="h-4 w-4" />
            <span>대량 임포트</span>
          </button>
          
          <button
            onClick={() => openModal()}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 px-4 py-2 text-xs font-bold text-emerald-95 shadow-md shadow-emerald-500/10 transition active:scale-95"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>활동 데이터 추가</span>
          </button>
        </div>
      </div>

      {/* Bunch Import Card */}
      {isImportOpen && (
        <div className="rounded-xl border border-emerald-100 bg-white p-5 space-y-4 animate-slideDown shadow-sm">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-emerald-900 flex items-center gap-2">
              <Upload className="h-4 w-4" />
              대량 데이터 JSON 임포트
            </h4>
            <button
              onClick={handleInsertSampleJson}
              className="text-[10px] bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/60 px-2 py-0.5 rounded transition font-semibold"
            >
              예제 템플릿 삽입
            </button>
          </div>
          <p className="text-xs text-emerald-700/70 leading-normal">
            아래에 JSON 배열 형식으로 데이터를 붙여넣으세요. 날짜(date), 유형(activityType), 설명(description), 값(amount), 회사 ID(companyId)는 필수 항목입니다.
          </p>

          <textarea
            value={importJson}
            onChange={(e) => setImportJson(e.target.value)}
            placeholder='[{"date": "2025-05-15", "activityType": "전기", "description": "한국전력", "amount": 100, "unit": "kWh", "companyId": "c1"}]'
            className="w-full h-32 rounded-lg border border-emerald-200 bg-emerald-50/20 p-3 font-mono text-xs text-emerald-950 placeholder-emerald-800/40 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />

          {importError && (
            <div className="flex items-center gap-2 text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-lg p-2 font-semibold">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>{importError}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 text-xs">
            <button
              onClick={() => setIsImportOpen(false)}
              className="px-3 py-1.5 rounded bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-700 font-semibold"
            >
              취소
            </button>
            <button
              onClick={handleImport}
              className="px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold"
            >
              임포트 적용
            </button>
          </div>
        </div>
      )}

      {/* Filters Area */}
      <div className="flex flex-col gap-4 rounded-xl border border-emerald-100 bg-white p-4 md:flex-row md:items-center shadow-sm">
        {/* Search */}
        <div className="flex-1">
          <input
            type="text"
            placeholder="활동 설명 검색 (예: 한국전력, 플라스틱...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-emerald-200 bg-white px-3.5 py-2 text-xs text-emerald-950 placeholder-emerald-800/40 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <Filter className="h-3.5 w-3.5" />
            <span>필터:</span>
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-emerald-800 outline-none hover:border-emerald-500/30 font-semibold"
          >
            <option value="all">모든 활동 유형</option>
            <option value="전기">전기</option>
            <option value="원소재">원소재</option>
            <option value="운송">운송</option>
          </select>

          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-emerald-800 outline-none hover:border-emerald-500/30 font-semibold"
          >
            <option value="all">모든 소속 기업</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Activity Table */}
      <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-emerald-100 bg-emerald-50/50 font-bold text-emerald-800">
                <th className="px-6 py-3.5">활동 날짜</th>
                <th className="px-6 py-3.5">구분</th>
                <th className="px-6 py-3.5">활동 설명</th>
                <th className="px-6 py-3.5 text-right">활동량</th>
                <th className="px-6 py-3.5">단위</th>
                <th className="px-6 py-3.5">소속 기업</th>
                <th className="px-6 py-3.5 text-right">환산 배출량 (tCO₂e)</th>
                <th className="px-6 py-3.5 text-center">액션</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-50">
              {filteredActivities.length > 0 ? (
                filteredActivities.map((act) => {
                  const companyName = companies.find((c) => c.id === act.companyId)?.name || act.companyId;
                  const co2 = getEmissions(act);
                  return (
                    <tr key={act.id} className="hover:bg-emerald-50/20 transition-colors">
                      <td className="px-6 py-3.5 font-mono text-emerald-800 font-semibold">{act.date}</td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            act.activityType === "전기"
                              ? "bg-cyan-500/10 text-cyan-700 border border-cyan-500/20"
                              : act.activityType === "원소재"
                              ? "bg-amber-500/10 text-amber-700 border border-amber-500/20"
                              : "bg-purple-500/10 text-purple-700 border border-purple-500/20"
                          }`}
                        >
                          {act.activityType}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 font-bold text-emerald-950">{act.description}</td>
                      <td className="px-6 py-3.5 text-right font-extrabold text-emerald-950">
                        {act.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-emerald-700">{act.unit}</td>
                      <td className="px-6 py-3.5 text-emerald-800 font-bold">{companyName}</td>
                      <td className="px-6 py-3.5 text-right font-black text-emerald-950 text-sm">
                        {co2.toLocaleString(undefined, { minimumFractionDigits: 4 })}
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openModal(act)}
                            className="rounded p-1 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 transition"
                            title="수정"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm("정말로 이 활동 데이터를 삭제하시겠습니까?")) {
                                onDeleteActivity(act.id);
                              }
                            }}
                            className="rounded p-1 text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition"
                            title="삭제"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-emerald-800/40 font-bold">
                    조건에 매칭되는 활동 데이터가 존재하지 않습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Light CRUD Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="relative w-full max-w-md rounded-2xl border border-emerald-100 bg-white p-6 shadow-2xl animate-scaleUp">
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-stone-400 hover:bg-stone-50 hover:text-stone-600 transition"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header */}
            <div className="mb-6">
              <h4 className="text-base font-bold text-emerald-950">
                {editingAct ? "활동 데이터 수정" : "새 활동 데이터 등록"}
              </h4>
              <p className="text-xs text-emerald-700/60 mt-0.5">활동 정보를 기입하고 배출량 변화를 실시간으로 확인하세요.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-100 p-3 text-xs text-rose-700 font-semibold">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Company Selection */}
              <div>
                <label className="block text-[11px] font-bold text-emerald-800 mb-1">소속 기업</label>
                <select
                  value={formData.companyId}
                  onChange={(e) => setFormData((prev) => ({ ...prev, companyId: e.target.value }))}
                  className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-emerald-950 outline-none focus:border-emerald-500 font-semibold"
                >
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="block text-[11px] font-bold text-emerald-800 mb-1">활동 날짜</label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
                  className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-emerald-950 font-mono outline-none focus:border-emerald-500 font-semibold"
                />
              </div>

              {/* Activity Type */}
              <div>
                <label className="block text-[11px] font-bold text-emerald-800 mb-1">활동 유형</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["전기", "원소재", "운송"] as ActivityType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleTypeChange(t)}
                      className={`rounded-lg py-1.5 text-xs font-bold border transition ${
                        formData.activityType === t
                          ? "bg-emerald-500/10 border-emerald-500 text-emerald-800"
                          : "bg-stone-50 border-stone-200 text-stone-500 hover:border-emerald-300 hover:text-emerald-800"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[11px] font-bold text-emerald-800 mb-1">상세 설명 / 배출 계수 연결</label>
                <select
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-emerald-950 outline-none focus:border-emerald-500 font-semibold"
                >
                  {descriptionOptions.map((desc) => (
                    <option key={desc} value={desc}>
                      {desc}
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount & Unit */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-emerald-800 mb-1">활동량</label>
                  <input
                    type="number"
                    step="any"
                    required
                    min="0.0001"
                    value={formData.amount}
                    onChange={(e) => setFormData((prev) => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                    className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-emerald-950 font-extrabold outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-800 mb-1">단위</label>
                  <input
                    type="text"
                    disabled
                    value={formData.unit}
                    className="w-full rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs text-emerald-600 font-extrabold outline-none"
                  />
                </div>
              </div>

              {/* Real-time preview */}
              <div className="rounded-xl bg-emerald-50/50 border border-emerald-100/80 p-3.5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-800/40 font-bold block uppercase">Live Calculation</span>
                  <span className="text-xs text-emerald-800 font-bold">예상 온실가스 배출량</span>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1.5 text-xs text-cyan-800 bg-cyan-50 rounded px-2.5 py-0.5 border border-cyan-100">
                    <Sparkles className="h-3.5 w-3.5 animate-pulse text-cyan-600" />
                    <span className="font-extrabold">{liveEmissionsPreview.toLocaleString()} tCO₂e</span>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg bg-stone-50 border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2 text-xs font-bold text-emerald-950 transition hover:from-emerald-400 hover:to-teal-400 active:scale-95 disabled:opacity-50"
                >
                  {isSaving ? "저장 중..." : "저장 완료"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
