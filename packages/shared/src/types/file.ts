export interface FolderInfo {
  id: string;
  path: string;
  name: string;
  fileCount: number;
}

export interface FileInfo {
  id: string;
  path: string;
  relativePath: string;
  name: string;
  extension: string;
  size: number;
  modifiedAt: string;
  folderId: string;
}

export interface FileContent {
  id: string;
  content: string;
  frontmatter?: Record<string, unknown>;
}
