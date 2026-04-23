import { useFileContext } from "../context/useFileContext";
import FileList from "../components/file/FileList";

export default function Favorites() {
  const { files, folders, favorites } = useFileContext();

  const favoriteItems = [
    ...folders.map((f) => ({ ...f, kind: "folder" })),
    ...files.map((f) => ({ ...f, kind: "file" })),
  ].filter((item) => favorites.includes(item.id));

  return (
    <div className="page">
      <h2>⭐ Favorites</h2>

      <FileList items={favoriteItems} isLoading={false} />
    </div>
  );
}
