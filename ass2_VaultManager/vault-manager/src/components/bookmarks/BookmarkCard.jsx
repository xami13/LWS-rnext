import { useState } from "react";
import { deriveBookmarkMeta } from "../../utils/bookmarkMeta";

export default function BookmarkCard({ bookmark }) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const { displayUrl } = deriveBookmarkMeta(bookmark.url);

  function handleTogglePassword() {
    setIsPasswordVisible((prev) => !prev);
  }

  return (
    <article className="rounded-3xl border border-neutral-800 bg-neutral-900/70 p-6 shadow-2xl shadow-black/30 transition hover:-translate-y-1 hover:border-blue-500/60 hover:shadow-blue-500/20">
      <div className="flex items-start justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-neutral-800 text-sm font-semibold uppercase"
            style={{
              backgroundColor: `${bookmark.color}1a`,
              color: bookmark.color,
            }}
          >
            {bookmark.badge}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-lg font-semibold">
              {bookmark.name}
            </h3>
            <p className="text-xs uppercase tracking-wide text-neutral-500">
              {bookmark.category}
            </p>
          </div>
        </div>
      </div>

      <p
        className="mt-4 truncate text-sm text-neutral-400"
        title={bookmark.url}
      >
        {displayUrl}
      </p>

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/60 px-4 py-3">
          <dt className="shrink-0 text-xs uppercase tracking-wide text-neutral-500">
            Username
          </dt>
          <dd className="truncate text-neutral-50" title={bookmark.username}>
            {bookmark.username}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/60 px-4 py-3">
          <dt className="shrink-0 text-xs uppercase tracking-wide text-neutral-500">
            Password
          </dt>
          <dd className="flex min-w-0 items-center gap-2 text-neutral-50">
            <span
              className="truncate"
              title={isPasswordVisible ? bookmark.password : undefined}
            >
              {isPasswordVisible ? bookmark.password : "••••••••"}
            </span>
            <button
              type="button"
              onClick={handleTogglePassword}
              aria-label={
                isPasswordVisible
                  ? `Hide password for ${bookmark.name}`
                  : `Reveal password for ${bookmark.name}`
              }
              className="shrink-0 cursor-pointer text-xs font-semibold text-blue-400 transition hover:text-blue-300"
            >
              {isPasswordVisible ? "Hide" : "Reveal"}
            </button>
          </dd>
        </div>
      </dl>
    </article>
  );
}