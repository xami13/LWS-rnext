export const SORT_OPTIONS = [
  { value: "date-desc", label: "Date: Newest first (Desc)" },
  { value: "date-asc", label: "Date: Oldest first (Asc)" },
  { value: "name-asc", label: "Name: A → Z (Asc)" },
  { value: "name-desc", label: "Name: Z → A (Desc)" },
];

export function sortBookmarks(bookmarks, sortBy) {
  if (!sortBy) return bookmarks;

  return [...bookmarks].sort((a, b) => {
    if (sortBy === "date-asc") {
      return (
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    }
    if (sortBy === "date-desc") {
      return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    if (sortBy === "name-asc") {
      return a.name.localeCompare(b.name, undefined, {
        sensitivity: "base",
      });
    }
    if (sortBy === "name-desc") {
      return b.name.localeCompare(a.name, undefined, {
        sensitivity: "base",
      });
    }
    return 0;
  });
}