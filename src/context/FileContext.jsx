import { useCallback, useMemo, useState } from "react";
import { initialFiles, initialFolders, mockStorage } from "../data/files";
import { createId } from "../utils/id";
import { FileContext } from "./FileContextInstance";

/* ---------------- HELPERS ---------------- */

function toFolderItem(folder) {
  return { ...folder, kind: "folder" };
}

function toFileItem(file) {
  return { ...file, kind: "file" };
}

function getFolderAncestors(folders, folderId) {
  const byId = new Map(folders.map((f) => [f.id, f]));
  const chain = [];
  let cur = byId.get(folderId) || null;

  while (cur) {
    chain.unshift(cur);
    cur = cur.parentId ? byId.get(cur.parentId) : null;
  }

  return chain;
}

function collectFolderDescendants(folders, folderId) {
  const childrenByParent = new Map();

  for (const f of folders) {
    const key = f.parentId ?? "__root__";
    if (!childrenByParent.has(key)) childrenByParent.set(key, []);
    childrenByParent.get(key).push(f);
  }

  const stack = [folderId];
  const all = new Set();

  while (stack.length) {
    const id = stack.pop();
    if (!id || all.has(id)) continue;
    all.add(id);

    const children = childrenByParent.get(id) || [];
    for (const c of children) stack.push(c.id);
  }

  return all;
}

/* ---------------- PROVIDER ---------------- */

