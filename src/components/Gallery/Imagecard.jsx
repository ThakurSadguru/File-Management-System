import { useRef, useState, useEffect } from "react";
import { useFileContext } from "../../context/useFileContext";
import {
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
  Move,
  Copy,
  Star,
} from "lucide-react";

export default function ImageCard({ file }) {
  const { openModal, favorites, toggleFavorite } = useFileContext();
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const menuRef = useRef(null);

  const isFav = favorites.includes(file.id);
  const isVideo = file.type.startsWith("video/");
  const isImage = file.type.startsWith("image/");

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [menuOpen]);

  const handleAction = (type) => {
    setMenuOpen(false);
    if (type === "favorite") {
      toggleFavorite(file);
    } else {
      openModal(type, file);
    }
  };

  return (
    <div className="img-card">
      {/* Thumbnail */}
      <div
        className="img-card__thumb"
        onClick={() => openModal("preview", file)}
      >
        {/* 🖼 IMAGE */}
        {isImage && (
          <>
            {!imgLoaded && <div className="img-card__skeleton" />}
            <img
              src={file.url}
              alt={file.name}
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              style={{ opacity: imgLoaded ? 1 : 1 }}
            />
          </>
        )}

        {/* 🎥 VIDEO */}
        {isVideo && (
          <>
            {!videoLoaded && <div className="img-card__skeleton" />}
            <video
              src={file.url}
              muted
              preload="metadata"
              onLoadedData={() => setVideoLoaded(true)}
              style={{ opacity: videoLoaded ? 1 : 1 }}
            />
            <div className="video-badge">▶</div>
          </>
        )}

        <div className="img-card__overlay">
          <Eye size={22} />
        </div>
      </div>

      {/* Footer */}
      <div className="img-card__footer">
        <span className="img-card__name" title={file.name}>
          {file.name}
        </span>

        <div className="img-card__menu-wrap" ref={menuRef}>
          <button
            className="img-card__menu-btn"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
          >
            <MoreVertical size={15} />
          </button>

          {menuOpen && (
            <div className="img-card__menu">
              {[
                { type: "preview", icon: <Eye size={14} />, label: "Preview" },
                { type: "rename", icon: <Pencil size={14} />, label: "Rename" },
                { type: "move", icon: <Move size={14} />, label: "Move" },
                { type: "copy", icon: <Copy size={14} />, label: "Copy" },
                {
                  type: "favorite",
                  icon: <Star size={14} />,
                  label: isFav ? "Unfavorite" : "Favorite",
                },
                {
                  type: "delete",
                  icon: <Trash2 size={14} />,
                  label: "Delete",
                  danger: true,
                },
              ].map(({ type, icon, label, danger }) => (
                <button
                  key={type}
                  className={`img-card__menu-item${danger ? " danger" : ""}`}
                  onClick={() => handleAction(type)}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
