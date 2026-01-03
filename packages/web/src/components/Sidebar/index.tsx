import { useEffect, useCallback, useState, useMemo } from 'react';
import { useFileStore } from '../../stores/fileStore';
import { useBoardStore } from '../../stores/boardStore';
import { FolderTree } from './FolderTree';

export function Sidebar() {
  const [filter, setFilter] = useState('');
  const {
    folders,
    filesByFolder,
    expandedFolders,
    isLoading,
    loadFolders,
    addFolder,
    removeFolder,
    refreshFiles,
    toggleFolder,
  } = useFileStore();

  // Filter files by filename
  const filteredFilesByFolder = useMemo(() => {
    if (!filter.trim()) return filesByFolder;
    const lowerFilter = filter.toLowerCase();
    const result: Record<string, typeof filesByFolder[string]> = {};
    for (const [folderId, files] of Object.entries(filesByFolder)) {
      result[folderId] = files.filter((f) =>
        f.name.toLowerCase().includes(lowerFilter)
      );
    }
    return result;
  }, [filesByFolder, filter]);

  const { isDirty, isSaving, boardPath, saveToFolder, saveBoard } = useBoardStore();

  useEffect(() => {
    loadFolders();
  }, [loadFolders]);

  const handleAddFolder = useCallback(async () => {
    const path = prompt('Enter folder path:');
    if (path) {
      await addFolder(path);
    }
  }, [addFolder]);

  const handleSave = useCallback(async () => {
    const promptForName = async (): Promise<string | null> => {
      const name = window.prompt('Enter a name for the board:');
      return name;
    };
    await saveBoard(promptForName);
  }, [saveBoard]);

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>Canvas</h1>
        <button
          className="btn btn-icon btn-secondary"
          onClick={handleAddFolder}
          title="Add folder"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            <line x1="12" y1="11" x2="12" y2="17" />
            <line x1="9" y1="14" x2="15" y2="14" />
          </svg>
        </button>
      </div>

      <div className="sidebar-filter">
        <input
          type="text"
          placeholder="Filter files..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="filter-input"
        />
      </div>

      <div className="sidebar-content">
        {isLoading && folders.length === 0 ? (
          <div className="empty-state">
            <p>Loading...</p>
          </div>
        ) : folders.length === 0 ? (
          <div className="empty-state">
            <h3>No folders added</h3>
            <p>Click the + button to add a folder with markdown files</p>
          </div>
        ) : (
          folders.map((folder) => (
            <FolderTree
              key={folder.id}
              folder={folder}
              files={filteredFilesByFolder[folder.id] || []}
              isExpanded={expandedFolders.has(folder.id)}
              onToggle={() => toggleFolder(folder.id)}
              onRefresh={() => refreshFiles(folder.id)}
              onRemove={() => removeFolder(folder.id)}
            />
          ))
        )}
      </div>

      <div className="sidebar-footer">
        {boardPath || saveToFolder ? (
          <button
            className={`btn ${isDirty ? 'btn-primary' : 'btn-secondary'}`}
            onClick={handleSave}
            disabled={isSaving || !isDirty}
            style={{ flex: 1 }}
          >
            {isSaving
              ? 'Saving...'
              : isDirty
                ? boardPath
                  ? 'Save'
                  : 'Save as New'
                : 'Saved'}
          </button>
        ) : (
          <div className="empty-state" style={{ padding: '8px', margin: 0 }}>
            <p style={{ fontSize: '12px', margin: 0 }}>
              Run with --save-to to enable saving
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
