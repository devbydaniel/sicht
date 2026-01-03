import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs-extra';
import { glob } from 'glob';
import crypto from 'crypto';
import type {
  FolderInfo,
  FileInfo,
  BoardFile,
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
import { createEmptyBoard } from '@canvas/shared';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface ServerConfig {
  boardPath: string | null;
  saveToFolder: string | null;
  watchFolders: string[];
  port: number;
}

// In-memory storage
let folders: FolderInfo[] = [];
let currentBoardPath: string | null = null;
let currentBoard: BoardFile | null = null;
let saveToFolder: string | null = null;

function generateId(input: string): string {
  return crypto.createHash('md5').update(input).digest('hex').slice(0, 8);
}

async function getFilesInFolder(folder: FolderInfo): Promise<FileInfo[]> {
  const pattern = path.join(folder.path, '**/*.md');
  const files = await glob(pattern, { nodir: true });

  return Promise.all(
    files.map(async (filePath) => {
      const stat = await fs.stat(filePath);
      const relativePath = path.relative(folder.path, filePath);
      const name = path.basename(filePath, '.md');

      return {
        id: generateId(filePath),
        path: filePath,
        relativePath,
        name,
        extension: '.md',
        size: stat.size,
        modifiedAt: stat.mtime.toISOString(),
        folderId: folder.id,
      };
    })
  );
}

export async function createServer(config: ServerConfig) {
  const app = express();
  app.use(express.json());

  currentBoardPath = config.boardPath;
  saveToFolder = config.saveToFolder;

  // Initialize folders from config
  for (const folderPath of config.watchFolders) {
    const folder: FolderInfo = {
      id: generateId(folderPath),
      path: folderPath,
      name: path.basename(folderPath),
      fileCount: 0,
    };
    const files = await getFilesInFolder(folder);
    folder.fileCount = files.length;
    folders.push(folder);
  }

  // Load board if path provided
  if (config.boardPath && await fs.pathExists(config.boardPath)) {
    try {
      currentBoard = await fs.readJson(config.boardPath);
    } catch (e) {
      console.error('Failed to load board file:', e);
      currentBoard = createEmptyBoard();
    }
  }

  // ============ API Routes ============

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', version: '1.0.0' });
  });

  // Config
  app.get('/api/config', (_req, res) => {
    const response: ConfigResponse = {
      boardPath: currentBoardPath,
      saveToFolder,
      watchedFolders: folders.map((f) => f.path),
      port: config.port,
    };
    res.json(response);
  });

  // ============ Folder Routes ============

  app.get('/api/folders', (_req, res) => {
    const response: GetFoldersResponse = { folders };
    res.json(response);
  });

  app.post('/api/folders', async (req, res) => {
    try {
      const { path: folderPath } = req.body as AddFolderRequest;
      const absolutePath = path.resolve(folderPath);

      if (!await fs.pathExists(absolutePath)) {
        return res.status(404).json({ error: 'Folder not found' });
      }

      const stat = await fs.stat(absolutePath);
      if (!stat.isDirectory()) {
        return res.status(400).json({ error: 'Path is not a directory' });
      }

      // Check if already added
      if (folders.some((f) => f.path === absolutePath)) {
        return res.status(400).json({ error: 'Folder already added' });
      }

      const folder: FolderInfo = {
        id: generateId(absolutePath),
        path: absolutePath,
        name: path.basename(absolutePath),
        fileCount: 0,
      };

      const files = await getFilesInFolder(folder);
      folder.fileCount = files.length;
      folders.push(folder);

      const response: AddFolderResponse = { folder, files };
      res.json(response);
    } catch (e) {
      res.status(500).json({ error: 'Failed to add folder' });
    }
  });

  app.delete('/api/folders/:id', (req, res) => {
    const { id } = req.params;
    const index = folders.findIndex((f) => f.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Folder not found' });
    }

    folders.splice(index, 1);
    res.json({ success: true });
  });

  // ============ File Routes ============

  app.get('/api/folders/:id/files', async (req, res) => {
    try {
      const { id } = req.params;
      const folder = folders.find((f) => f.id === id);

      if (!folder) {
        return res.status(404).json({ error: 'Folder not found' });
      }

      const files = await getFilesInFolder(folder);
      folder.fileCount = files.length;

      const response: GetFilesResponse = { files };
      res.json(response);
    } catch (e) {
      res.status(500).json({ error: 'Failed to get files' });
    }
  });

  app.get('/api/files/:id/content', async (req, res) => {
    try {
      const { id } = req.params;

      // Find file across all folders
      for (const folder of folders) {
        const files = await getFilesInFolder(folder);
        const file = files.find((f) => f.id === id);

        if (file) {
          const content = await fs.readFile(file.path, 'utf-8');
          const response: GetFileContentResponse = {
            id: file.id,
            content,
          };
          return res.json(response);
        }
      }

      res.status(404).json({ error: 'File not found' });
    } catch (e) {
      res.status(500).json({ error: 'Failed to read file' });
    }
  });

  // ============ Board Routes ============

  app.get('/api/board', (_req, res) => {
    const response: GetBoardResponse = {
      board: currentBoard,
      source: currentBoard ? 'file' : 'new',
      path: currentBoardPath ?? undefined,
    };
    res.json(response);
  });

  app.put('/api/board', async (req, res) => {
    try {
      const { state } = req.body as SaveBoardRequest;

      // Update modified time
      state.modifiedAt = new Date().toISOString();
      currentBoard = state;

      // Save to file if path exists
      if (currentBoardPath) {
        await fs.writeJson(currentBoardPath, state, { spaces: 2 });
      }

      const response: SaveBoardResponse = {
        success: true,
        path: currentBoardPath ?? '',
        savedAt: state.modifiedAt,
      };
      res.json(response);
    } catch (e) {
      res.status(500).json({ error: 'Failed to save board' });
    }
  });

  app.post('/api/board/set-path', async (req, res) => {
    try {
      const { path: boardPath } = req.body;
      const absolutePath = path.resolve(boardPath);

      if (!absolutePath.endsWith('.json')) {
        return res.status(400).json({ error: 'Board path must be a .json file' });
      }

      currentBoardPath = absolutePath;

      // Create file if it doesn't exist
      if (!await fs.pathExists(absolutePath)) {
        const newBoard = createEmptyBoard();
        await fs.writeJson(absolutePath, newBoard, { spaces: 2 });
        currentBoard = newBoard;
      } else {
        currentBoard = await fs.readJson(absolutePath);
      }

      res.json({ success: true, path: absolutePath });
    } catch (e) {
      res.status(500).json({ error: 'Failed to set board path' });
    }
  });

  app.post('/api/board/create', async (req, res) => {
    try {
      if (!saveToFolder) {
        return res.status(400).json({ error: 'No save-to folder configured' });
      }

      const { state, name } = req.body as CreateBoardRequest;

      // Slugify the name: lowercase, replace spaces/special chars with hyphens
      const slug = name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

      // Generate filename: YYYYMMDD--slug.json
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, ''); // YYYYMMDD
      const filename = `${dateStr}--${slug || 'untitled'}.json`;
      const absolutePath = path.join(saveToFolder, filename);

      // Use the board state from the frontend
      const newBoard = state;
      newBoard.createdAt = now.toISOString();
      newBoard.modifiedAt = now.toISOString();
      await fs.writeJson(absolutePath, newBoard, { spaces: 2 });

      currentBoardPath = absolutePath;
      currentBoard = newBoard;

      const response: CreateBoardResponse = {
        success: true,
        path: absolutePath,
      };
      res.json(response);
    } catch (e) {
      res.status(500).json({ error: 'Failed to create board' });
    }
  });

  // ============ Static File Serving ============

  // Serve web app
  const webDistPath = path.join(__dirname, 'web');
  if (await fs.pathExists(webDistPath)) {
    app.use(express.static(webDistPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(webDistPath, 'index.html'));
    });
  } else {
    // Development mode - proxy or serve placeholder
    app.get('/', (_req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Canvas</title>
            <style>
              body { font-family: system-ui; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #1a1a2e; color: #eee; }
              .container { text-align: center; }
              h1 { color: #7c3aed; }
              p { color: #888; }
              code { background: #2a2a3e; padding: 2px 8px; border-radius: 4px; }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>Canvas Server Running</h1>
              <p>Web app not built yet. Run <code>npm run build</code> in packages/web first.</p>
              <p>API available at <code>/api/*</code></p>
            </div>
          </body>
        </html>
      `);
    });
  }

  return new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const server = app.listen(config.port, () => {
      resolve(server);
    });
  });
}
