import BookmarkCard from "./BookmarkCard";
import EmptyState from "./EmptyState";

export default function BookmarkGrid({
  bookmarks,
  searchQuery,
  onClearSearch,
}) {
  if (bookmarks.length === 0) {
    return (
      <EmptyState searchQuery={searchQuery} onClearSearch={onClearSearch} />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {bookmarks.map((bookmark) => (
        <BookmarkCard key={bookmark.id} bookmark={bookmark} />
      ))}
    </div>
  );
}