import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { useFileContext } from "../../context/useFileContext";
import { isPreviewable } from "../../utils/fileType";
import ImageViewer from "../gallery/ImageViewer";
import mammoth from "mammoth";

function ModalFrame({ title, children, footer, onClose }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title">{title}</div>
          <button
            className="icon-btn"
            type="button"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-footer">{footer}</div> : null}
      </div>
    </div>
  );
}

function FolderSelect({ defaultValue, inputRef, folders, excludeId }) {
  const options = folders.filter((f) => f.id !== excludeId);
  return (
    <select className="select" defaultValue={defaultValue} ref={inputRef}>
      {options.map((f) => (
        <option key={f.id} value={f.id}>
          {f.name}
        </option>
      ))}
    </select>
  );
}

function DocxPreview({ file }) {
  const [html, setHtml] = useState("");

  useEffect(() => {
    fetch(file.url)
      .then((res) => res.arrayBuffer())
      .then((arrayBuffer) => mammoth.convertToHtml({ arrayBuffer }))
      .then((result) => setHtml(result.value))
      .catch(() => setHtml("Failed to load DOCX"));
  }, [file.url]);

  return (
    <div className="docx-preview" dangerouslySetInnerHTML={{ __html: html }} />
  );
}

function PreviewBody({ file }) {
  const [text, setText] = useState("");
  const [docxHtml, setDocxHtml] = useState("");

  if (!file || file.kind !== "file") return null;

  const type = file.type || "";

  const isImage = type.startsWith("image/");
  const isVideo = type.startsWith("video/");
  const isPdf = type === "application/pdf";
  const isText = type.startsWith("text/");
  const isDocx =
    type ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  // ✅ TEXT
  useEffect(() => {
    if (!isText) return;

    fetch(file.url)
      .then((res) => res.text())
      .then(setText)
      .catch(() => setText("Failed to load file"));
  }, [file.url, isText]);

  // ✅ DOCX
  useEffect(() => {
    if (!isDocx) return;

    fetch(file.url)
      .then((res) => res.arrayBuffer())
      .then((arrayBuffer) => mammoth.convertToHtml({ arrayBuffer }))
      .then((result) => setDocxHtml(result.value))
      .catch(() => setDocxHtml("Failed to load DOCX"));
  }, [file.url, isDocx]);

  // 🖼 IMAGE
  if (isImage) {
    return <ImageViewer src={file.url} alt={file.name} />;
  }

  // 🎥 VIDEO
  if (isVideo) {
    return <video className="preview-video" src={file.url} controls />;
  }

  // 📄 PDF (IMPORTANT FIX)
  if (isPdf) {
    return (
      <iframe
        key={file.url} // 👈 IMPORTANT FIX (forces reload correctly)
        className="preview-pdf"
        title={file.name}
        src={file.url}
      />
    );
  }

  // 📄 DOCX
  if (isDocx) {
    return (
      <div
        className="docx-preview"
        dangerouslySetInnerHTML={{ __html: docxHtml || "Loading..." }}
      />
    );
  }

  // 📝 TEXT
  if (isText) {
    return <pre className="preview-text">{text || "Loading..."}</pre>;
  }

  return <div className="muted">Preview not supported for this file type.</div>;
}

{
  /*function PreviewBody({ file }) {
  if (!file || file.kind !== "file") return null;

  if (!isPreviewable(file)) {
    return (
      <div className="muted">Preview not supported for this file type.</div>
    );
  }

  // ✅ Images now get the enhanced viewer with zoom/rotate
  if (file.type === "image") {
    return <ImageViewer src={file.url} alt={file.name} />;
  }

  if (file.type === "video") {
    return <video className="preview-video" src={file.url} controls />;
  }

  if (file.type === "pdf") {
    return <iframe className="preview-pdf" title={file.name} src={file.url} />;
  }

  if (file.type === "text") {
    return (
      <pre className="preview-text">{file.content || "(No text content)"}</pre>
    );
  }

  return <div className="muted">Preview not supported for this file type.</div>;
}*/
}

