import { useState, useCallback, useEffect } from 'react';
import { Tldraw, Editor, createShapeId } from 'tldraw';
import 'tldraw/tldraw.css';
import { MarkdownCardUtil } from './shapes/MarkdownCard';
import type { MarkdownCardShape } from './shapes/MarkdownCard';
import type { FileInfo } from '@canvas/shared';
import { api } from './lib/api';
import { useFiles } from './hooks/useFiles';
import { useBoard } from './hooks/useBoard';

const shapeUtils = [MarkdownCardUtil];

function App() {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { folders, filesByFolder, expandedFolders, addFolder, toggleFolder } = useFiles();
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

  const handleAddFolder = async () => {
    const path = prompt('Enter folder path:');
    if (path) await addFolder(path);
  };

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
    <>
      <Tldraw shapeUtils={shapeUtils} onMount={handleMount} />

      {/* FAB Button */}
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className={`fixed bottom-6 right-6 w-14 h-14 rounded-full bg-teal-500 text-white border-none cursor-pointer shadow-fab flex items-center justify-center text-[28px] z-[1000] transition-transform duration-200 ${menuOpen ? 'rotate-45' : ''}`}
      >
        +
      </button>

      {/* File Picker Menu */}
      {menuOpen && (
        <div className="fixed bottom-[88px] right-6 w-[280px] max-h-[400px] bg-white rounded-xl shadow-menu z-[1001] flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 flex justify-between items-center">
            <strong>Files</strong>
            <button
              onClick={handleAddFolder}
              className="bg-transparent border-none cursor-pointer text-lg"
            >
              +
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {folders.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No folders. Click + to add.
              </div>
            ) : (
              folders.map((folder) => (
                <div key={folder.id} className="mb-2">
                  <div
                    onClick={() => toggleFolder(folder.id)}
                    className="px-3 py-2 cursor-pointer bg-gray-100 rounded-md font-medium"
                  >
                    {expandedFolders.has(folder.id) ? '▼' : '▶'} {folder.name}
                  </div>
                  {expandedFolders.has(folder.id) && (
                    <div className="pl-4">
                      {(filesByFolder[folder.id] || []).map((file) => (
                        <div
                          key={file.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/json', JSON.stringify({ type: 'markdown-file', file }));
                          }}
                          className="px-3 py-1.5 cursor-grab rounded hover:bg-gray-200"
                        >
                          {file.name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default App;
