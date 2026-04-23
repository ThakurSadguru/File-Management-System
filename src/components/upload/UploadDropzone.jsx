import { useCallback, useState } from 'react'
import { UploadCloud } from 'lucide-react'
import { useFileContext } from '../../context/useFileContext'

function inferTypeFromName(name) {
  const ext = (name.split('.').pop() || '').toLowerCase()
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'image'
  if (['mp4', 'webm', 'mov'].includes(ext)) return 'video'
  if (ext === 'pdf') return 'pdf'
  if (['txt', 'md'].includes(ext)) return 'text'
  if (['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'].includes(ext)) return 'document'
  return 'other'
}

export default function UploadDropzone() {
  const { addUploadedFiles, startFakeLoading } = useFileContext()
  const [isOver, setIsOver] = useState(false)

  const onDrop = useCallback(
    async (e) => {
      e.preventDefault()
      setIsOver(false)
      const list = Array.from(e.dataTransfer.files || [])
      if (!list.length) return
      await startFakeLoading(800)
      addUploadedFiles({
        filesToAdd: list.map((f) => ({
          name: f.name,
          type: inferTypeFromName(f.name),
          sizeBytes: f.size,
        })),
      })
    },
    [addUploadedFiles, startFakeLoading],
  )

  return (
    <div
      className={`dropzone ${isOver ? 'over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setIsOver(true)
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={onDrop}
      role="region"
      aria-label="Upload dropzone"
    >
      <UploadCloud size={20} />
      <div className="dz-title">Drag and drop files to upload</div>
      <div className="dz-sub">Mock upload with fake loading (no backend)</div>
    </div>
  )
}

