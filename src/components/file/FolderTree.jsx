import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Folder } from "lucide-react";
import { useFileContext } from "../../context/useFileContext";

/* ---------------- TREE BUILDER ---------------- */
function buildTree(folders) {
  const byParent = new Map();

  for (const f of folders) {
    const parent = f.parentId === null ? "__ROOT__" : f.parentId; // ✅ SAFE ROOT
    if (!byParent.has(parent)) byParent.set(parent, []);
    byParent.get(parent).push(f);
  }

  for (const [key, arr] of byParent.entries()) {
    arr.sort((a, b) => a.name.localeCompare(b.name));
  }

  return byParent;
}

/* ---------------- NODE ---------------- */
function Node({
  folder,
  depth,
  byParent,
  currentFolderId,
  openFolder,
  expanded,
  toggle,
  visited,
}) {
  // 🛑 Prevent infinite recursion
  if (visited.has(folder.id)) {
    console.warn("Cycle detected:", folder.id);
    return null;
  }

  const nextVisited = new Set(visited);
  nextVisited.add(folder.id);

  const children = byParent.get(folder.id) || [];
  const hasChildren = children.length > 0;
  const isActive = currentFolderId === folder.id;
  const isExpanded = expanded.has(folder.id);

  return (
    <div className="tree-node">
      <div
        className={`tree-btn ${isActive ? "active" : ""}`}
        style={{ paddingLeft: 10 + depth * 14 }}
      >
        {/* CARET */}
        <span
          className="tree-caret"
          onClick={(e) => {
            e.stopPropagation();
            if (hasChildren) toggle(folder.id);
          }}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )
          ) : (
            <span className="tree-dot" />
          )}
        </span>

        {/* LABEL */}
        <span className="tree-label" onClick={() => openFolder(folder.id)}>
          <Folder size={16} />
          <span className="tree-name">{folder.name}</span>
        </span>
      </div>

      {/* CHILDREN */}
      {hasChildren && isExpanded && (
        <div className="tree-children">
          {children.map((child) => (
            <Node
              key={child.id}
              folder={child}
              depth={depth + 1}
              byParent={byParent}
              currentFolderId={currentFolderId}
              openFolder={openFolder}
              expanded={expanded}
              toggle={toggle}
              visited={nextVisited} // ✅ prevents cycles
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- MAIN ---------------- */
export default function FolderTree() {
  const { folders, currentFolderId, openFolder } = useFileContext();

  const byParent = useMemo(() => buildTree(folders), [folders]);

  const [expanded, setExpanded] = useState(new Set());

  const toggle = (id) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ✅ Correct root detection
  const root = folders.find((f) => f.parentId === null);

  if (!root) return <div>No root folder</div>;

  return (
    <div className="folder-tree">
      <div className="tree-title">Folders</div>

      <div className="tree">
        <Node
          folder={root}
          depth={0}
          byParent={byParent}
          currentFolderId={currentFolderId}
          openFolder={openFolder}
          expanded={expanded}
          toggle={toggle}
          visited={new Set()} // ✅ start fresh
        />
      </div>
    </div>
  );
}
