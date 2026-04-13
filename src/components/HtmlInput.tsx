import { useState, useCallback } from "react";

interface HtmlInputProps {
  onAnalyze: (html: string) => void;
  isLoading: boolean;
}

const SAMPLE_HTML = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>サンプルページ - SEO診断のテスト用</title>
  <meta name="description" content="これはSEO診断ツールのテスト用サンプルページです。meta descriptionを適切に設定しています。">
</head>
<body>
  <h1>サンプルページのタイトル</h1>
  <p>ここにメインコンテンツが入ります。SEO診断ツールでは、HTMLを貼り付けるだけでページのSEO状態をチェックできます。</p>
  <h2>セクション見出し</h2>
  <p>適切な見出し構造はSEOにとって重要です。h1は1つ、h2以下で構造化します。</p>
  <img src="example.jpg" alt="サンプル画像の説明">
  <a href="https://example.com">外部リンクの例</a>
</body>
</html>`;

export default function HtmlInput({ onAnalyze, isLoading }: HtmlInputProps) {
  const [html, setHtml] = useState("");

  const handleAnalyze = useCallback(() => {
    if (!html.trim()) return;
    onAnalyze(html);
  }, [html, onAnalyze]);

  const handleSample = () => {
    setHtml(SAMPLE_HTML);
  };

  const handleClear = () => {
    setHtml("");
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-5 space-y-4 animate-slide-up">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
          🔍 HTML入力
        </h2>
        <div className="flex gap-2">
          <button
            onClick={handleSample}
            className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            サンプルを入れる
          </button>
          {html && (
            <button
              onClick={handleClear}
              className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              クリア
            </button>
          )}
        </div>
      </div>

      <textarea
        value={html}
        onChange={(e) => setHtml(e.target.value)}
        placeholder="診断したいページのHTMLソースコードを貼り付けてください&#10;&#10;取得方法：&#10;1. 対象ページをブラウザで開く&#10;2. 右クリック → 「ページのソースを表示」&#10;3. Ctrl+A で全選択 → Ctrl+C でコピー&#10;4. ここに貼り付け"
        className="w-full h-56 sm:h-72 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-mono resize-y leading-relaxed"
        spellCheck={false}
      />

      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-400">
          {html ? `${html.length.toLocaleString()} 文字` : ""}
        </p>
        <button
          onClick={handleAnalyze}
          disabled={!html.trim() || isLoading}
          className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm transition-colors shadow-md shadow-blue-500/25"
        >
          {isLoading ? "分析中..." : "🔍 SEO診断を実行"}
        </button>
      </div>
    </div>
  );
}
