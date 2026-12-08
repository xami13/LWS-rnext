import { useState } from "react";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import BookmarkForm from "./components/bookmarks/BookmarkForm";
import BookmarkToolbar from "./components/bookmarks/BookmarkToolbar";
import BookmarkGrid from "./components/bookmarks/BookmarkGrid";
import { initialBookmarks } from "./data/initialBookmarks";
import { deriveBookmarkMeta } from "./utils/bookmarkMeta";
import { sortBookmarks } from "./utils/sortBookmarks";

function App() {
  const [bookmarks, setBookmarks] = useState(initialBookmarks);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("");

  function handleAddBookmark(newEntry) {
    const { name, badge } = deriveBookmarkMeta(newEntry.url);

    const newBookmark = {
      id: Date.now(),
      ...newEntry,
      name,
      badge,
      createdAt: new Date().toISOString(),
    };

    setBookmarks((prev) => [newBookmark, ...prev]);
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredBookmarks = normalizedQuery
    ? bookmarks.filter(
        (bookmark) =>
          bookmark.name.toLowerCase().includes(normalizedQuery) ||
          bookmark.url.toLowerCase().includes(normalizedQuery),
      )
    : bookmarks;

  const visibleBookmarks = sortBookmarks(filteredBookmarks, sortBy);

  return (
    <>
      <Header />
      <BookmarkForm onAddBookmark={handleAddBookmark} />
      <main className="p-8">
        <div className="max-w-7xl mx-auto space-y-10 px-4">
          <BookmarkToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
          <BookmarkGrid
            bookmarks={visibleBookmarks}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery("")}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}

export default App;