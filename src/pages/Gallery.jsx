import { useMemo, useState } from "react";
import { Images, Search } from "lucide-react";
import { useFileContext } from "../context/useFileContext";
import ImageCard from "../components/Gallery/Imagecard";

export default function Gallery() {
  const { files } = useFileContext();
  const [query, setQuery] = useState("");

  // Filter to images only
  const media = useMemo(() => {
    const items = files
      .filter((f) => {
        return f.type.startsWith("image/") || f.type.startsWith("video/");
      })
      .map((f) => ({ ...f, kind: "file" }));

    if (!query.trim()) return items;

    return items.filter((f) =>
      f.name.toLowerCase().includes(query.toLowerCase()),
    );
  }, [files, query]);

  return (
    <div className="page">
      {/* Header */}
      <div className="page-head">
        <div>
          <div className="page-title">Gallery</div>
          <div className="page-sub">
            {media.length} file{media.length !== 1 ? "s" : ""}
          </div>
        </div>

        {/* Search */}
        <div className="gallery-search">
          <Search size={15} className="gallery-search__icon" />
          <input
            type="text"
            placeholder="Search images…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Grid */}
      {media.length > 0 ? (
        <div className="gallery-grid">
          {media.map((file) => (
            <ImageCard key={file.id} file={file} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <Images
            size={40}
            strokeWidth={1.2}
            style={{ opacity: 0.3, marginBottom: 10 }}
          />
          <div className="empty-title">
            {query ? "No images match your search" : "No images yet"}
          </div>
          <div className="empty-sub">
            {query
              ? "Try a different search term"
              : "Upload image files to see them here"}
          </div>
        </div>
      )}
    </div>
  );
}