export function FileProvider({ children }) {
  const [folders, setFolders] = useState(initialFolders);
  const [files, setFiles] = useState(initialFiles);
  const [currentFolderId, setCurrentFolderId] = useState("root");
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalType, setModalType] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [modalData, setModalData] = useState(null);

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadedFile = {
      name: file.name,
      type: file.type,
      sizeBytes: file.size,
      url: URL.createObjectURL(file),
    };

    addUploadedFiles({
      filesToAdd: [uploadedFile],
      folderId: currentFolderId,
    });
  };

  /* ---------------- MODAL ---------------- */

  const openModal = useCallback((type, data = null) => {
    setModalType(type);

    if (data?.kind) {
      setSelectedItem(data);
      setModalData(null);
    } else {
      setSelectedItem(null);
      setModalData(data);
    }

    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setModalType(null);
    setSelectedItem(null);
    setModalData(null);
  }, []);

  /* ---------------- NAVIGATION ---------------- */

  const openFolder = useCallback((folderId) => {
    setCurrentFolderId(folderId);
    setSelectedItem(null);
  }, []);

  /* ---------------- CRUD ---------------- */

  const createFolder = useCallback(
    ({ name, parentId }) => {
      const trimmed = (name || "").trim();
      if (!trimmed) return false;

      const newFolder = {
        id: createId("f-"),
        name: trimmed,
        parentId: parentId ?? currentFolderId,
        createdAt: new Date().toISOString(),
      };

      setFolders((prev) => [newFolder, ...prev]);
      return true;
    },
    [currentFolderId],
  );

  const renameItem = useCallback(({ item, name }) => {
    const trimmed = (name || "").trim();
    if (!item || !trimmed) return false;

    if (item.kind === "folder") {
      setFolders((prev) =>
        prev.map((f) => (f.id === item.id ? { ...f, name: trimmed } : f)),
      );
      return true;
    }

    setFiles((prev) =>
      prev.map((f) =>
        f.id === item.id
          ? { ...f, name: trimmed, updatedAt: new Date().toISOString() }
          : f,
      ),
    );

    return true;
  }, []);

  const deleteItem = useCallback(
    ({ item }) => {
      if (!item) return false;

      if (item.kind === "folder") {
        if (item.id === "root") return false;

        const ids = collectFolderDescendants(folders, item.id);

        setFolders((prev) => prev.filter((f) => !ids.has(f.id)));
        setFiles((prev) => prev.filter((f) => !ids.has(f.folderId)));

        if (ids.has(currentFolderId)) setCurrentFolderId("root");

        return true;
      }

      setFiles((prev) => prev.filter((f) => f.id !== item.id));
      return true;
    },
    [folders, currentFolderId],
  );

  const addUploadedFiles = useCallback(
    ({ filesToAdd, folderId }) => {
      const target = folderId ?? currentFolderId;
      const now = new Date().toISOString();

      const mapped = (filesToAdd || []).map((f) => ({
        id: createId("u-"),
        name: f.name,
        type: f.type,
        size: f.sizeBytes ?? 0,
        folderId: target,
        url: f.url,
        content: f.content,
        createdAt: now,
        updatedAt: now,
      }));

      setFiles((prev) => [...mapped, ...prev]);
    },
    [currentFolderId],
  );

  /* ---------------- FILE OPS ---------------- */

  const moveFile = useCallback(({ fileId, targetFolderId }) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === fileId
          ? {
              ...f,
              folderId: targetFolderId,
              updatedAt: new Date().toISOString(),
            }
          : f,
      ),
    );
    return true;
  }, []);

  const copyFile = useCallback(
    ({ fileId, targetFolderId }) => {
      const source = files.find((f) => f.id === fileId);
      if (!source) return false;

      const copy = {
        ...source,
        id: createId("c-"),
        folderId: targetFolderId,
        name: `${source.name} (copy)`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setFiles((prev) => [copy, ...prev]);
      return true;
    },
    [files],
  );

  /* ---------------- ⭐ FAVORITES ---------------- */

  const toggleFavorite = useCallback(
    (item) => {
      const safeItem = {
        ...item,
        kind: item.kind || "file", // ✅ ensure kind exists
      };

      const id = safeItem.id;

      setFavorites((prev) => {
        const exists = prev.includes(id);

        if (exists) {
          openModal("confirmRemoveFavorite", safeItem);
          return prev;
        }

        return [...prev, id];
      });
    },
    [openModal],
  );

  const removeFavorite = useCallback((id) => {
    setFavorites((prev) => prev.filter((f) => f !== id));
  }, []);

  /* ---------------- ⏳ LOADING ---------------- */

  const startFakeLoading = useCallback(async (ms = 650) => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, ms));
    setIsLoading(false);
  }, []);

  /* ---------------- DERIVED ---------------- */

  const currentFolder = useMemo(
    () => folders.find((f) => f.id === currentFolderId) || folders[0],
    [folders, currentFolderId],
  );

  const breadcrumbFolders = useMemo(
    () => getFolderAncestors(folders, currentFolderId),
    [folders, currentFolderId],
  );

  const currentItems = useMemo(() => {
    const childFolders = folders
      .filter((f) => f.parentId === currentFolderId)
      .map(toFolderItem);

    const childFiles = files
      .filter((f) => f.folderId === currentFolderId)
      .map(toFileItem);

    return [...childFolders, ...childFiles];
  }, [folders, files, currentFolderId]);

  const recentFiles = useMemo(() => {
    return [...files]
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt).getTime() -
          new Date(a.updatedAt || a.createdAt).getTime(),
      )
      .slice(0, 8)
      .map(toFileItem);
  }, [files]);

  const stats = useMemo(() => {
    const totalFiles = files.length;
    const totalFolders = folders.length - 1;

    const usedBytes = files.reduce((sum, f) => sum + (Number(f.size) || 0), 0);

    return {
      totalFiles,
      totalFolders: Math.max(0, totalFolders),
      storage: {
        capacityBytes: mockStorage.capacityBytes,
        usedBytes: Math.max(mockStorage.usedBytes, usedBytes),
      },
    };
  }, [files, folders]);

  /* ---------------- CONTEXT ---------------- */

  const value = {
    files,
    folders,
    currentFolderId,
    currentFolder,
    breadcrumbFolders,
    currentItems,
    selectedItem,
    modalType,
    isModalOpen,
    isLoading,
    stats,
    recentFiles,
    favorites,
    modalData,

    addUploadedFiles,
    toggleFavorite,
    removeFavorite,
    setFavorites,

    setSelectedItem,
    setCurrentFolderId,
    openModal,
    closeModal,
    openFolder,
    createFolder,
    renameItem,
    deleteItem,
    moveFile,
    copyFile,
    startFakeLoading,
  };

  return <FileContext.Provider value={value}>{children}</FileContext.Provider>;
}
