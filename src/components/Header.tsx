interface HeaderProps {
  userName: string;
  isDark: boolean;
  onToggleDark: () => void;
}

export default function Header({ userName, isDark, onToggleDark }: HeaderProps) {
  const title = userName ? `${userName}さんのSEO診断ツール` : "SEO診断ツール";

  return (
    <header className="bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-blue-800 dark:to-cyan-700 text-white py-5 px-4 shadow-lg">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">{title}</h1>
          <p className="text-blue-100 text-xs sm:text-sm mt-1">
            HTMLを貼り付けてSEOの問題点を即座にチェック
          </p>
        </div>
        <button
          onClick={onToggleDark}
          className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors text-lg"
          aria-label="ダークモード切替"
        >
          {isDark ? "☀️" : "🌙"}
        </button>
      </div>
    </header>
  );
}
