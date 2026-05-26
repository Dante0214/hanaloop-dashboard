"use client";

import React, { useState } from "react";
import { Post, Company } from "../../lib/types";
import { Plus, Trash2, FileText, Calendar, Building, X, AlertCircle } from "lucide-react";

interface PostTabProps {
  posts: Post[];
  companies: Company[];
  onSavePost: (post: Omit<Post, "id"> & { id?: string }) => Promise<void>;
  onDeletePost: (id: string) => Promise<void>;
}

export default function PostTab({
  posts,
  companies,
  onSavePost,
  onDeletePost,
}: PostTabProps) {
  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [resourceUid, setResourceUid] = useState("c1");
  const [dateTime, setDateTime] = useState(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
  });

  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setIsSaving(true);

    if (!title.trim() || !content.trim()) {
      setFormError("제목과 내용을 모두 입력해 주세요.");
      setIsSaving(false);
      return;
    }

    try {
      await onSavePost({
        title,
        content,
        resourceUid,
        dateTime,
      });
      setIsModalOpen(false);
      setTitle("");
      setContent("");
      setResourceUid("c1");
    } catch (err: any) {
      setFormError(err.message || "공지사항 등록 중 오류가 발생했습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title & Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-lg font-bold text-emerald-950">ESG 리포트 & 사내 공지 (Sustainability Logs)</h3>
          <p className="text-xs text-emerald-700/60">기업별 온실가스 규제 동향, ESG 실천 전략 및 사내 캠페인 소식을 공유하는 아카이브 보드입니다.</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 px-4 py-2 text-xs font-bold text-emerald-95 shadow-md shadow-emerald-500/10 transition active:scale-95"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>새 리포트/공지 등록</span>
        </button>
      </div>

      {/* Grid Post List */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => {
          const compName = companies.find((c) => c.id === post.resourceUid)?.name || "전사 공통";
          return (
            <div
              key={post.id}
              className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm hover:border-emerald-300 hover:shadow-md transition-all"
            >
              <div className="absolute right-0 top-0 -mr-4 -mt-4 h-16 w-16 rounded-full bg-emerald-500/5 blur-lg"></div>
              
              {/* Top Meta info */}
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.5">
                      <Calendar className="h-3 w-3" />
                      {post.dateTime}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-bold text-cyan-700 bg-cyan-50 border border-cyan-100 rounded px-1.5 py-0.5">
                      <Building className="h-3 w-3" />
                      {compName}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      if (confirm(`'${post.title}' 게시글을 삭제하시겠습니까?`)) {
                        onDeletePost(post.id);
                      }
                    }}
                    className="rounded-lg p-1 text-stone-400 hover:bg-rose-50 hover:text-rose-600 transition"
                    title="포스트 삭제"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Main Body */}
                <h4 className="mt-4 text-sm font-bold text-emerald-955 leading-snug tracking-tight">{post.title}</h4>
                <p className="mt-3.5 text-xs text-stone-700 leading-relaxed font-semibold whitespace-pre-line">
                  {post.content}
                </p>
              </div>

              {/* Icon Decoration */}
              <div className="mt-6 flex items-center justify-between border-t border-emerald-50 pt-3 text-[10px] text-emerald-800/30 font-bold uppercase">
                <span>HanaLoop Report</span>
                <FileText className="h-4 w-4" />
              </div>
            </div>
          );
        })}

        {posts.length === 0 && (
          <div className="col-span-full py-16 text-center text-xs text-emerald-800/40 font-bold border border-dashed border-emerald-100 rounded-2xl bg-white shadow-sm">
            등록된 포스트가 아직 존재하지 않습니다.
          </div>
        )}
      </div>

      {/* Post Editor Modal */}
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
                <FileText className="h-5 w-5 text-emerald-600" />
                새 ESG 리포트 / 공지사항 등록
              </h4>
              <p className="text-xs text-emerald-700/60 mt-0.5 font-semibold">최신 지속가능성 리포트 및 기업의 중요한 규제 소식을 공표합니다.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {formError && (
                <div className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-100 p-3 text-rose-700 font-semibold">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Title */}
              <div>
                <label className="block text-[11px] font-bold text-emerald-800 mb-1">제목 (Title)</label>
                <input
                  type="text"
                  required
                  placeholder="예: 2025년도 상반기 Scope 3 공급망 예비 감사"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-950 font-semibold outline-none focus:border-emerald-500"
                />
              </div>

              {/* Resource Mapping & DateTime */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-emerald-800 mb-1">연계 리소스 (기업)</label>
                  <select
                    value={resourceUid}
                    onChange={(e) => setResourceUid(e.target.value)}
                    className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-950 font-semibold outline-none focus:border-emerald-500"
                  >
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-emerald-800 mb-1">기록 시기 (YYYY-MM)</label>
                  <input
                    type="month"
                    required
                    value={dateTime}
                    onChange={(e) => setDateTime(e.target.value)}
                    className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-emerald-950 font-mono outline-none focus:border-emerald-500 font-semibold"
                  />
                </div>
              </div>

              {/* Content */}
              <div>
                <label className="block text-[11px] font-bold text-emerald-800 mb-1">내용 (Content)</label>
                <textarea
                  required
                  placeholder="지속가능성 평가 요약 또는 정책 안내 내용을 기입해 주세요."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full h-32 rounded-lg border border-emerald-200 bg-white p-3 text-emerald-950 placeholder-emerald-800/40 outline-none focus:border-emerald-500 font-semibold"
                />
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
                  {isSaving ? "등록 중..." : "등록 완료 저장"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
