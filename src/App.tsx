import { useState, useCallback } from "react";
import { useDarkMode } from "./hooks/useDarkMode";
import { useUserName } from "./hooks/useUserName";
import { analyzeSeo, type SeoResult } from "./utils/seoAnalyzer";
import Header from "./components/Header";
import HtmlInput from "./components/HtmlInput";
import ScoreGauge from "./components/ScoreGauge";
import StatsGrid from "./components/StatsGrid";
import IssueList from "./components/IssueList";
import Toast from "./components/Toast";

export default function App() {
  const { isDark, toggleDarkMode } = useDarkMode();
  const { userName } = useUserName();

  const [result, setResult] = useState<SeoResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState("");

  const handleAnalyze = useCallback((html: string) => {
    setIsLoading(true);
    setTimeout(() => {
      try {
        const r = analyzeSeo(html);
        setResult(r);
        const errors = r.issues.filter((i) => i.severity === "error").length;
        const warnings = r.issues.filter((i) => i.severity === "warning").length;
        setToast(
          `診断完了 — スコア: ${r.score}/100（エラー${errors}件・警告${warnings}件）`
        );
      } catch {
        setToast("HTMLの解析に失敗しました");
      } finally {
        setIsLoading(false);
      }
    }, 300);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Header
        userName={userName}
        isDark={isDark}
        onToggleDark={toggleDarkMode}
      />

      <main className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-6">
        <HtmlInput onAnalyze={handleAnalyze} isLoading={isLoading} />

        {result && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <ScoreGauge score={result.score} />
              <div className="lg:col-span-2">
                <StatsGrid stats={result.stats} />
              </div>
            </div>

            <IssueList issues={result.issues} />
          </>
        )}
      </main>

      <footer className="text-center py-8 text-xs text-gray-400 dark:text-gray-600 space-y-2">
        <p>
          すべての処理はブラウザ内で完結します。HTMLがサーバーに送信されることはありません。
        </p>
        <p>&copy; OFFICENN</p>
      </footer>

      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </div>
  );
}
