import type { BoardFile } from '@canvas/shared';
import { createEmptyBoard } from '@canvas/shared';
import { api } from '../lib/api';

// Module-level state shared across all hook instances
let currentBoard: BoardFile = createEmptyBoard();
let currentPath: string | null = null;

export function useBoard() {
  const load = async () => {
    const { board, path } = await api.getBoard();
    if (board) {
      currentBoard = board;
    }
    currentPath = path ?? null;
    return { board, path };
  };

  const save = async (document: unknown) => {
    const boardToSave: BoardFile = {
      ...currentBoard,
      modifiedAt: new Date().toISOString(),
      document: document as BoardFile['document'],
    };
    await api.saveBoard(boardToSave);
    currentBoard = boardToSave;
  };

  const create = async (document: unknown, name: string) => {
    const boardToSave: BoardFile = {
      ...currentBoard,
      modifiedAt: new Date().toISOString(),
      document: document as BoardFile['document'],
    };
    const response = await api.createBoard(boardToSave, name);
    currentPath = response.path;
    currentBoard = boardToSave;
    return response;
  };

  const getBoardPath = () => currentPath;

  return { load, save, create, getBoardPath };
}
