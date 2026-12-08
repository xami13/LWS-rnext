import { useState } from "react";
import { SORT_OPTIONS } from "../../utils/sortBookmarks";

export default function BookmarkToolbar({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
}) {
  const [isSortOpen, setIsSortOpen] = useState(false);

  const activeOption = SORT_OPTIONS.find(
    (option) => option.value === sortBy,
  );

  function handleSelectSort(value) {
    onSortChange(value);
    setIsSortOpen(false);
  }

  return (
    <section className="relative z-20 rounded-3xl border border-neutral-800 bg-linear-to-br from-neutral-900/80 to-neutral-900/40 p-6 shadow-2xl shadow-black/40 backdrop-blur">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* Search Bar */}
        <label className="relative flex-1">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500">
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search saved credentials"
            className="w-full rounded-2xl border border-neutral-800 bg-neutral-950/60 py-3 pl-11 pr-4 text-sm text-white placeholder:text-neutral-500 transition focus:border-blue-500 focus:bg-neutral-950 focus:outline-none"
          />
        </label>

        <div
          className="relative flex flex-wrap gap-2"
          onKeyDown={(event) => {
            if (event.key === "Escape") setIsSortOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setIsSortOpen((prev) => !prev)}
            aria-expanded={isSortOpen}
            aria-haspopup="menu"
            className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-semibold uppercase tracking-wide transition hover:border-blue-500 hover:text-white ${
              sortBy
                ? "border-blue-500/70 bg-blue-500/10 text-blue-300"
                : "border-neutral-800/80 bg-neutral-900/80 text-neutral-300"
            }`}
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 4h18l-8 8v6l-4 4v-8z"
              />
            </svg>
            {activeOption ? `Sort: ${activeOption.label}` : "Sort by"}
          </button>

          {isSortOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-30 mt-2 w-60 rounded-2xl border border-neutral-800 bg-neutral-950 p-2 shadow-2xl shadow-black/60"
            >
              {SORT_OPTIONS.map((option) => {
                const isActive = option.value === sortBy;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="menuitem"
                    onClick={() => handleSelectSort(option.value)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-medium transition ${
                      isActive
                        ? "bg-blue-500/15 text-blue-300"
                        : "text-neutral-300 hover:bg-neutral-900 hover:text-white"
                    }`}
                  >
                    <span>{option.label}</span>
                    {isActive && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-400">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}