import { useState, useEffect } from 'react';
import type { FolderInfo, FileInfo } from '@canvas/shared';
import { api } from '../lib/api';

export function useFiles() {
  const [folders, setFolders] = useState<FolderInfo[]>([]);
  const [filesByFolder, setFilesByFolder] = useState<Record<string, FileInfo[]>>({});
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);

  // Load on mount
  useEffect(() => {
    const loadFiles = async (folderId: string) => {
      try {
        const { files } = await api.getFiles(folderId);
        setFilesByFolder((prev) => ({ ...prev, [folderId]: files }));
      } catch (e) {
        console.error('Failed to load files:', e);
      }
    };

    const loadFolders = async () => {
      setIsLoading(true);
      try {
        const { folders } = await api.getFolders();
        setFolders(folders);
        setExpandedFolders(new Set(folders.map((f) => f.id)));
        for (const folder of folders) {
          loadFiles(folder.id);
        }
      } catch (e) {
        console.error('Failed to load folders:', e);
      } finally {
        setIsLoading(false);
      }
    };

    loadFolders();
  }, []);

  const addFolder = async (path: string) => {
    setIsLoading(true);
    try {
      const { folder, files } = await api.addFolder(path);
      setFolders((prev) => [...prev, folder]);
      setFilesByFolder((prev) => ({ ...prev, [folder.id]: files }));
      setExpandedFolders((prev) => new Set([...prev, folder.id]));
    } catch (e) {
      console.error('Failed to add folder:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  };

  return {
    folders,
    filesByFolder,
    expandedFolders,
    isLoading,
    addFolder,
    toggleFolder,
  };
}
