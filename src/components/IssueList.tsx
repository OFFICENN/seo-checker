import { useState } from "react";
import type { SeoIssue } from "../utils/seoAnalyzer";

interface IssueListProps {
  issues: SeoIssue[];
}

const SEVERITY_CONFIG = {
  error: {
    icon: "❌",
    label: "エラー",
    bg: "bg-red-50 dark:bg-red-900/20",
    border: "border-red-200 dark:border-red-800",
    badge: "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400",
  },
  warning: {
    icon: "⚠️",
    label: "警告",
    bg: "bg-amber-50 dark:bg-amber-900/20",
    border: "border-amber-200 dark:border-amber-800",
    badge: "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400",
  },
  info: {
    icon: "💡",
    label: "情報",
    bg: "bg-blue-50 dark:bg-blue-900/20",
    border: "border-blue-200 dark:border-blue-800",
    badge: "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400",
  },
  pass: {
    icon: "✅",
    label: "合格",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    border: "border-emerald-200 dark:border-emerald-800",
    badge: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400",
  },
};

type FilterType = "all" | "error" | "warning" | "info" | "pass";

export default function IssueList({ issues }: IssueListProps) {
  const [filter, setFilter] = useState<FilterType>("all");

  const counts = {
    error: issues.filter((i) => i.severity === "error").length,
    warning: issues.filter((i) => i.severity === "warning").length,
    info: issues.filter((i) => i.severity === "info").length,
    pass: issues.filter((i) => i.severity === "pass").length,
  };

  const filtered =
    filter === "all" ? issues : issues.filter((i) => i.severity === filter);

  const sortOrder = { error: 0, warning: 1, info: 2, pass: 3 };
  const sorted = [...filtered].sort(
    (a, b) => sortOrder[a.severity] - sortOrder[b.severity]
  );

  const filterButtons: { id: FilterType; label: string; count?: number }[] = [
    { id: "all", label: "すべて" },
    { id: "error", label: `❌ ${counts.error}`, count: counts.error },
    { id: "warning", label: `⚠️ ${counts.warning}`, count: counts.warning },
    { id: "info", label: `💡 ${counts.info}`, count: counts.info },
    { id: "pass", label: `✅ ${counts.pass}`, count: counts.pass },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden animate-slide-up">
      <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
          📋 診断結果（{issues.length}項目）
        </h2>
        <div className="flex gap-2 mt-3 overflow-x-auto">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              onClick={() => setFilter(btn.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                filter === btn.id
                  ? "bg-blue-600 text-white shadow"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-gray-100 dark:divide-gray-700">
        {sorted.map((issue) => {
          const cfg = SEVERITY_CONFIG[issue.severity];
          return (
            <div
              key={issue.id}
              className={`px-5 py-4 ${cfg.bg} border-l-4 ${cfg.border}`}
            >
              <div className="flex items-start gap-3">
                <span className="text-lg mt-0.5">{cfg.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg.badge}`}
                    >
                      {cfg.label}
                    </span>
                    <span className="text-xs text-gray-400 uppercase">
                      {issue.category}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {issue.title}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                    {issue.detail}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {sorted.length === 0 && (
        <div className="px-5 py-8 text-center text-gray-400 text-sm">
          該当する項目はありません
        </div>
      )}
    </div>
  );
}
