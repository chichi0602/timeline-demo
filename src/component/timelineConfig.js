// ── Severity Config ─────────────────────────────────────────────────────────
export const SEVERITY_CONFIG = {
  critical: { label: "緊急", color: "#ef4444", bg: "#fef2f2", border: "#fca5a5", dot: "#dc2626" },
  moderate: { label: "中度", color: "#f59e0b", bg: "#fffbeb", border: "#fcd34d", dot: "#d97706" },
  mild:     { label: "輕度", color: "#3b82f6", bg: "#eff6ff", border: "#93c5fd", dot: "#2563eb" },
  normal:   { label: "正常", color: "#10b981", bg: "#f0fdf4", border: "#6ee7b7", dot: "#059669" },
};

// ── Visit Type Icons ─────────────────────────────────────────────────────────
export const TYPE_ICON = {
  "門診":     "🏥",
  "追蹤門診": "🔁",
  "急診":     "🚨",
  "住院":     "🛏",
  "出院評估": "📋",
  "出院追蹤": "✅",
  "產前門診": "🤰",
  "住院分娩": "👶",
};
