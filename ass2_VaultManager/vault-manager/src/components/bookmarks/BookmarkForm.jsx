import { useState } from "react";
import { validateBookmarkForm } from "../../utils/validateBookmark";

const CATEGORIES = [
  "Social",
  "Video",
  "Design",
  "Streaming",
  "Productivity",
  "Entertainment",
  "Shopping",
  "Music",
];

const INITIAL_FORM_DATA = {
  url: "",
  color: "#3b82f6",
  category: "",
  username: "",
  password: "",
};

export default function BookmarkForm({ onAddBookmark }) {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function handleClear() {
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
  }

  function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateBookmarkForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onAddBookmark({
      url: formData.url.trim(),
      color: formData.color,
      category: formData.category,
      username: formData.username.trim(),
      password: formData.password,
    });

    handleClear();
  }

  function getFieldBorder(fieldName) {
    return errors[fieldName]
      ? "border-red-500/70 focus-within:border-red-500"
      : "border-neutral-800 focus-within:border-blue-500";
  }

  return (
    <div className="max-w-7xl mx-auto mt-8 px-4">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mb-10 rounded-2xl border border-neutral-800 bg-linear-to-br from-neutral-900/70 to-neutral-800/40 p-8 shadow-2xl shadow-black/40 backdrop-blur"
      >
        <div className="mb-8 flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-400">
            New bookmark
          </p>
          <h2 className="text-2xl font-semibold">
            Store website credentials safely
          </h2>
          <p className="text-sm text-neutral-400">
            Fill the details below. Your brand color helps us render a matching
            favicon.
          </p>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Website URL Input */}
            <label
              className={`flex flex-col gap-3 rounded-2xl border bg-neutral-900/60 p-5 text-sm transition focus-within:bg-neutral-900 focus-within:shadow-lg focus-within:shadow-blue-500/10 ${getFieldBorder("url")}`}
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Website URL
              </span>
              <input
                type="url"
                name="url"
                value={formData.url}
                onChange={handleChange}
                placeholder="https://example.com"
                className="w-full bg-transparent text-base text-white placeholder:text-neutral-500 focus:outline-none"
              />
              {errors.url ? (
                <span className="text-xs text-red-400">{errors.url}</span>
              ) : (
                <span className="text-xs text-neutral-500">
                  Include https:// for best results.
                </span>
              )}
            </label>

            {/* Color Picker */}
            <div
              className={`rounded-2xl border bg-neutral-900/60 p-5 text-sm transition focus-within:bg-neutral-900 focus-within:shadow-lg focus-within:shadow-blue-500/10 ${getFieldBorder("color")}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Favicon color
                  </p>
                  <p className="text-xs text-neutral-500">
                    Select the accent color we should render.
                  </p>
                </div>
                <input
                  type="color"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  className="h-12 w-12 cursor-pointer rounded-full border border-neutral-700 bg-neutral-800 p-1 shadow-inner shadow-black/50"
                />
              </div>
              <div className="mt-5 flex items-center gap-3 text-xs text-neutral-500">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-700 bg-neutral-800/80 text-[10px] font-semibold uppercase text-neutral-400">
                  Hex
                </span>
                {errors.color ? (
                  <span className="text-red-400">{errors.color}</span>
                ) : (
                  <span>Matches any brand primary color.</span>
                )}
              </div>
            </div>

            {/* Category Select */}
            <label
              className={`flex flex-col gap-3 rounded-2xl border bg-neutral-900/60 p-5 text-sm transition focus-within:bg-neutral-900 focus-within:shadow-lg focus-within:shadow-blue-500/10 ${getFieldBorder("category")}`}
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Category
              </span>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full bg-transparent text-base text-white outline-none"
              >
                <option value="" className="bg-neutral-900 text-white">
                  Select category
                </option>
                {CATEGORIES.map((category) => (
                  <option
                    key={category}
                    value={category}
                    className="bg-neutral-900 text-white"
                  >
                    {category}
                  </option>
                ))}
              </select>
              {errors.category ? (
                <span className="text-xs text-red-400">
                  {errors.category}
                </span>
              ) : (
                <span className="text-xs text-neutral-500">
                  Helps you filter quicker later.
                </span>
              )}
            </label>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Username Input */}
            <label
              className={`flex flex-col gap-3 rounded-2xl border bg-neutral-900/60 p-5 text-sm transition focus-within:bg-neutral-900 focus-within:shadow-lg focus-within:shadow-blue-500/10 ${getFieldBorder("username")}`}
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Username
              </span>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter username"
                className="w-full bg-transparent text-base text-white placeholder:text-neutral-500 focus:outline-none"
              />
              {errors.username ? (
                <span className="text-xs text-red-400">
                  {errors.username}
                </span>
              ) : (
                <span className="text-xs text-neutral-500">
                  Use workspace or personal handle.
                </span>
              )}
            </label>

            {/* Password Input */}
            <label
              className={`flex flex-col gap-3 rounded-2xl border bg-neutral-900/60 p-5 text-sm transition focus-within:bg-neutral-900 focus-within:shadow-lg focus-within:shadow-blue-500/10 ${getFieldBorder("password")}`}
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Password
              </span>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter password"
                className="w-full bg-transparent text-base text-white placeholder:text-neutral-500 focus:outline-none"
              />
              {errors.password ? (
                <span className="text-xs text-red-400">
                  {errors.password}
                </span>
              ) : (
                <span className="text-xs text-neutral-500">
                  Choose at least 6 characters.
                </span>
              )}
            </label>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="text-xs text-neutral-500">
            By submitting you confirm the entry is safe to store.
          </div>
          <div className="flex flex-1 justify-end gap-3">
            <button
              type="button"
              onClick={handleClear}
              className="w-full rounded-full border border-neutral-700 px-6 py-3 text-sm font-semibold text-neutral-200 transition hover:border-neutral-500 hover:text-white md:w-auto"
            >
              Clear
            </button>
            <button
              type="submit"
              className="w-full rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 md:w-auto"
            >
              Add Bookmark
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}