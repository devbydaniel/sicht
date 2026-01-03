import React, { useCallback, useEffect, useState, useRef } from 'react';
import { Tldraw, Editor, createShapeId, TLStoreEventInfo } from 'tldraw';
import 'tldraw/tldraw.css';
import { MarkdownCardUtil } from '../../shapes/MarkdownCard';
import type { MarkdownCardShape } from '../../shapes/MarkdownCard';
import type { FileInfo } from '@canvas/shared';
import { api } from '../../lib/api';
import { useBoardStore } from '../../stores/boardStore';
import { setEditor as setEditorRef } from '../../lib/editorRef';

const shapeUtils = [MarkdownCardUtil];

export function Canvas() {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { board, markDirty, loadBoard } = useBoardStore();

  // Load initial board state
  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  // Handle editor mount
  const handleMount = useCallback((editor: Editor) => {
    setEditor(editor);
    setEditorRef(editor);

    // Listen for store changes to mark dirty
    const unsubscribe = editor.store.listen((info: TLStoreEventInfo) => {
      if (info.source === 'user') {
        markDirty();
      }
    });

    return () => {
      unsubscribe();
      setEditorRef(null);
    };
  }, [markDirty]);

  // Load board snapshot into editor
  useEffect(() => {
    if (editor && board?.document?.store && Object.keys(board.document.store).length > 0) {
      try {
        // Only load if there's actual content
        editor.store.loadSnapshot(board.document as any);
      } catch (e) {
        console.error('Failed to load snapshot:', e);
      }
    }
  }, [editor, board]);

  // Handle drag over
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    // Only set to false if we're actually leaving the container
    if (!containerRef.current?.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
    }
  }, []);

  // Handle drop
  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);

      if (!editor) return;

      const data = e.dataTransfer.getData('application/json');
      if (!data) return;

      try {
        const parsed = JSON.parse(data);
        if (parsed.type !== 'markdown-file') return;

        const file: FileInfo = parsed.file;

        // Get file content
        const { content } = await api.getFileContent(file.id);

        // Get drop position in canvas coordinates
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;

        const point = editor.screenToPage({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });

        // Create the markdown card shape
        const shapeId = createShapeId();
        editor.createShape<MarkdownCardShape>({
          id: shapeId,
          type: 'markdown-card',
          x: point.x - 160, // Center the card on drop point
          y: point.y - 20,
          props: {
            fileId: file.id,
            filePath: file.path,
            fileName: file.name,
            content,
            w: 320,
            h: 400,
            collapsed: false,
            headerColor: '#14B8A6',
          },
        });

        // Select the new shape
        editor.select(shapeId);

      } catch (err) {
        console.error('Failed to create card:', err);
      }
    },
    [editor]
  );

  return (
    <div
      ref={containerRef}
      className="canvas-area"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <Tldraw
        shapeUtils={shapeUtils}
        onMount={handleMount}
      />
      {isDragOver && (
        <div className="drop-overlay">
          <div className="drop-overlay-text">Drop to add to canvas</div>
        </div>
      )}
    </div>
  );
}
