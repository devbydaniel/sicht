import path from 'path';
import fs from 'fs-extra';
import open from 'open';
import { createServer } from '../server.js';
import { createEmptyBoard } from '@canvas/shared';

interface OpenOptions {
  folder?: string;
  saveTo: string;
  port: string;
  browser: boolean;
}

export async function openCommand(
  boardPath: string | undefined,
  options: OpenOptions
) {
  const port = parseInt(options.port, 10);
  const saveToPath = path.resolve(options.saveTo);

  // Resolve paths
  const config = {
    boardPath: boardPath ? path.resolve(boardPath) : null,
    saveToFolder: saveToPath,
    watchFolders: options.folder ? [path.resolve(options.folder)] : [],
    port,
  };

  // Validate board file if provided
  if (config.boardPath) {
    if (!config.boardPath.endsWith('.json')) {
      console.error('Error: Board file must be a .json file');
      process.exit(1);
    }

    // Create if doesn't exist
    if (!await fs.pathExists(config.boardPath)) {
      console.log(`Creating new board at ${config.boardPath}`);
      await fs.writeJson(config.boardPath, createEmptyBoard(), { spaces: 2 });
    }
  }

  // Validate folder if provided
  if (options.folder) {
    const folderPath = path.resolve(options.folder);
    if (!await fs.pathExists(folderPath)) {
      console.error(`Error: Folder not found: ${folderPath}`);
      process.exit(1);
    }

    const stat = await fs.stat(folderPath);
    if (!stat.isDirectory()) {
      console.error(`Error: Path is not a directory: ${folderPath}`);
      process.exit(1);
    }
  }

  // Validate save-to folder
  if (!await fs.pathExists(saveToPath)) {
    console.error(`Error: Save-to folder not found: ${saveToPath}`);
    process.exit(1);
  }

  const saveToStat = await fs.stat(saveToPath);
  if (!saveToStat.isDirectory()) {
    console.error(`Error: Save-to path is not a directory: ${saveToPath}`);
    process.exit(1);
  }

  // Start server
  const server = await createServer(config);

  console.log(`\n  Canvas is running at http://localhost:${port}\n`);

  // Open browser
  if (options.browser) {
    await open(`http://localhost:${port}`);
  }

  // Handle shutdown
  process.on('SIGINT', async () => {
    console.log('\nShutting down...');
    server.close();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    server.close();
    process.exit(0);
  });
}
