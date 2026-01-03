import type { FolderInfo, FileInfo, FileContent } from './file.js';
import type { BoardFile } from './board.js';

// Folder endpoints
export interface GetFoldersResponse {
  folders: FolderInfo[];
}

export interface AddFolderRequest {
  path: string;
}

export interface AddFolderResponse {
  folder: FolderInfo;
  files: FileInfo[];
}

// File endpoints
export interface GetFilesResponse {
  files: FileInfo[];
}

export interface GetFileContentResponse extends FileContent {}

// Board endpoints
export interface GetBoardResponse {
  board: BoardFile | null;
  source: 'file' | 'new';
  path?: string;
}

export interface SaveBoardRequest {
  state: BoardFile;
}

export interface SaveBoardResponse {
  success: boolean;
  path: string;
  savedAt: string;
}

// Config
export interface ConfigResponse {
  boardPath: string | null;
  saveToFolder: string | null;
  watchedFolders: string[];
  port: number;
}

// Create board
export interface CreateBoardRequest {
  state: BoardFile;
  name: string;
}

export interface CreateBoardResponse {
  success: boolean;
  path: string;
}

// Health
export interface HealthResponse {
  status: 'ok';
  version: string;
}
