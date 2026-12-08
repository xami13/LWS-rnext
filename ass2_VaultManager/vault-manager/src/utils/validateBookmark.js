export function isValidWebsiteUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const isHttp =
      parsed.protocol === "http:" || parsed.protocol === "https:";
    const hasValidHost =
      parsed.hostname.includes(".") &&
      !parsed.hostname.startsWith(".") &&
      !parsed.hostname.endsWith(".");

    return isHttp && hasValidHost;
  } catch {
    return false;
  }
}

export function validateBookmarkForm(values) {
  const errors = {};
  const trimmedUrl = values.url.trim();

  if (!trimmedUrl) {
    errors.url = "Website URL is required.";
  } else if (!isValidWebsiteUrl(trimmedUrl)) {
    errors.url = "Enter a valid URL (e.g., https://example.com).";
  }

  if (!/^#[0-9a-fA-F]{6}$/.test(values.color)) {
    errors.color = "Select a valid favicon color.";
  }

  if (!values.category.trim()) {
    errors.category = "Please select a category.";
  }

  if (!values.username.trim()) {
    errors.username = "Username is required.";
  }

  if (!values.password.trim()) {
    errors.password = "Password is required.";
  } else if (values.password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  return errors;
}