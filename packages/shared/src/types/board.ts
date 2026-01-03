import type { FolderInfo } from './file.js';

export interface BoardFile {
  version: '1.0';
  createdAt: string;
  modifiedAt: string;
  document: TLStoreSnapshot;
  extensions: BoardExtensions;
}

export interface TLStoreSnapshot {
  store: Record<string, unknown>;
  schema?: Record<string, unknown>;
}

export interface BoardExtensions {
  folders: WatchedFolder[];
  fileBindings: FileBinding[];
  ui: UIState;
  settings: BoardSettings;
}

export interface WatchedFolder {
  id: string;
  path: string;
  addedAt: string;
  recursive: boolean;
  fileFilter?: string;
}

export interface FileBinding {
  fileId: string;
  filePath: string;
  shapeId: string;
  lastSyncHash: string;
}

export interface UIState {
  sidebarWidth: number;
  sidebarCollapsed: boolean;
  lastViewport: {
    x: number;
    y: number;
    zoom: number;
  };
}

export interface BoardSettings {
  autoSave: boolean;
  autoSaveInterval: number;
  theme: 'light' | 'dark' | 'system';
  defaultCardWidth: number;
  defaultCardHeight: number;
  snapToGrid: boolean;
  gridSize: number;
}

export function createEmptyBoard(): BoardFile {
  return {
    version: '1.0',
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
    document: {
      store: {},
    },
    extensions: {
      folders: [],
      fileBindings: [],
      ui: {
        sidebarWidth: 280,
        sidebarCollapsed: false,
        lastViewport: { x: 0, y: 0, zoom: 1 },
      },
      settings: {
        autoSave: true,
        autoSaveInterval: 30000,
        theme: 'system',
        defaultCardWidth: 320,
        defaultCardHeight: 400,
        snapToGrid: true,
        gridSize: 16,
      },
    },
  };
}
