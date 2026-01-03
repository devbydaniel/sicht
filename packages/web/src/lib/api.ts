import type {
  GetFoldersResponse,
  AddFolderRequest,
  AddFolderResponse,
  GetFilesResponse,
  GetFileContentResponse,
  GetBoardResponse,
  SaveBoardRequest,
  SaveBoardResponse,
  ConfigResponse,
  CreateBoardRequest,
  CreateBoardResponse,
} from '@canvas/shared';

const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

export const api = {
  // Config
  getConfig: () => request<ConfigResponse>('/config'),

  // Folders
  getFolders: () => request<GetFoldersResponse>('/folders'),

  addFolder: (path: string) =>
    request<AddFolderResponse>('/folders', {
      method: 'POST',
      body: JSON.stringify({ path } as AddFolderRequest),
    }),

  removeFolder: (id: string) =>
    request<{ success: boolean }>(`/folders/${id}`, {
      method: 'DELETE',
    }),

  // Files
  getFiles: (folderId: string) =>
    request<GetFilesResponse>(`/folders/${folderId}/files`),

  getFileContent: (fileId: string) =>
    request<GetFileContentResponse>(`/files/${fileId}/content`),

  // Board
  getBoard: () => request<GetBoardResponse>('/board'),

  saveBoard: (state: SaveBoardRequest['state']) =>
    request<SaveBoardResponse>('/board', {
      method: 'PUT',
      body: JSON.stringify({ state } as SaveBoardRequest),
    }),

  setBoardPath: (path: string) =>
    request<{ success: boolean; path: string }>('/board/set-path', {
      method: 'POST',
      body: JSON.stringify({ path }),
    }),

  createBoard: (state: CreateBoardRequest['state'], name: string) =>
    request<CreateBoardResponse>('/board/create', {
      method: 'POST',
      body: JSON.stringify({ state, name } as CreateBoardRequest),
    }),
};
