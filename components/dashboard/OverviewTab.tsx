"use client";

import React, { useMemo } from "react";
import { ActivityData, EmissionFactor, Company } from "../../lib/types";
import { TrendingUp, Layers, Zap, Truck, Sparkles, Building2 } from "lucide-react";

interface OverviewTabProps {
  activities: ActivityData[];
  factors: EmissionFactor[];
  companies: Company[];
}

export default function OverviewTab({ activities, factors, companies }: OverviewTabProps) {
  // 1. Helper: Calculate emissions for a single activity (in tons CO2e)
  const getEmissions = (act: ActivityData) => {
    const matchedFactor = factors.find(
      (f) => f.activityType === act.activityType && f.description === act.description
    );
    const factorValue = matchedFactor ? matchedFactor.factor : 0;
    return (act.amount * factorValue) / 1000;
  };

  // 2. Stats calculations
  const stats = useMemo(() => {
    let total = 0;
    let electricity = 0;
    let material = 0;
    let logistics = 0;

    activities.forEach((act) => {
      const e = getEmissions(act);
      total += e;
      if (act.activityType === "전기") electricity += e;
      else if (act.activityType === "원소재") material += e;
      else if (act.activityType === "운송") logistics += e;
    });

    return {
      total: parseFloat(total.toFixed(2)),
      electricity: parseFloat(electricity.toFixed(2)),
      material: parseFloat(material.toFixed(2)),
      logistics: parseFloat(logistics.toFixed(2)),
      totalCount: activities.length,
    };
  }, [activities, factors]);

  // 3. Chart 1: Monthly emissions trend (for 2025 Jan ~ Aug)
  const monthlyData = useMemo(() => {
    const months = ["2025-01", "2025-02", "2025-03", "2025-04", "2025-05", "2025-06", "2025-07", "2025-08"];
    const emissionsMap: Record<string, number> = {};
    months.forEach((m) => {
      emissionsMap[m] = 0;
    });

    activities.forEach((act) => {
      const m = act.date.substring(0, 7);
      if (emissionsMap[m] !== undefined) {
        emissionsMap[m] += getEmissions(act);
      }
    });

    return months.map((m) => ({
      label: m.substring(5) + "월",
      value: parseFloat(emissionsMap[m].toFixed(2)),
    }));
  }, [activities, factors]);

  const maxMonthlyVal = Math.max(...monthlyData.map((d) => d.value), 1);

  // 4. Chart 2: Company comparison
  const companyData = useMemo(() => {
    const companyTotals: Record<string, { name: string; emissions: number }> = {};
    
    companies.forEach(c => {
      companyTotals[c.id] = { name: c.name, emissions: 0 };
    });

    activities.forEach((act) => {
      if (companyTotals[act.companyId]) {
        companyTotals[act.companyId].emissions += getEmissions(act);
      }
    });

    return Object.values(companyTotals).map(c => ({
      name: c.name,
      value: parseFloat(c.emissions.toFixed(2)),
    }));
  }, [activities, factors, companies]);

  const maxCompanyVal = Math.max(...companyData.map((d) => d.value), 1);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Stat Cards Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total GHG */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-100/80 bg-white p-6 shadow-sm transition-all duration-300 hover:border-emerald-300 hover:shadow-md">
          <div className="absolute right-0 top-0 -mr-6 -mt-6 h-24 w-24 rounded-full bg-emerald-500/5 blur-xl"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Total Emissions</span>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-emerald-950 tracking-tight">
              {stats.total.toLocaleString()} <span className="text-sm font-semibold text-emerald-600">tCO₂e</span>
            </h3>
            <p className="mt-1 text-xs text-emerald-800/60 font-semibold">실시간 집계된 탄소 총량</p>
          </div>
        </div>

        {/* Card 2: Electricity */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-100/80 bg-white p-6 shadow-sm transition-all duration-300 hover:border-cyan-300 hover:shadow-md">
          <div className="absolute right-0 top-0 -mr-6 -mt-6 h-24 w-24 rounded-full bg-cyan-500/5 blur-xl"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-600">전기 배출량 (Scope 2)</span>
            <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-600">
              <Zap className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-emerald-950 tracking-tight">
              {stats.electricity.toLocaleString()} <span className="text-sm font-semibold text-cyan-600">tCO₂e</span>
            </h3>
            <p className="mt-1 text-xs text-cyan-800/60 font-semibold">
              {stats.total > 0 ? ((stats.electricity / stats.total) * 100).toFixed(1) : 0}% 비율 점유
            </p>
          </div>
        </div>

        {/* Card 3: Raw Materials */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-100/80 bg-white p-6 shadow-sm transition-all duration-300 hover:border-amber-300 hover:shadow-md">
          <div className="absolute right-0 top-0 -mr-6 -mt-6 h-24 w-24 rounded-full bg-amber-500/5 blur-xl"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">원소재 배출량 (Scope 3)</span>
            <div className="rounded-lg bg-amber-500/10 p-2 text-amber-400">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-emerald-950 tracking-tight">
              {stats.material.toLocaleString()} <span className="text-sm font-semibold text-amber-600">tCO₂e</span>
            </h3>
            <p className="mt-1 text-xs text-amber-800/60 font-semibold">
              {stats.total > 0 ? ((stats.material / stats.total) * 100).toFixed(1) : 0}% 비율 점유
            </p>
          </div>
        </div>

        {/* Card 4: Logistics */}
        <div className="relative overflow-hidden rounded-2xl border border-emerald-100/80 bg-white p-6 shadow-sm transition-all duration-300 hover:border-purple-300 hover:shadow-md">
          <div className="absolute right-0 top-0 -mr-6 -mt-6 h-24 w-24 rounded-full bg-purple-500/5 blur-xl"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600">운송 배출량 (Scope 3)</span>
            <div className="rounded-lg bg-purple-500/10 p-2 text-purple-400">
              <Truck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-emerald-950 tracking-tight">
              {stats.logistics.toLocaleString()} <span className="text-sm font-semibold text-purple-600">tCO₂e</span>
            </h3>
            <p className="mt-1 text-xs text-purple-800/60 font-semibold">
              {stats.total > 0 ? ((stats.logistics / stats.total) * 100).toFixed(1) : 0}% 비율 점유
            </p>
          </div>
        </div>
      </div>

      {/* 2. Visual Charts Container */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Chart A: Monthly Emissions Trend Line Chart */}
        <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h4 className="text-base font-bold text-emerald-950">2025 월별 배출량 추이</h4>
              <p className="text-xs text-emerald-700/60">전력, 원소재, 물류의 총 월간 온실가스 집계 (tCO₂e)</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-800 bg-emerald-50 rounded-full px-2.5 py-1 font-bold">
              <Sparkles className="h-3 w-3 animate-spin text-emerald-500" />
              <span>실시간 계산됨</span>
            </div>
          </div>

          <div className="relative h-64 w-full">
            <svg viewBox="0 0 500 220" className="h-full w-full overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="50%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((r, i) => (
                <line
                  key={i}
                  x1="30"
                  y1={20 + r * 160}
                  x2="480"
                  y2={20 + r * 160}
                  className="stroke-emerald-100"
                  strokeWidth="1"
                  strokeDasharray="4"
                />
              ))}

              {/* Line path */}
              {(() => {
                const points = monthlyData.map((d, index) => {
                  const x = 30 + (index * (450 / 7));
                  const y = 180 - (d.value / maxMonthlyVal) * 150;
                  return { x, y };
                });

                if (points.length === 0) return null;

                const pathD = points.reduce((acc, p, i) => {
                  return acc + (i === 0 ? `M ${p.x} ${p.y}` : ` L ${p.x} ${p.y}`);
                }, "");

                const areaD = pathD + ` L ${points[points.length - 1].x} 180 L ${points[0].x} 180 Z`;

                return (
                  <>
                    <path d={areaD} fill="url(#chartGradient)" />
                    <path
                      d={pathD}
                      fill="none"
                      stroke="url(#lineGrad)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-dash"
                    />
                    {points.map((p, i) => (
                      <g key={i} className="group cursor-pointer">
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="5.5"
                          className="fill-emerald-500 stroke-white shadow-md"
                          strokeWidth="2.5"
                        />
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="12"
                          className="fill-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                        <text
                          x={p.x}
                          y={p.y - 12}
                          textAnchor="middle"
                          className="fill-emerald-900 text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity bg-emerald-50 px-1 py-0.5 rounded border border-emerald-100 shadow-sm"
                        >
                          {monthlyData[i].value}
                        </text>
                      </g>
                    ))}
                  </>
                );
              })()}

              {/* X Axis Labels */}
              {monthlyData.map((d, i) => (
                <text
                  key={i}
                  x={30 + (i * (450 / 7))}
                  y="205"
                  textAnchor="middle"
                  className="fill-emerald-800/60 text-[9px] font-bold"
                >
                  {d.label}
                </text>
              ))}

              {/* Y Axis Max Label */}
              <text x="25" y="24" textAnchor="end" className="fill-emerald-800/50 text-[8px] font-bold">
                {maxMonthlyVal.toFixed(0)}
              </text>
              <text x="25" y="184" textAnchor="end" className="fill-emerald-800/50 text-[8px] font-bold">
                0
              </text>
            </svg>
          </div>
        </div>

        {/* Chart B: Category Allocation & Company Breakdown */}
        <div className="flex flex-col gap-6">
          {/* Card: Share of Emissions (Donut) */}
          <div className="flex-1 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <h4 className="text-base font-bold text-emerald-950">활동 구분별 비중</h4>
            <p className="text-xs text-emerald-700/60 mb-6">배출 기여율 분석</p>

            <div className="flex items-center gap-6">
              {/* Donut SVG */}
              <div className="relative h-28 w-28 flex-shrink-0">
                <svg viewBox="0 0 100 100" className="h-full w-full transform -rotate-90">
                  {(() => {
                    const total = stats.electricity + stats.material + stats.logistics || 1;
                    const p1 = (stats.electricity / total) * 100;
                    const p2 = (stats.material / total) * 100;
                    const p3 = (stats.logistics / total) * 100;

                    const circ = 226;
                    const stroke1 = (p1 / 100) * circ;
                    const stroke2 = (p2 / 100) * circ;
                    const stroke3 = (p3 / 100) * circ;

                    return (
                      <>
                        <circle cx="50" cy="50" r="36" className="stroke-emerald-50" strokeWidth="12" fill="transparent" />
                        {p1 > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="36"
                            className="stroke-cyan-400"
                            strokeWidth="12"
                            fill="transparent"
                            strokeDasharray={`${stroke1} ${circ - stroke1}`}
                            strokeDashoffset={0}
                            strokeLinecap="round"
                          />
                        )}
                        {p2 > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="36"
                            className="stroke-amber-400"
                            strokeWidth="12"
                            fill="transparent"
                            strokeDasharray={`${stroke2} ${circ - stroke2}`}
                            strokeDashoffset={-stroke1}
                            strokeLinecap="round"
                          />
                        )}
                        {p3 > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="36"
                            className="stroke-purple-400"
                            strokeWidth="12"
                            fill="transparent"
                            strokeDasharray={`${stroke3} ${circ - stroke3}`}
                            strokeDashoffset={-(stroke1 + stroke2)}
                            strokeLinecap="round"
                          />
                        )}
                      </>
                    );
                  })()}
                </svg>
                {/* Centered label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[10px] text-emerald-800/40 font-bold uppercase">Share</span>
                  <span className="text-xs font-black text-emerald-950">CO₂e</span>
                </div>
              </div>

              {/* Legends */}
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded bg-cyan-400"></span>
                    <span className="text-xs font-bold text-emerald-800">전기</span>
                  </div>
                  <span className="text-xs font-black text-cyan-600">
                    {stats.total > 0 ? ((stats.electricity / stats.total) * 100).toFixed(0) : 0}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded bg-amber-400"></span>
                    <span className="text-xs font-bold text-emerald-800">원소재</span>
                  </div>
                  <span className="text-xs font-black text-amber-600">
                    {stats.total > 0 ? ((stats.material / stats.total) * 100).toFixed(0) : 0}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded bg-purple-400"></span>
                    <span className="text-xs font-bold text-emerald-800">운송</span>
                  </div>
                  <span className="text-xs font-black text-purple-600">
                    {stats.total > 0 ? ((stats.logistics / stats.total) * 100).toFixed(0) : 0}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Company Comparison (Bar chart) */}
          <div className="flex-1 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h4 className="text-base font-bold text-emerald-950">기업별 배출량 비교</h4>
              </div>
              <Building2 className="h-4 w-4 text-emerald-600" />
            </div>

            <div className="space-y-4">
              {companyData.map((comp, idx) => {
                const percentage = (comp.value / maxCompanyVal) * 100;
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-emerald-800">{comp.name}</span>
                      <span className="font-extrabold text-emerald-950">{comp.value.toLocaleString()} tCO₂e</span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div className="h-3 w-full rounded-full bg-emerald-50 overflow-hidden">
                      <div
                        style={{ width: `${percentage}%` }}
                        className={`h-full rounded-full transition-all duration-1000 ${
                          idx === 0
                            ? "bg-gradient-to-r from-emerald-500 to-teal-400 shadow-sm"
                            : "bg-gradient-to-r from-cyan-500 to-blue-400 shadow-sm"
                        }`}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
