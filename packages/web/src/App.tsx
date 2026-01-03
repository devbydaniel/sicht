import { useState, useCallback, useEffect } from 'react';
import { Tldraw, Editor, createShapeId, Box } from 'tldraw';
import 'tldraw/tldraw.css';
import { MarkdownCardUtil } from './shapes/MarkdownCard';
import type { MarkdownCardShape } from './shapes/MarkdownCard';
import type { FileInfo } from '@canvas/shared';
import { api } from './lib/api';
import { useBoard } from './hooks/useBoard';
import { CustomUi } from './components/Canvas';
import { TooltipProvider } from './components/ui/tooltip';

const shapeUtils = [MarkdownCardUtil];

// Fix initial viewport bounds to prevent shape culling issues
function updateEditorBounds(ed: Editor) {
  const container = ed.getContainer();
  const rect = container.getBoundingClientRect();
  const bounds = new Box(rect.x, rect.y, Math.max(rect.width, 1), Math.max(rect.height, 1));
  ed.updateViewportScreenBounds(bounds);
}

function App() {
  const [editor, setEditor] = useState<Editor | null>(null);
  const { load: loadBoard } = useBoard();

  const handleMount = useCallback((ed: Editor) => {
    setEditor(ed);

    loadBoard().then(({ board }) => {
      if (board?.document?.store && Object.keys(board.document.store).length > 0) {
        try {
          ed.store.loadSnapshot(board.document as any);
        } catch (e) {
          console.error('Failed to load board:', e);
        }
      }
      // Fix viewport bounds and focus after loading snapshot
      // (loadSnapshot resets both the viewport bounds and focus state)
      setTimeout(() => {
        updateEditorBounds(ed);
        ed.focus();
      }, 0);
    });
  }, [loadBoard]);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    if (!editor) return;

    const data = e.dataTransfer.getData('application/json');
    if (!data) return;

    try {
      const parsed = JSON.parse(data);
      if (parsed.type !== 'markdown-file') return;

      const file: FileInfo = parsed.file;
      const { content } = await api.getFileContent(file.id);

      const point = editor.screenToPage({ x: e.clientX, y: e.clientY });

      editor.createShape<MarkdownCardShape>({
        id: createShapeId(),
        type: 'markdown-card',
        x: point.x - 160,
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
    } catch (err) {
      console.error('Drop failed:', err);
    }
  }, [editor]);

  // Global drop handler
  useEffect(() => {
    const onDragOver = (e: DragEvent) => e.preventDefault();
    const onDrop = (e: DragEvent) => handleDrop(e as any);
    document.addEventListener('dragover', onDragOver);
    document.addEventListener('drop', onDrop);
    return () => {
      document.removeEventListener('dragover', onDragOver);
      document.removeEventListener('drop', onDrop);
    };
  }, [handleDrop]);

  return (
    <TooltipProvider delayDuration={300}>
      <div className='fixed inset-0'>
        <Tldraw autoFocus hideUi shapeUtils={shapeUtils} onMount={handleMount}>
          <CustomUi />
        </Tldraw>
      </div>
    </TooltipProvider>
  );
}

export default App;
