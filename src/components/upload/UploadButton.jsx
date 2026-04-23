import { useRef } from "react";
import { Upload } from "lucide-react";
import { useFileContext } from "../../context/useFileContext";

function inferTypeFromName(name) {
  const ext = (name.split(".").pop() || "").toLowerCase();

  if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) return "image";
  if (["mp4", "webm", "mov"].includes(ext)) return "video";
  if (ext === "pdf") return "pdf";
  if (["txt", "md"].includes(ext)) return "text";
  if (["doc", "docx", "ppt", "pptx", "xls", "xlsx"].includes(ext))
    return "document";

  return "other";
}

export default function UploadButton({ variant = "primary" }) {
  const inputRef = useRef(null);
  const { addUploadedFiles, startFakeLoading } = useFileContext();

  const onPick = async (e) => {
    const list = Array.from(e.target.files || []);
    if (!list.length) return;

    await startFakeLoading(650);

    addUploadedFiles({
      filesToAdd: list.map((f) => ({
        name: f.name,
        type: inferTypeFromName(f.name),
        sizeBytes: f.size,
      })),
    });

    e.target.value = "";
  };

  return (
    <>
      <button
        className={`btn ${variant}`}
        type="button"
        onClick={() => inputRef.current?.click()}
      >
        <Upload size={16} />
        Upload
      </button>

      <input
        ref={inputRef}
        className="hidden"
        type="file"
        multiple
        onChange={onPick}
      />
    </>
  );
}
