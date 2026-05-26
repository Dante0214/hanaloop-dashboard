"use client";

import React, { useState, useMemo } from "react";
import { PcfRecipe, EmissionFactor } from "../../lib/types";
import { Plus, Trash2, Layers, AlertCircle, X, Sparkles, Activity } from "lucide-react";

interface RecipeTabProps {
  recipes: PcfRecipe[];
  factors: EmissionFactor[];
  onSaveRecipe: (recipe: Omit<PcfRecipe, "id"> & { id?: string }) => Promise<void>;
  onDeleteRecipe: (id: string) => Promise<void>;
}

export default function RecipeTab({
  recipes,
  factors,
  onSaveRecipe,
  onDeleteRecipe,
}: RecipeTabProps) {
  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [recipeName, setRecipeName] = useState("");
  const [targetProduct, setTargetProduct] = useState("");
  
  const [plastic1Qty, setPlastic1Qty] = useState<number>(0.15);
  const [plastic2Qty, setPlastic2Qty] = useState<number>(0.05);
  const [electricityQty, setElectricityQty] = useState<number>(0.3);
  const [logisticsQty, setLogisticsQty] = useState<number>(0.1);

  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // 1. Live factor finder helper
  const getFactor = (desc: string) => {
    const found = factors.find((f) => f.description === desc);
    return found ? found.factor : 0;
  };

  // 2. Main calculator
  const computePcf = (recipe: PcfRecipe) => {
    let materialsCo2 = 0;
    let energyCo2 = 0;
    let logisticsCo2 = 0;

    const materialsList = recipe.materials.map((m) => {
      const factor = getFactor(m.materialName);
      const co2 = m.qty * factor;
      materialsCo2 += co2;
      return { name: m.materialName, qty: m.qty, co2 };
    });

    const energyList = recipe.energy.map((e) => {
      const factor = getFactor(e.energyName);
      const co2 = e.qty * factor;
      energyCo2 += co2;
      return { name: e.energyName, qty: e.qty, co2 };
    });

    const logisticsList = recipe.logistics.map((l) => {
      const factor = getFactor(l.transitName);
      const co2 = l.qty * factor;
      logisticsCo2 += co2;
      return { name: l.transitName, qty: l.qty, co2 };
    });

    const totalCo2 = materialsCo2 + energyCo2 + logisticsCo2;

    return {
      materialsCo2: parseFloat(materialsCo2.toFixed(4)),
      energyCo2: parseFloat(energyCo2.toFixed(4)),
      logisticsCo2: parseFloat(logisticsCo2.toFixed(4)),
      totalCo2: parseFloat(totalCo2.toFixed(4)),
      materialsList,
      energyList,
      logisticsList,
    };
  };

  // 3. Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setIsSaving(true);

    if (!recipeName.trim() || !targetProduct.trim()) {
      setFormError("레시피 이름과 대상 제품명을 모두 기입하세요.");
      setIsSaving(false);
      return;
    }

    try {
      const newRecipe: Omit<PcfRecipe, "id"> = {
        name: recipeName,
        targetProduct: targetProduct,
        materials: [
          { materialName: "플라스틱 1", qty: plastic1Qty },
          { materialName: "플라스틱 2", qty: plastic2Qty },
        ],
        energy: [
          { energyName: "한국전력", qty: electricityQty },
        ],
        logistics: [
          { transitName: "트럭", qty: logisticsQty },
        ],
      };

      await onSaveRecipe(newRecipe);
      setIsModalOpen(false);
      
      setRecipeName("");
      setTargetProduct("");
      setPlastic1Qty(0.15);
      setPlastic2Qty(0.05);
      setElectricityQty(0.3);
      setLogisticsQty(0.1);
    } catch (err: any) {
      setFormError(err.message || "레시피 저장 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title & Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold text-emerald-955">제품 탄소 발자국 관리 (PCF Recipes)</h3>
          <p className="text-xs text-emerald-700/60">제조에 소요되는 원자재와 에너지, 물류 투입 비중을 근거로 제품 1단위당 총 탄소배출량(kgCO₂e)을 실시간으로 추계합니다.</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 px-4 py-2 text-xs font-bold text-emerald-95 shadow-md shadow-emerald-500/10 transition active:scale-95"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>새 탄소 발자국 레시피 설계</span>
        </button>
      </div>

      {/* Recipes Cards Layout */}
      <div className="grid gap-6 md:grid-cols-2">
        {recipes.map((recipe) => {
          const calc = computePcf(recipe);
          return (
            <div
              key={recipe.id}
              className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all"
            >
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-base font-bold text-emerald-955 tracking-tight">{recipe.name}</h4>
                  <p className="text-xs text-emerald-700/70 mt-0.5 font-semibold">제품명: {recipe.targetProduct}</p>
                </div>
                
                <button
                  onClick={() => {
                    if (confirm(`'${recipe.name}' 레시피 설계를 영구 삭제하시겠습니까?`)) {
                      onDeleteRecipe(recipe.id);
                    }
                  }}
                  className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600 transition"
                  title="레시피 삭제"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {/* Core Stat: Total Footprint */}
              <div className="my-6 rounded-xl bg-emerald-50/50 border border-emerald-100 p-4 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                  <Activity className="h-4 w-4 text-emerald-500 animate-pulse" />
                  <span>단위 탄소 배출량</span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-emerald-950 tracking-tight">{calc.totalCo2}</span>
                  <span className="text-[10px] text-emerald-600 font-bold ml-1">kgCO₂e / unit</span>
                </div>
              </div>

              {/* Contributors Progress Bars */}
              <div className="space-y-4">
                <div className="text-[10px] uppercase font-bold text-emerald-800/40 tracking-wider">탄소 배출 기여도 (Contribution Breakdown)</div>
                
                {/* Material Contribution */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-amber-600 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded bg-amber-400"></span>
                      원소재 기여
                    </span>
                    <span className="text-emerald-950 font-bold">
                      {calc.materialsCo2} kgCO₂e ({calc.totalCo2 > 0 ? ((calc.materialsCo2 / calc.totalCo2) * 100).toFixed(0) : 0}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded bg-emerald-50 overflow-hidden">
                    <div
                      style={{ width: `${calc.totalCo2 > 0 ? (calc.materialsCo2 / calc.totalCo2) * 100 : 0}%` }}
                      className="h-full bg-amber-400 rounded"
                    ></div>
                  </div>
                </div>

                {/* Energy Contribution */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-cyan-600 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded bg-cyan-400"></span>
                      생성/에너지 기여
                    </span>
                    <span className="text-emerald-950 font-bold">
                      {calc.energyCo2} kgCO₂e ({calc.totalCo2 > 0 ? ((calc.energyCo2 / calc.totalCo2) * 100).toFixed(0) : 0}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded bg-emerald-50 overflow-hidden">
                    <div
                      style={{ width: `${calc.totalCo2 > 0 ? (calc.energyCo2 / calc.totalCo2) * 100 : 0}%` }}
                      className="h-full bg-cyan-400 rounded"
                    ></div>
                  </div>
                </div>

                {/* Logistics Contribution */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-purple-600 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded bg-purple-400"></span>
                      배송/물류 기여
                    </span>
                    <span className="text-emerald-950 font-bold">
                      {calc.logisticsCo2} kgCO₂e ({calc.totalCo2 > 0 ? ((calc.logisticsCo2 / calc.totalCo2) * 100).toFixed(0) : 0}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded bg-emerald-50 overflow-hidden">
                    <div
                      style={{ width: `${calc.totalCo2 > 0 ? (calc.logisticsCo2 / calc.totalCo2) * 100 : 0}%` }}
                      className="h-full bg-purple-400 rounded"
                    ></div>
                  </div>
                </div>
              </div>

              {/* Recipe breakdown */}
              <div className="mt-5 border-t border-emerald-50 pt-3 text-[11px] text-emerald-800/40 space-y-1 font-semibold">
                <div className="flex justify-between">
                  <span>사용 원료량:</span>
                  <span className="text-emerald-800 font-bold">플라스틱 1 ({recipe.materials[0]?.qty}kg) / 플라스틱 2 ({recipe.materials[1]?.qty}kg)</span>
                </div>
                <div className="flex justify-between">
                  <span>생성 전력량:</span>
                  <span className="text-emerald-800 font-bold">한국전력 ({recipe.energy[0]?.qty}kWh)</span>
                </div>
                <div className="flex justify-between">
                  <span>운송 물류량:</span>
                  <span className="text-emerald-800 font-bold">트럭 ({recipe.logistics[0]?.qty}ton-km)</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Glassmorphic Recipe Builder Modal */}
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
              <h4 className="text-base font-bold text-emerald-955 flex items-center gap-2">
                <Layers className="h-5 w-5 text-emerald-600" />
                제품 탄소 발자국 레시피 설계
              </h4>
              <p className="text-xs text-emerald-700/60 mt-0.5 font-semibold">제품 제작 시의 고유 원료량과 전력, 이동거리를 지정하여 탄소를 사전 예측합니다.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {formError && (
                <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-100 p-3 text-rose-700 font-semibold">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Recipe Name */}
              <div>
                <label className="block text-[11px] font-bold text-emerald-800 mb-1">레시피 이름 (Recipe Name)</label>
                <input
                  type="text"
                  required
                  placeholder="예: 재생 플라스틱 친환경 생수병 v1"
                  value={recipeName}
                  onChange={(e) => setRecipeName(e.target.value)}
                  className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-950 font-semibold outline-none focus:border-emerald-500"
                />
              </div>

              {/* Target Product */}
              <div>
                <label className="block text-[11px] font-bold text-emerald-800 mb-1">대상 제품명 (Target Product Name)</label>
                <input
                  type="text"
                  required
                  placeholder="예: 500ml 친환경 PET 병"
                  value={targetProduct}
                  onChange={(e) => setTargetProduct(e.target.value)}
                  className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-950 font-semibold outline-none focus:border-emerald-500"
                />
              </div>

              {/* Ingredients Inputs */}
              <div className="border-t border-emerald-50 pt-4 space-y-3.5">
                <span className="block text-[10px] font-bold uppercase text-emerald-800/40 tracking-wider">소요 원부자재/에너지량 기입</span>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-800 mb-1">플라스틱 1 투입량 (kg)</label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={plastic1Qty}
                      onChange={(e) => setPlastic1Qty(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-950 font-semibold outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-800 mb-1">플라스틱 2 투입량 (kg)</label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={plastic2Qty}
                      onChange={(e) => setPlastic2Qty(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-950 font-semibold outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-800 mb-1">한전 전력 사용량 (kWh)</label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={electricityQty}
                      onChange={(e) => setElectricityQty(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-950 font-semibold outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-800 mb-1">트럭 물류 거리 (ton-km)</label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={logisticsQty}
                      onChange={(e) => setLogisticsQty(parseFloat(e.target.value) || 0)}
                      className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-950 font-semibold outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Real-time PCF preview */}
              {(() => {
                const p1Factor = getFactor("플라스틱 1");
                const p2Factor = getFactor("플라스틱 2");
                const elecFactor = getFactor("한국전력");
                const truckFactor = getFactor("트럭");

                const totalPreview = parseFloat(
                  (plastic1Qty * p1Factor + plastic2Qty * p2Factor + electricityQty * elecFactor + logisticsQty * truckFactor).toFixed(4)
                );

                return (
                  <div className="rounded-xl bg-amber-50 border border-amber-100 p-3.5 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-amber-800/40 font-bold block uppercase">Live Pre-calculation</span>
                      <span className="text-xs text-amber-800 font-bold">예상 탄소 발자국 총량</span>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 rounded px-2.5 py-0.5 border border-emerald-100">
                        <Sparkles className="h-3.5 w-3.5 animate-pulse text-emerald-600" />
                        <span className="font-extrabold">{totalPreview} kgCO₂e</span>
                      </div>
                    </div>
                  </div>
                );
              })()}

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
                  {isSaving ? "설계 중..." : "설계 완료 저장"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
