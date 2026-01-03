import { useRef } from 'react';
import type { BoardFile } from '@canvas/shared';
import { createEmptyBoard } from '@canvas/shared';
import { api } from '../lib/api';

export function useBoard() {
  const boardRef = useRef<BoardFile>(createEmptyBoard());

  const load = async () => {
    const { board, path } = await api.getBoard();
    if (board) {
      boardRef.current = board;
    }
    return { board, path };
  };

  const save = async (document: unknown) => {
    const boardToSave: BoardFile = {
      ...boardRef.current,
      modifiedAt: new Date().toISOString(),
      document: document as BoardFile['document'],
    };
    await api.saveBoard(boardToSave);
    boardRef.current = boardToSave;
  };

  return { load, save };
}
