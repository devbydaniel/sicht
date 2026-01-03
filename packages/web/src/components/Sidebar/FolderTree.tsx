import type { FolderInfo, FileInfo } from '@canvas/shared';
import { FileItem } from './FileItem';

interface Props {
  folder: FolderInfo;
  files: FileInfo[];
  isExpanded: boolean;
  onToggle: () => void;
  onRefresh: () => void;
  onRemove: () => void;
}

export function FolderTree({
  folder,
  files,
  isExpanded,
  onToggle,
  onRefresh,
  onRemove,
}: Props) {
  return (
    <div className="folder-item">
      <div className="folder-header" onClick={onToggle}>
        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {isExpanded ? (
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          ) : (
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          )}
        </svg>
        <span className="folder-name">{folder.name}</span>
        <span className="folder-count">{files.length}</span>
        <button
          className="btn btn-icon btn-secondary"
          onClick={(e) => {
            e.stopPropagation();
            onRefresh();
          }}
          title="Refresh files"
          style={{ padding: '4px', marginLeft: '4px' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
        </button>
        <button
          className="btn btn-icon btn-secondary"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          title="Remove folder"
          style={{ padding: '4px' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {isExpanded && (
        <div className="file-list">
          {files.length === 0 ? (
            <div className="empty-state">
              <p>No markdown files found</p>
            </div>
          ) : (
            files.map((file) => <FileItem key={file.id} file={file} />)
          )}
        </div>
      )}
    </div>
  );
}
