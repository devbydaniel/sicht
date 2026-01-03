import { create } from 'zustand';
import type { BoardFile } from '@canvas/shared';
import { createEmptyBoard } from '@canvas/shared';
import { api } from '../lib/api';
import { getEditorSnapshot } from '../lib/editorRef';

interface BoardStore {
  board: BoardFile | null;
  boardPath: string | null;
  saveToFolder: string | null;
  isDirty: boolean;
  isSaving: boolean;
  lastSaved: string | null;
  error: string | null;

  // Actions
  loadBoard: () => Promise<void>;
  saveBoard: (promptForName?: () => Promise<string | null>) => Promise<void>;
  updateBoard: (updates: Partial<BoardFile>) => void;
  setDocument: (document: BoardFile['document']) => void;
  markDirty: () => void;
}

export const useBoardStore = create<BoardStore>((set, get) => ({
  board: null,
  boardPath: null,
  saveToFolder: null,
  isDirty: false,
  isSaving: false,
  lastSaved: null,
  error: null,

  loadBoard: async () => {
    try {
      const [{ board, path }, config] = await Promise.all([
        api.getBoard(),
        api.getConfig(),
      ]);
      set({
        board: board || createEmptyBoard(),
        boardPath: path || null,
        saveToFolder: config.saveToFolder,
        isDirty: false,
      });
    } catch (e) {
      set({
        board: createEmptyBoard(),
        error: (e as Error).message,
      });
    }
  },

  saveBoard: async (promptForName?: () => Promise<string | null>) => {
    const { board, boardPath, saveToFolder } = get();
    if (!board) return;

    // Need either an existing board path or a save-to folder
    if (!boardPath && !saveToFolder) return;

    // Get current editor snapshot and merge with board
    const snapshot = getEditorSnapshot();
    const boardToSave: BoardFile = {
      ...board,
      document: snapshot
        ? (snapshot as unknown as BoardFile['document'])
        : board.document,
    };

    // If no board path, prompt for name first
    if (!boardPath && saveToFolder) {
      if (!promptForName) return;
      const name = await promptForName();
      if (!name) return; // User cancelled

      set({ isSaving: true, error: null });
      try {
        const { path: newPath } = await api.createBoard(boardToSave, name);
        set({
          boardPath: newPath,
          isSaving: false,
          isDirty: false,
          lastSaved: new Date().toISOString(),
        });
      } catch (e) {
        set({
          isSaving: false,
          error: (e as Error).message,
        });
      }
      return;
    }

    set({ isSaving: true, error: null });
    try {
      const { savedAt } = await api.saveBoard(boardToSave);
      set({
        isSaving: false,
        isDirty: false,
        lastSaved: savedAt,
      });
    } catch (e) {
      set({
        isSaving: false,
        error: (e as Error).message,
      });
    }
  },

  updateBoard: (updates: Partial<BoardFile>) => {
    set((state) => ({
      board: state.board ? { ...state.board, ...updates } : null,
      isDirty: true,
    }));
  },

  setDocument: (document: BoardFile['document']) => {
    set((state) => ({
      board: state.board ? { ...state.board, document } : null,
      isDirty: true,
    }));
  },

  markDirty: () => {
    set({ isDirty: true });
  },
}));
