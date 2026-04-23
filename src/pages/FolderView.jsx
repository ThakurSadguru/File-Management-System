import { useMemo, useState } from "react";
import Breadcrumb from "../components/ui/Breadcrumb";
import SearchBar from "../components/ui/SearchBar";
import FilterBar from "../components/ui/FilterBar";
import UploadButton from "../components/upload/UploadButton";
import UploadDropzone from "../components/upload/UploadDropzone";
import FolderTree from "../components/file/FolderTree";
import FileList from "../components/file/FileList";
import { useFileContext } from "../context/useFileContext";
import { Plus } from "lucide-react";

function matchesFilter(item, filterId) {
  if (filterId === "all") return true;
  if (filterId === "folder") return item.kind === "folder";
  if (item.kind === "folder") return false;
  return item.type === filterId;
}

export default function FolderView() {
  const { currentFolder, currentItems, isLoading, openModal } =
    useFileContext();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return currentItems.filter((it) => {
      const okFilter = matchesFilter(it, filter);
      if (!okFilter) return false;
      if (!query) return true;
      return it.name.toLowerCase().includes(query);
    });
  }, [currentItems, q, filter]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="page-title">{currentFolder?.name || "My Files"}</div>
          <div className="page-sub">
            Folders and files in your current location
          </div>
        </div>
        <div className="actions">
          <UploadButton />

          <button
            className="btn"
            onClick={() => openModal("create", currentFolder)}
          >
            <Plus size={16} />
            Create Folder
          </button>
        </div>
      </div>

      <div className="split">
        <div className="left">
          <FolderTree />
        </div>

        <div className="right">
          <div className="toolbar">
            <Breadcrumb />
            <div className="toolbar-row">
              <SearchBar value={q} onChange={setQ} />
              <FilterBar value={filter} onChange={setFilter} />
            </div>
          </div>

          <UploadDropzone />

          <FileList items={filtered} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