export default function Modal() {
  const {
    folders,
    currentFolderId,
    selectedItem,
    modalType,
    isModalOpen,
    closeModal,
    openModal,
    createFolder,
    renameItem,
    deleteItem,
    moveFile,
    copyFile,
    moveFolder,
    copyFolder,
    removeFavorite,
  } = useFileContext();

  const nameRef = useRef(null);
  const folderRef = useRef(null);

  const title = useMemo(() => {
    if (!modalType) return "";
    if (modalType === "create") return "Create folder";
    if (modalType === "rename")
      return `Rename ${selectedItem?.kind === "folder" ? "folder" : "file"}`;
    if (modalType === "delete") return "Delete confirmation";
    if (modalType === "move") return "Move file";
    if (modalType === "copy") return "Copy file";
    if (modalType === "preview") return "Preview";
    if (modalType === "favoriteAdded") return "Added to Favorites";
    if (modalType === "confirmRemoveFavorite") return "Remove from Favorites";
    if (modalType === "success") return "Success";
    return "Modal";
  }, [modalType, selectedItem?.kind]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isModalOpen, closeModal]);

  if (!isModalOpen) return null;
  const nameKey = `${modalType || "none"}:${selectedItem?.id || "none"}:${currentFolderId || "root"}`;

  const primary = () => {
    if (modalType === "create") {
      const name = nameRef.current?.value || "";
      const ok = createFolder({ name, parentId: currentFolderId });

      if (ok) {
        closeModal();
        openModal("success", { message: "Folder created successfully" });
      }
      return;
    }

    if (modalType === "confirmRemoveFavorite") {
      removeFavorite(selectedItem.id); // make sure this exists
      closeModal();
      return;
    }

    if (modalType === "rename") {
      const name = nameRef.current?.value || "";
      const ok = renameItem({ item: selectedItem, name });
      if (ok) closeModal();
      return;
    }

    if (modalType === "delete") {
      const ok = deleteItem({ item: selectedItem });
      if (ok) closeModal();
      return;
    }

    if (modalType === "move") {
      const targetFolderId =
        folderRef.current?.value || currentFolderId || "root";

      let ok = false;

      if (selectedItem?.kind === "file") {
        ok = moveFile({ fileId: selectedItem.id, targetFolderId });
      } else {
        ok = moveFolder({ folderId: selectedItem.id, targetFolderId });
      }

      if (ok) {
        closeModal();
        openModal("success", { message: "Moved successfully" });
      }
      return;
    }

    if (modalType === "copy") {
      const targetFolderId =
        folderRef.current?.value || currentFolderId || "root";

      let ok = false;

      if (selectedItem?.kind === "file") {
        ok = copyFile({ fileId: selectedItem.id, targetFolderId });
      } else {
        ok = copyFolder({ folderId: selectedItem.id, targetFolderId });
      }

      if (ok) {
        closeModal();
        openModal("success", { message: "Copied successfully" });
      }
      return;
    }
  };
  const footer = (() => {
    if (modalType === "preview") {
      return (
        <button className="btn" onClick={closeModal}>
          Close
        </button>
      );
    }

    if (modalType === "favoriteAdded" || modalType === "success") {
      return (
        <button className="btn primary" onClick={closeModal}>
          OK
        </button>
      );
    }

    const label =
      modalType === "create"
        ? "Create"
        : modalType === "rename"
          ? "Save"
          : modalType === "delete"
            ? "Delete"
            : modalType === "move"
              ? "Move"
              : modalType === "copy"
                ? "Copy"
                : modalType === "confirmRemoveFavorite"
                  ? "Remove"
                  : "OK";

    const danger =
      modalType === "delete" || modalType === "confirmRemoveFavorite";

    return (
      <>
        <button className="btn" onClick={closeModal}>
          Cancel
        </button>
        <button
          className={`btn ${danger ? "danger" : "primary"}`}
          onClick={primary}
        >
          {label}
        </button>
      </>
    );
  })();

  return (
    <ModalFrame title={title} onClose={closeModal} footer={footer}>
      {modalType === "create" ? (
        <div className="form">
          <label className="field">
            <span className="label">Folder name</span>
            <input
              key={nameKey}
              ref={nameRef}
              className="input"
              defaultValue=""
              placeholder="New folder"
              autoFocus
            />
          </label>
          <div className="muted">Created inside your current folder.</div>
        </div>
      ) : null}

      {modalType === "rename" ? (
        <div className="form">
          <label className="field">
            <span className="label">New name</span>
            <input
              key={nameKey}
              ref={nameRef}
              className="input"
              defaultValue={selectedItem?.name || ""}
              autoFocus
            />
          </label>
        </div>
      ) : null}

      {modalType === "delete" ? (
        <div className="form">
          <div className="confirm">
            Delete <b>{selectedItem?.name}</b>?
          </div>
          <div className="muted">
            {selectedItem?.kind === "folder"
              ? "This will also remove all nested folders and files (mock state only)."
              : "This action cannot be undone (mock state only)."}
          </div>
        </div>
      ) : null}

      {modalType === "move" || modalType === "copy" ? (
        <div className="form">
          <div className="muted">Select destination folder.</div>
          <FolderSelect
            defaultValue={currentFolderId || "root"}
            inputRef={folderRef}
            folders={folders}
            excludeId={null}
          />
          {/*selectedItem?.kind !== "file" ? (
            <div className="muted">Only files can be moved or copied.</div>
          ) : null*/}
        </div>
      ) : null}

      {modalType === "preview" ? (
        <div className="preview">
          <div className="preview-head">
            <div className="preview-name">{selectedItem?.name}</div>
            <div className="preview-sub">
              {selectedItem?.kind === "file" ? selectedItem.type : ""}
            </div>
          </div>
          <PreviewBody file={selectedItem} />
        </div>
      ) : null}

      {modalType === "success" ? (
        <div className="form">
          <div className="confirm">
            {selectedItem?.message || "Action completed"}
          </div>
        </div>
      ) : null}

      {modalType === "favoriteAdded" ? (
        <div className="form">
          <div className="confirm">Added to favorites ❤️</div>
        </div>
      ) : null}

      {modalType === "confirmRemoveFavorite" ? (
        <div className="form">
          <div className="confirm">
            Remove <b>{selectedItem?.name}</b> from favorites?
          </div>
        </div>
      ) : null}
    </ModalFrame>
  );
}
