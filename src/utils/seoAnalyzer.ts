export interface SeoIssue {
  id: string;
  category: "title" | "meta" | "heading" | "image" | "link" | "content" | "structure";
  severity: "error" | "warning" | "info" | "pass";
  title: string;
  detail: string;
}

export interface SeoResult {
  score: number;
  issues: SeoIssue[];
  stats: {
    titleLength: number;
    descriptionLength: number;
    h1Count: number;
    h2Count: number;
    h3Count: number;
    imgCount: number;
    imgWithoutAlt: number;
    linkCount: number;
    externalLinkCount: number;
    wordCount: number;
    charCount: number;
  };
}

function createDoc(html: string): Document {
  const parser = new DOMParser();
  return parser.parseFromString(html, "text/html");
}

function countWords(text: string): number {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return 0;
  const jpChars = (cleaned.match(/[\u3000-\u9FFF\uF900-\uFAFF]/g) || []).length;
  const enWords = cleaned
    .replace(/[\u3000-\u9FFF\uF900-\uFAFF]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
  return jpChars + enWords;
}

export function analyzeSeo(html: string): SeoResult {
  const doc = createDoc(html);
  const issues: SeoIssue[] = [];

  const title = doc.querySelector("title")?.textContent?.trim() ?? "";
  const metaDesc =
    doc
      .querySelector('meta[name="description"]')
      ?.getAttribute("content")
      ?.trim() ?? "";
  const metaKeywords =
    doc
      .querySelector('meta[name="keywords"]')
      ?.getAttribute("content")
      ?.trim() ?? "";
  const canonical = doc.querySelector('link[rel="canonical"]');
  const viewport = doc.querySelector('meta[name="viewport"]');
  const charset =
    doc.querySelector('meta[charset]') ||
    doc.querySelector('meta[http-equiv="Content-Type"]');
  const ogTitle = doc.querySelector('meta[property="og:title"]');
  const ogDesc = doc.querySelector('meta[property="og:description"]');
  const ogImage = doc.querySelector('meta[property="og:image"]');
  const twitterCard = doc.querySelector('meta[name="twitter:card"]');
  const lang = doc.documentElement.getAttribute("lang");

  const h1s = doc.querySelectorAll("h1");
  const h2s = doc.querySelectorAll("h2");
  const h3s = doc.querySelectorAll("h3");
  const images = doc.querySelectorAll("img");
  const links = doc.querySelectorAll("a[href]");

  const bodyText = doc.body?.textContent ?? "";
  const wordCount = countWords(bodyText);
  const charCount = bodyText.replace(/\s/g, "").length;

  const imgWithoutAlt = Array.from(images).filter((img) => {
    const alt = img.getAttribute("alt");
    return !alt || alt.trim() === "";
  }).length;

  const externalLinks = Array.from(links).filter((a) => {
    const href = a.getAttribute("href") ?? "";
    return href.startsWith("http://") || href.startsWith("https://");
  }).length;

  // --- Title ---
  if (!title) {
    issues.push({
      id: "title-missing",
      category: "title",
      severity: "error",
      title: "titleタグがありません",
      detail: "titleタグはSEOで最も重要な要素です。ページの内容を表す30〜60文字のタイトルを設定してください。",
    });
  } else {
    if (title.length < 10) {
      issues.push({
        id: "title-short",
        category: "title",
        severity: "warning",
        title: `titleが短すぎます（${title.length}文字）`,
        detail: "titleは30〜60文字が推奨です。短すぎると検索結果で内容が伝わりにくくなります。",
      });
    } else if (title.length > 60) {
      issues.push({
        id: "title-long",
        category: "title",
        severity: "warning",
        title: `titleが長すぎます（${title.length}文字）`,
        detail: "titleは60文字以内が推奨です。長すぎると検索結果で途切れて表示されます。",
      });
    } else {
      issues.push({
        id: "title-ok",
        category: "title",
        severity: "pass",
        title: `titleタグは適切です（${title.length}文字）`,
        detail: `「${title}」`,
      });
    }
  }

  // --- Meta Description ---
  if (!metaDesc) {
    issues.push({
      id: "desc-missing",
      category: "meta",
      severity: "error",
      title: "meta descriptionがありません",
      detail: "meta descriptionは検索結果のスニペットに表示されます。70〜160文字で設定してください。",
    });
  } else {
    if (metaDesc.length < 50) {
      issues.push({
        id: "desc-short",
        category: "meta",
        severity: "warning",
        title: `meta descriptionが短すぎます（${metaDesc.length}文字）`,
        detail: "70〜160文字が推奨です。短すぎるとクリック率が低下する可能性があります。",
      });
    } else if (metaDesc.length > 160) {
      issues.push({
        id: "desc-long",
        category: "meta",
        severity: "warning",
        title: `meta descriptionが長すぎます（${metaDesc.length}文字）`,
        detail: "160文字以内が推奨です。長すぎると検索結果で途切れます。",
      });
    } else {
      issues.push({
        id: "desc-ok",
        category: "meta",
        severity: "pass",
        title: `meta descriptionは適切です（${metaDesc.length}文字）`,
        detail: `「${metaDesc.slice(0, 80)}${metaDesc.length > 80 ? "…" : ""}」`,
      });
    }
  }

  // --- Viewport ---
  if (!viewport) {
    issues.push({
      id: "viewport-missing",
      category: "meta",
      severity: "error",
      title: "viewport metaタグがありません",
      detail: "モバイル対応のために <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"> を追加してください。",
    });
  } else {
    issues.push({
      id: "viewport-ok",
      category: "meta",
      severity: "pass",
      title: "viewport metaタグが設定されています",
      detail: "モバイル対応が有効です。",
    });
  }

  // --- Charset ---
  if (!charset) {
    issues.push({
      id: "charset-missing",
      category: "meta",
      severity: "warning",
      title: "文字コード指定がありません",
      detail: "<meta charset=\"UTF-8\"> を <head> の先頭に追加してください。",
    });
  }

  // --- lang属性 ---
  if (!lang) {
    issues.push({
      id: "lang-missing",
      category: "structure",
      severity: "warning",
      title: "html要素にlang属性がありません",
      detail: "<html lang=\"ja\"> のように言語を指定してください。アクセシビリティとSEOに影響します。",
    });
  } else {
    issues.push({
      id: "lang-ok",
      category: "structure",
      severity: "pass",
      title: `lang属性が設定されています（${lang}）`,
      detail: "言語が適切に指定されています。",
    });
  }

  // --- H1 ---
  if (h1s.length === 0) {
    issues.push({
      id: "h1-missing",
      category: "heading",
      severity: "error",
      title: "h1タグがありません",
      detail: "ページには1つのh1タグが必要です。ページの主題を明確に示してください。",
    });
  } else if (h1s.length > 1) {
    issues.push({
      id: "h1-multiple",
      category: "heading",
      severity: "warning",
      title: `h1タグが${h1s.length}個あります`,
      detail: "h1タグは1ページに1つが推奨です。複数あると検索エンジンが主題を判断しにくくなります。",
    });
  } else {
    const h1Text = h1s[0].textContent?.trim() ?? "";
    issues.push({
      id: "h1-ok",
      category: "heading",
      severity: "pass",
      title: "h1タグが1つ設定されています",
      detail: `「${h1Text.slice(0, 60)}${h1Text.length > 60 ? "…" : ""}」`,
    });
  }

  // --- H2 ---
  if (h2s.length === 0 && charCount > 500) {
    issues.push({
      id: "h2-missing",
      category: "heading",
      severity: "warning",
      title: "h2タグがありません",
      detail: "コンテンツが多い場合、h2タグで見出し構造を作ると読みやすさとSEOが向上します。",
    });
  }

  // --- Images ---
  if (images.length > 0 && imgWithoutAlt > 0) {
    issues.push({
      id: "img-no-alt",
      category: "image",
      severity: "warning",
      title: `alt属性のない画像が${imgWithoutAlt}枚あります`,
      detail: "すべてのimg要素にalt属性を設定してください。画像検索やアクセシビリティに影響します。",
    });
  } else if (images.length > 0) {
    issues.push({
      id: "img-alt-ok",
      category: "image",
      severity: "pass",
      title: `すべての画像にalt属性が設定されています（${images.length}枚）`,
      detail: "画像のアクセシビリティは良好です。",
    });
  }

  // --- OGP ---
  if (!ogTitle || !ogDesc || !ogImage) {
    const missing: string[] = [];
    if (!ogTitle) missing.push("og:title");
    if (!ogDesc) missing.push("og:description");
    if (!ogImage) missing.push("og:image");
    issues.push({
      id: "ogp-missing",
      category: "meta",
      severity: "warning",
      title: `OGPタグが不足しています（${missing.join(", ")}）`,
      detail: "SNSでシェアされた際のプレビュー表示に影響します。og:title, og:description, og:image を設定してください。",
    });
  } else {
    issues.push({
      id: "ogp-ok",
      category: "meta",
      severity: "pass",
      title: "OGPタグが設定されています",
      detail: "SNSシェア時のプレビューが適切に表示されます。",
    });
  }

  // --- Twitter Card ---
  if (!twitterCard) {
    issues.push({
      id: "twitter-missing",
      category: "meta",
      severity: "info",
      title: "Twitter Cardが設定されていません",
      detail: "<meta name=\"twitter:card\" content=\"summary_large_image\"> を追加するとX（Twitter）での表示が改善します。",
    });
  }

  // --- Canonical ---
  if (!canonical) {
    issues.push({
      id: "canonical-missing",
      category: "structure",
      severity: "info",
      title: "canonicalタグがありません",
      detail: "重複コンテンツ対策として <link rel=\"canonical\" href=\"...\"> の設定を検討してください。",
    });
  } else {
    issues.push({
      id: "canonical-ok",
      category: "structure",
      severity: "pass",
      title: "canonicalタグが設定されています",
      detail: "正規URLが指定されています。",
    });
  }

  // --- Keywords (info only) ---
  if (metaKeywords) {
    issues.push({
      id: "keywords-present",
      category: "meta",
      severity: "info",
      title: "meta keywordsが設定されています",
      detail: "Googleはmeta keywordsを評価しません。SEO効果はありませんが、害もありません。",
    });
  }

  // --- Content Length ---
  if (charCount < 300) {
    issues.push({
      id: "content-thin",
      category: "content",
      severity: "warning",
      title: `コンテンツが少ないです（${charCount}文字）`,
      detail: "検索エンジンに評価されるには、ある程度のテキストコンテンツが必要です。最低300文字以上を目指してください。",
    });
  } else {
    issues.push({
      id: "content-ok",
      category: "content",
      severity: "pass",
      title: `テキストコンテンツ量は十分です（${charCount.toLocaleString()}文字）`,
      detail: "ページのコンテンツ量は適切です。",
    });
  }

  // --- Links ---
  if (links.length === 0 && charCount > 300) {
    issues.push({
      id: "links-none",
      category: "link",
      severity: "info",
      title: "リンクがありません",
      detail: "内部リンクや外部リンクはSEOとユーザビリティの向上に有効です。",
    });
  }

  // --- Score ---
  let score = 100;
  for (const issue of issues) {
    if (issue.severity === "error") score -= 15;
    else if (issue.severity === "warning") score -= 7;
    else if (issue.severity === "info") score -= 2;
  }
  score = Math.max(0, Math.min(100, score));

  return {
    score,
    issues,
    stats: {
      titleLength: title.length,
      descriptionLength: metaDesc.length,
      h1Count: h1s.length,
      h2Count: h2s.length,
      h3Count: h3s.length,
      imgCount: images.length,
      imgWithoutAlt,
      linkCount: links.length,
      externalLinkCount: externalLinks,
      wordCount,
      charCount,
    },
  };
}
