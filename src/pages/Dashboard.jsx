import StatsCards from "../components/ui/StatsCards";
import UploadButton from "../components/upload/UploadButton";
import { useFileContext } from "../context/useFileContext";
import { formatBytes, formatDate } from "../utils/format";
import {
  Eye,
  Plus,
  User,
  Settings,
  LogOut,
  LogIn,
  Sun,
  Moon,
} from "lucide-react";

import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

/* ---------- File Row ---------- */

function RecentRow({ file, onPreview }) {
  return (
    <div className="recent-row">
      <div className="recent-name">{file.name}</div>

      <div className="recent-meta">
        {file.kind === "file" ? formatBytes(file.size) : "--"}
      </div>

      <div className="recent-meta">
        {formatDate(file.updatedAt || file.createdAt)}
      </div>

      <button className="icon-btn" onClick={() => onPreview(file)}>
        <Eye size={18} />
      </button>
    </div>
  );
}

/* ---------- Dashboard ---------- */

export default function Dashboard() {
  const { handleUpload, recentFiles, files, folders, favorites, openModal } =
    useFileContext();
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    type: "all", // file type
    kind: "all", // file/folder
    date: "all", // time filter
  });

  /* ✅ AUTH STATE (REAL) */
  const user = JSON.parse(sessionStorage.getItem("user"));
  const isLoggedIn = !!user;

  const [showMenu, setShowMenu] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "light";
  });
  const [searchQuery, setSearchQuery] = useState("");

  /* ---------- SEARCH ---------- */
  const searchResults = useMemo(() => {
    let allItems = [
      ...files.map((f) => ({ ...f, kind: "file" })),
      ...folders.map((f) => ({ ...f, kind: "folder" })),
    ];

    // 🔍 Search filter
    if (searchQuery.trim()) {
      allItems = allItems.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    // 📁 Kind filter (file/folder)
    if (filters.kind !== "all") {
      allItems = allItems.filter((item) => item.kind === filters.kind);
    }

    // 📄 File type filter (pdf, jpg, etc.)
    if (filters.type !== "all") {
      allItems = allItems.filter(
        (item) => item.kind === "file" && item.name.endsWith(filters.type),
      );
    }

    // 📅 Date filter
    if (filters.date !== "all") {
      const now = new Date();

      allItems = allItems.filter((item) => {
        const itemDate = new Date(item.updatedAt || item.createdAt);

        if (filters.date === "today") {
          return itemDate.toDateString() === now.toDateString();
        }

        if (filters.date === "week") {
          return now - itemDate < 7 * 24 * 60 * 60 * 1000;
        }

        if (filters.date === "month") {
          return now - itemDate < 30 * 24 * 60 * 60 * 1000;
        }

        return true;
      });
    }

    return allItems;
  }, [searchQuery, files, folders, filters]);
  /* ---------- FAVORITES ---------- */
  const favoriteItems = useMemo(() => {
    const allItems = [
      ...files.map((f) => ({ ...f, kind: "file" })),
      ...folders.map((f) => ({ ...f, kind: "folder" })),
    ];

    return allItems
      .filter((item) => favorites.includes(item.id))
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt) -
          new Date(a.updatedAt || a.createdAt),
      )
      .slice(0, 4);
  }, [files, folders, favorites]);

  /* ---------- RECENT ---------- */
  const limitedRecent = useMemo(() => {
    return recentFiles.slice(0, 4);
  }, [recentFiles]);

  /* ---------- THEME ---------- */
  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="page">
      {/* ---------- HEADER ---------- */}
      <div className="page-head">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-sub">spcl infotech</div>
        </div>

        <div className="actions">
          <UploadButton onUpload={handleUpload} />

          <button className="btn" onClick={() => openModal("create", null)}>
            <Plus size={16} />
            Create Folder
          </button>

          {/* PROFILE MENU */}
          <div className="profile-menu" ref={menuRef}>
            <button className="icon-btn" onClick={() => setShowMenu(!showMenu)}>
              <User size={20} />
            </button>

            <button
              className="icon-btn"
              onClick={() =>
                setTheme((prev) => {
                  const next = prev === "light" ? "dark" : "light";
                  localStorage.setItem("theme", next);
                  return next;
                })
              }
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {showMenu && (
              <div className="dropdown">
                {/* USER INFO */}
                <div className="dropdown-item">
                  <User size={16} />
                  {user?.name || "Guest"}
                </div>

                <button className="dropdown-item">
                  <Settings size={16} /> Settings
                </button>

                {!isLoggedIn ? (
                  <button
                    className="dropdown-item"
                    onClick={() => navigate("/login")}
                  >
                    <LogIn size={16} /> Login
                  </button>
                ) : (
                  <button
                    className="dropdown-item"
                    onClick={() => {
                      sessionStorage.removeItem("user");
                      navigate("/login");
                    }}
                  >
                    <LogOut size={16} /> Logout
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---------- STATS ---------- */}
      <StatsCards
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filters={filters}
        setFilters={setFilters}
      />

      {/* ---------- SEARCH RESULTS ---------- */}
      {(searchQuery ||
        filters.kind !== "all" ||
        filters.type !== "all" ||
        filters.date !== "all") && (
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Search Results</div>
              <div className="card-sub">{searchResults.length} items found</div>
            </div>
          </div>

          {searchResults.length ? (
            <div className="recent">
              {searchResults.map((item) => (
                <RecentRow
                  key={item.id}
                  file={item}
                  onPreview={(f) => openModal("preview", f)}
                />
              ))}
            </div>
          ) : (
            <div className="empty small">No results found</div>
          )}
        </div>
      )}

      {/* ---------- FAVORITES ---------- */}
      <div className="card">
        <div className="card-head">
          <div>
            <div className="card-title">⭐ Favorites</div>
            <div className="card-sub">Quick access</div>
          </div>
        </div>

        {favoriteItems.length ? (
          <div className="favorites-row">
            {favoriteItems.map((item) => (
              <div
                key={item.id}
                className="favorite-card"
                onClick={() => openModal("preview", item)}
              >
                <div className="fav-icon">
                  {item.kind === "folder" ? "📁" : "📄"}
                </div>

                <div className="fav-name">{item.name}</div>

                <div className="fav-meta">
                  {item.kind === "file" ? formatBytes(item.size) : "Folder"}
                </div>
              </div>
            ))}
            <span
              className="fav-arrow"
              onClick={() => navigate("/dashboard/favorites")}
            >
              →
            </span>
          </div>
        ) : (
          <div className="empty small">No favorites yet</div>
        )}
      </div>

      {/* ---------- RECENT ---------- */}
      <div className="card">
        <div className="card-head">
          <div>
            <div className="card-title">Recent files</div>
            <div className="card-sub">Updated recently</div>
          </div>
        </div>

        {limitedRecent.length ? (
          <div className="recent">
            {limitedRecent.map((file) => (
              <RecentRow
                key={file.id}
                file={file}
                onPreview={(f) => openModal("preview", f)}
              />
            ))}
            <span
              className="fav-arrow"
              onClick={() => navigate("/dashboard/files")}
            >
              →
            </span>
          </div>
        ) : (
          <div className="empty small">No recent files</div>
        )}
      </div>
    </div>
  );
}

{
  /*import StatsCards from "../components/ui/StatsCards";
import UploadButton from "../components/upload/UploadButton";
import { useFileContext } from "../context/useFileContext";
import { formatBytes, formatDate } from "../utils/format";
import {
  Eye,
  Plus,
  User,
  Settings,
  LogOut,
  LogIn,
  ArrowRight,
  Sun,
  Moon,
} from "lucide-react";

import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";

/* ---------- File Row ---------- 

function RecentRow({ file, onPreview }) {
  return (
    <div className="recent-row">
      <div className="recent-name">{file.name}</div>

      <div className="recent-meta">
        {file.kind === "file" ? formatBytes(file.size) : "--"}
      </div>

      <div className="recent-meta">
        {formatDate(file.updatedAt || file.createdAt)}
      </div>

      <button
        className="icon-btn"
        type="button"
        onClick={() => onPreview(file)}
      >
        <Eye size={18} />
      </button>
    </div>
  );
}

/* ---------- Dashboard ---------- 
export default function Dashboard() {
  const { recentFiles, files, folders, favorites, openModal } =
    useFileContext();

  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [theme, setTheme] = useState("light");
  const [searchQuery, setSearchQuery] = useState("");

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];

    const allItems = [
      ...files.map((f) => ({ ...f, kind: "file" })),
      ...folders.map((f) => ({ ...f, kind: "folder" })),
    ];

    return allItems.filter((item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [searchQuery, files, folders]);

  /* ⭐ Favorites 
  const favoriteItems = useMemo(() => {
    const allItems = [
      ...files.map((f) => ({ ...f, kind: "file" })),
      ...folders.map((f) => ({ ...f, kind: "folder" })),
    ];

    return allItems
      .filter((item) => favorites.includes(item.id))
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt) -
          new Date(a.updatedAt || a.createdAt),
      )
      .slice(0, 4); // 👈 LIMIT
  }, [files, folders, favorites]);

  /* 🕒 Recent 
  const limitedRecent = useMemo(() => {
    return recentFiles.slice(0, 4); // 👈 LIMIT
  }, [recentFiles]);

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <div className="page">
      {/* ---------- HEADER ---------- }
      <div className="page-head">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-sub">spcl infotech</div>
        </div>

        <div className="actions">
          <UploadButton />

          <button className="btn" onClick={() => openModal("create", null)}>
            <Plus size={16} />
            Create Folder
          </button>

          {/* PROFILE }
          <div className="profile-menu">
            <button className="icon-btn" onClick={() => setShowMenu(!showMenu)}>
              <User size={20} />
            </button>

            {/* 🌗 THEME TOGGLE (FIXED POSITION) }
            <button
              className="icon-btn"
              onClick={() =>
                setTheme((prev) => (prev === "light" ? "dark" : "light"))
              }
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>

            {showMenu && (
              <div className="dropdown">
                <button className="dropdown-item">
                  <Settings size={16} /> Settings
                </button>

                {!isLoggedIn ? (
                  <button
                    className="dropdown-item"
                    onClick={() => setIsLoggedIn(true)}
                  >
                    <LogIn size={16} /> Login
                  </button>
                ) : (
                  <button
                    className="dropdown-item"
                    onClick={() => setIsLoggedIn(false)}
                  >
                    <LogOut size={16} /> Logout
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---------- STATS ---------- }
      <StatsCards searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      {searchQuery && (
        <div className="card">
          <div className="card-head">
            <div>
              <div className="card-title">Search Results</div>
              <div className="card-sub">{searchResults.length} items found</div>
            </div>
          </div>

          {searchResults.length ? (
            <div className="recent">
              {searchResults.map((item) => (
                <RecentRow
                  key={item.id}
                  file={item}
                  onPreview={(f) => openModal("preview", f)}
                />
              ))}
            </div>
          ) : (
            <div className="empty small">No results found</div>
          )}
        </div>
      )}
      {/* ---------- ⭐ FAVORITES (HORIZONTAL) ---------- }
      <div className="card">
        <div className="card-head">
          <div>
            <div className="card-title">⭐ Favorites</div>
            <div className="card-sub">Quick access</div>
          </div>
        </div>

        {favoriteItems.length ? (
          <div className="favorites-row">
            {favoriteItems.map((item) => (
              <div
                key={item.id}
                className="favorite-card"
                onClick={() => openModal("preview", item)}
              >
                <div className="fav-icon">
                  {item.kind === "folder" ? "📁" : "📄"}
                </div>

                <div className="fav-name">{item.name}</div>

                <div className="fav-meta">
                  {item.kind === "file" ? formatBytes(item.size) : "Folder"}
                </div>
              </div>
            ))}
            <span className="fav-arrow" onClick={() => navigate("/favorites")}>
              →
            </span>
          </div>
        ) : (
          <div className="empty small">No favorites yet</div>
        )}
      </div>
      {/* ---------- 🕒 RECENT ---------- }
      <div className="card">
        <div className="card-head">
          <div>
            <div className="card-title">Recent files</div>
            <div className="card-sub">Updated recently</div>
          </div>
        </div>

        {limitedRecent.length ? (
          <div className="recent">
            <div className="recent-head">
              <div>Name</div>
              <div>Size</div>
              <div>Modified</div>
              <div></div>
            </div>

            {limitedRecent.map((file) => (
              <RecentRow
                key={file.id}
                file={file}
                onPreview={(f) => openModal("preview", f)}
              />
            ))}

            {/* 👉 SAME ARROW AS FAVORITES }
            <div className="recent-arrow-row">
              <span className="fav-arrow" onClick={() => navigate("/files")}>
                →
              </span>
            </div>
          </div>
        ) : (
          <div className="empty small">No recent files</div>
        )}
      </div>
    </div>
  );
}*/
}
