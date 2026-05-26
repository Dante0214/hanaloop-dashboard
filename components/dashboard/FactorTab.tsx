"use client";

import React, { useState } from "react";
import { EmissionFactor, EmissionFactorHistory } from "../../lib/types";
import { Settings, History, HelpCircle, ArrowUpRight, CheckCircle2, AlertCircle } from "lucide-react";

interface FactorTabProps {
  factors: EmissionFactor[];
  history: EmissionFactorHistory[];
  onUpdateFactor: (factorId: string, value: number, changeNote: string) => Promise<void>;
  onResetFactors: () => Promise<void>;
  isResetting: boolean;
}

export default function FactorTab({
  factors,
  history,
  onUpdateFactor,
  onResetFactors,
  isResetting,
}: FactorTabProps) {
  // Local Form state
  const [selectedFactorId, setSelectedFactorId] = useState<string>("");
  const [newValue, setNewValue] = useState<string>("");
  const [changeNote, setChangeNote] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const handleSelectFactor = (id: string) => {
    setSelectedFactorId(id);
    const found = factors.find((f) => f.id === id);
    if (found) {
      setNewValue(found.factor.toString());
    } else {
      setNewValue("");
    }
    setChangeNote("");
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    
    if (!selectedFactorId) {
      setErrorMsg("갱신할 배출계수를 선택해 주세요.");
      return;
    }

    const valNum = parseFloat(newValue);
    if (isNaN(valNum) || valNum <= 0) {
      setErrorMsg("배출계수 값은 0보다 큰 숫자여야 합니다.");
      return;
    }

    if (!changeNote.trim()) {
      setErrorMsg("변경 사유를 입력해 주세요.");
      return;
    }

    setIsUpdating(true);
    try {
      await onUpdateFactor(selectedFactorId, valNum, changeNote);
      setSuccessMsg("배출계수가 성공적으로 갱신되었으며 버전이 판올림되었습니다!");
      setChangeNote("");
      const updated = factors.find((f) => f.id === selectedFactorId);
      if (updated) setNewValue(updated.factor.toString());
    } catch (err: any) {
      setErrorMsg(err.message || "배출계수 업데이트 중 오류가 발생했습니다.");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Description Headers */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold text-emerald-950">온실가스 배출 계수 기준치 관리</h3>
          <p className="text-xs text-emerald-700/60">전기, 원소재, 운송 등 활동량 단위를 탄소 배출량(kgCO₂e)으로 변환하는 공식 기준치입니다.</p>
        </div>

        <button
          onClick={onResetFactors}
          disabled={isResetting}
          className="rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 transition"
        >
          {isResetting ? "계수 리셋 중..." : "배출계수 기본값 복원"}
        </button>
      </div>

      {/* Grid: Factors List & Update Panel */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Side: Current active factors cards */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {factors.map((f) => (
              <div
                key={f.id}
                className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition-all hover:border-emerald-300"
              >
                <div className="absolute right-0 top-0 -mr-4 -mt-4 h-16 w-16 rounded-full bg-emerald-500/5 blur-lg"></div>
                <div className="flex items-start justify-between">
                  <div>
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[9px] font-bold tracking-wider ${
                        f.activityType === "전기"
                          ? "bg-cyan-500/10 text-cyan-700 border border-cyan-500/20"
                          : f.activityType === "원소재"
                          ? "bg-amber-500/10 text-amber-700 border border-amber-500/20"
                          : "bg-purple-500/10 text-purple-700 border border-purple-500/20"
                      }`}
                    >
                      {f.activityType}
                    </span>
                    <h4 className="mt-2 text-sm font-bold text-emerald-950">{f.description}</h4>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 rounded-full px-2 py-0.5 border border-emerald-100/50">
                    {f.version}
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-emerald-950 tracking-tight">{f.factor}</span>
                  <span className="text-[10px] text-emerald-700/60 font-bold">{f.unit}</span>
                </div>

                <div className="mt-3 flex items-center justify-between text-[10px] text-emerald-800/40 font-bold border-t border-emerald-50 pt-2">
                  <span>최종 갱신일</span>
                  <span className="font-mono text-emerald-800/80">{f.updatedAt}</span>
                </div>
              </div>
            ))}
          </div>

          {/* History log list */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <h4 className="text-sm font-bold text-emerald-950 flex items-center gap-2 mb-4">
              <History className="h-4 w-4 text-emerald-600" />
              배출 계수 개정 이력 (Revision History)
            </h4>

            {history.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-emerald-100 bg-emerald-50/50 text-emerald-800 font-bold">
                      <th className="py-2.5 px-3">계수구분</th>
                      <th className="py-2.5 px-3">설명</th>
                      <th className="py-2.5 px-3 text-right">이전계수</th>
                      <th className="py-2.5 px-3">단위</th>
                      <th className="py-2.5 px-3 text-center">개정버전</th>
                      <th className="py-2.5 px-3">변경 사유 (Change Note)</th>
                      <th className="py-2.5 px-3 text-right">개정일자</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-50">
                    {history.map((h) => (
                      <tr key={h.id} className="hover:bg-emerald-50/20 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-emerald-800">{h.activityType}</td>
                        <td className="py-2.5 px-3 text-emerald-950 font-semibold">{h.description}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-950">
                          {h.factor}
                        </td>
                        <td className="py-2.5 px-3 text-emerald-700/80 font-semibold">{h.unit}</td>
                        <td className="py-2.5 px-3 text-center font-bold text-emerald-800">
                          <span className="bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.5">{h.version}</span>
                        </td>
                        <td className="py-2.5 px-3 text-emerald-800 font-semibold italic max-w-xs truncate" title={h.changeNote}>
                          {h.changeNote}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-emerald-700/50 font-semibold">{h.updatedAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-emerald-800/40 font-bold border border-dashed border-emerald-100 rounded-xl bg-emerald-50/10">
                아직 개정된 배출계수 이력이 없습니다. 우측 폼을 이용해 첫 업데이트를 기록해보세요.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Update Action Form */}
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm h-fit">
          <h4 className="text-sm font-bold text-emerald-950 flex items-center gap-2 mb-4">
            <Settings className="h-4 w-4 text-emerald-600" />
            배출 계수 개정 (Update Factor)
          </h4>
          <p className="text-xs text-emerald-700/70 leading-normal mb-5">
            지정된 활동의 온실가스 변환 계수를 직접 수정합니다. 개정 시 이력이 영구적으로 로그에 기록되며, 시스템에 연결된 모든 탄소 배출량 및 PCF 탄소발자국 레시피 계산치에 실시간으로 즉각 반영됩니다.
          </p>

          <form onSubmit={handleUpdate} className="space-y-4 text-xs">
            {errorMsg && (
              <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-100 p-3 text-rose-700 font-semibold">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-100 p-3 text-emerald-800 font-semibold">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Selector */}
            <div>
              <label className="block text-[11px] font-bold text-emerald-800 mb-1">대상 배출계수 선택</label>
              <select
                value={selectedFactorId}
                onChange={(e) => handleSelectFactor(e.target.value)}
                className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-950 outline-none focus:border-emerald-500 font-semibold"
              >
                <option value="">-- 배출 계수를 선택하세요 --</option>
                {factors.map((f) => (
                  <option key={f.id} value={f.id}>
                    [{f.activityType}] {f.description} (현재: {f.factor})
                  </option>
                ))}
              </select>
            </div>

            {/* Input Value */}
            <div>
              <label className="block text-[11px] font-bold text-emerald-800 mb-1">새 배출 계수 값 (Factor Value)</label>
              <input
                type="number"
                step="any"
                required
                disabled={!selectedFactorId}
                placeholder="예: 0.456"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-950 font-bold outline-none focus:border-emerald-500 disabled:opacity-50"
              />
            </div>

            {/* Change Note */}
            <div>
              <label className="block text-[11px] font-bold text-emerald-800 mb-1">개정 사유 (Revision Note)</label>
              <textarea
                required
                disabled={!selectedFactorId}
                placeholder="계수 변동 사유 및 근거 출처를 서술하세요. (예: 2025 한전 전력배출계수 공시치 반영)"
                value={changeNote}
                onChange={(e) => setChangeNote(e.target.value)}
                className="w-full h-24 rounded-lg border border-emerald-200 bg-white p-3 text-emerald-950 placeholder-emerald-800/40 outline-none focus:border-emerald-500 disabled:opacity-50 font-semibold"
              />
            </div>

            {/* Info warning */}
            <div className="flex gap-2 rounded-lg bg-amber-50 border border-amber-100 p-3 text-amber-800 leading-normal">
              <HelpCircle className="h-4 w-4 flex-shrink-0 text-amber-500" />
              <span className="text-[10px] font-semibold">
                배출 계수를 갱신하면 현재 적용된 버전에 <span className="font-bold text-amber-700">v0.1</span>이 자동 합산되어 판올림되며 개정 날짜는 오늘로 저장됩니다.
              </span>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isUpdating || !selectedFactorId}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 px-4 py-2.5 text-xs font-bold text-emerald-95 shadow-md shadow-emerald-500/10 transition active:scale-95 disabled:opacity-50"
            >
              <ArrowUpRight className="h-4 w-4 stroke-[3]" />
              {isUpdating ? "배출계수 갱신 중..." : "배출계수 공식 갱신"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
