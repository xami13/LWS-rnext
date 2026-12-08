export default function EmptyState({ searchQuery, onClearSearch }) {
  const trimmedQuery = searchQuery.trim();

  return (
    <div className="rounded-3xl border border-neutral-800 bg-linear-to-br from-neutral-900/80 to-neutral-900/40 px-6 py-16 text-center shadow-2xl shadow-black/40 backdrop-blur">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-neutral-800 bg-blue-500/10 text-blue-400">
        <svg
          className="h-6 w-6"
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
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-400">
        Search results
      </p>
      <h3 className="mt-2 text-2xl font-semibold text-white">Not Found</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-neutral-400">
        {trimmedQuery
          ? `No saved credentials matched "${trimmedQuery}". Try another site name or URL.`
          : "No saved credentials available yet. Add a bookmark above to get started."}
      </p>
      {trimmedQuery && (
        <button
          type="button"
          onClick={onClearSearch}
          className="mt-6 cursor-pointer rounded-full border border-neutral-700 px-6 py-2.5 text-sm font-semibold text-neutral-200 transition hover:border-blue-500 hover:text-white"
        >
          Clear Search
        </button>
      )}
    </div>
  );
}