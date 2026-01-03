import { create } from 'zustand';
import type { FolderInfo, FileInfo } from '@canvas/shared';
import { api } from '../lib/api';

interface FileStore {
  folders: FolderInfo[];
  filesByFolder: Record<string, FileInfo[]>;
  expandedFolders: Set<string>;
  isLoading: boolean;
  error: string | null;

  // Actions
  loadFolders: () => Promise<void>;
  addFolder: (path: string) => Promise<void>;
  removeFolder: (id: string) => Promise<void>;
  loadFiles: (folderId: string) => Promise<void>;
  refreshFiles: (folderId: string) => Promise<void>;
  toggleFolder: (folderId: string) => void;
}

export const useFileStore = create<FileStore>((set, get) => ({
  folders: [],
  filesByFolder: {},
  expandedFolders: new Set(),
  isLoading: false,
  error: null,

  loadFolders: async () => {
    set({ isLoading: true, error: null });
    try {
      const { folders } = await api.getFolders();
      // Expand all folders by default
      const allFolderIds = new Set(folders.map((f) => f.id));
      set({ folders, expandedFolders: allFolderIds, isLoading: false });

      // Load files for each folder
      for (const folder of folders) {
        get().loadFiles(folder.id);
      }
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  addFolder: async (path: string) => {
    set({ isLoading: true, error: null });
    try {
      const { folder, files } = await api.addFolder(path);
      set((state) => ({
        folders: [...state.folders, folder],
        filesByFolder: { ...state.filesByFolder, [folder.id]: files },
        expandedFolders: new Set([...state.expandedFolders, folder.id]),
        isLoading: false,
      }));
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },

  removeFolder: async (id: string) => {
    try {
      await api.removeFolder(id);
      set((state) => {
        const { [id]: _, ...rest } = state.filesByFolder;
        const newExpanded = new Set(state.expandedFolders);
        newExpanded.delete(id);
        return {
          folders: state.folders.filter((f) => f.id !== id),
          filesByFolder: rest,
          expandedFolders: newExpanded,
        };
      });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },

  loadFiles: async (folderId: string) => {
    try {
      const { files } = await api.getFiles(folderId);
      set((state) => ({
        filesByFolder: { ...state.filesByFolder, [folderId]: files },
      }));
    } catch (e) {
      console.error('Failed to load files:', e);
    }
  },

  refreshFiles: async (folderId: string) => {
    await get().loadFiles(folderId);
  },

  toggleFolder: (folderId: string) => {
    set((state) => {
      const newExpanded = new Set(state.expandedFolders);
      if (newExpanded.has(folderId)) {
        newExpanded.delete(folderId);
      } else {
        newExpanded.add(folderId);
      }
      return { expandedFolders: newExpanded };
    });
  },
}));
