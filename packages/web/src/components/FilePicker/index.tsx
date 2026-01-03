import { useEffect, useCallback, useState, useMemo, useRef } from 'react';
import { useFileStore } from '../../stores/fileStore';
import { FolderTree } from '../Sidebar/FolderTree';
import './FilePicker.css';

interface FilePickerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FilePicker({ isOpen, onClose }: FilePickerProps) {
  const [filter, setFilter] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    if (isOpen) {
      loadFolders();
    }
  }, [isOpen, loadFolders]);

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    // Delay to avoid immediate close
    setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 0);

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  const handleAddFolder = useCallback(async () => {
    const path = prompt('Enter folder path:');
    if (path) {
      await addFolder(path);
    }
  }, [addFolder]);

  if (!isOpen) return null;

  return (
    <div ref={menuRef} className="file-picker-menu">
      <div className="file-picker-header">
        <span>Files</span>
        <button
          className="btn-icon-sm"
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

      <input
        type="text"
        placeholder="Filter..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="file-picker-filter"
      />

      <div className="file-picker-content">
        {isLoading && folders.length === 0 ? (
          <div className="empty-state-sm">Loading...</div>
        ) : folders.length === 0 ? (
          <div className="empty-state-sm">
            No folders added.<br />
            Click + to add one.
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
    </div>
  );
}
