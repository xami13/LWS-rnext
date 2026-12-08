const SECOND_LEVEL_TLDS = new Set([
  "co",
  "com",
  "org",
  "net",
  "edu",
  "gov",
]);

function capitalize(word) {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function deriveBookmarkMeta(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const cleanHost = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const parts = cleanHost.split(".").filter(Boolean);

    let primaryLabel = parts[0] || "site";
    if (
      parts.length >= 3 &&
      SECOND_LEVEL_TLDS.has(parts[parts.length - 2]) &&
      parts[parts.length - 1].length === 2
    ) {
      primaryLabel = parts[parts.length - 3];
    } else if (parts.length >= 2) {
      primaryLabel = parts[parts.length - 2];
    }

    const words = primaryLabel.split(/[-_]+/).filter(Boolean);
    const name = words.map(capitalize).join(" ") || capitalize(cleanHost);

    const badge =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : primaryLabel.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase() ||
          "BM";

    return {
      name,
      badge,
      displayUrl: cleanHost,
    };
  } catch {
    return {
      name: rawUrl,
      badge: rawUrl.slice(0, 2).toUpperCase() || "BM",
      displayUrl: rawUrl,
    };
  }
}