import type { SeoResult } from "../utils/seoAnalyzer";

interface StatsGridProps {
  stats: SeoResult["stats"];
}

export default function StatsGrid({ stats }: StatsGridProps) {
  const items = [
    { label: "title文字数", value: stats.titleLength, unit: "文字" },
    { label: "description文字数", value: stats.descriptionLength, unit: "文字" },
    { label: "h1タグ", value: stats.h1Count, unit: "個" },
    { label: "h2タグ", value: stats.h2Count, unit: "個" },
    { label: "h3タグ", value: stats.h3Count, unit: "個" },
    { label: "画像", value: stats.imgCount, unit: "枚" },
    { label: "alt未設定画像", value: stats.imgWithoutAlt, unit: "枚" },
    { label: "リンク数", value: stats.linkCount, unit: "件" },
    { label: "外部リンク", value: stats.externalLinkCount, unit: "件" },
    { label: "テキスト量", value: stats.charCount.toLocaleString(), unit: "文字" },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-5 animate-slide-up">
      <h2 className="text-base font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
        📊 ページ統計
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3 text-center"
          >
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
              {item.label}
            </p>
            <p className="text-xl font-bold text-gray-800 dark:text-white">
              {item.value}
              <span className="text-xs font-normal text-gray-400 ml-0.5">
                {item.unit}
              </span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
