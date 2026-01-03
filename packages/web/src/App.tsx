import { useState, useCallback, useEffect } from 'react';
import { Tldraw, Editor, createShapeId } from 'tldraw';
import 'tldraw/tldraw.css';
import { MarkdownCardUtil } from './shapes/MarkdownCard';
import type { MarkdownCardShape } from './shapes/MarkdownCard';
import type { FileInfo } from '@canvas/shared';
import { api } from './lib/api';
import { useFileStore } from './stores/fileStore';

const shapeUtils = [MarkdownCardUtil];

function App() {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { folders, filesByFolder, expandedFolders, loadFolders, addFolder, toggleFolder } = useFileStore();

  useEffect(() => {
    loadFolders();
  }, [loadFolders]);

  const handleMount = useCallback((ed: Editor) => {
    setEditor(ed);
  }, []);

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
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: '#14B8A6',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(20,184,166,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 28,
          zIndex: 1000,
          transform: menuOpen ? 'rotate(45deg)' : 'none',
          transition: 'transform 0.2s',
        }}
      >
        +
      </button>

      {/* File Picker Menu */}
      {menuOpen && (
        <div
          style={{
            position: 'fixed',
            bottom: 88,
            right: 24,
            width: 280,
            maxHeight: 400,
            background: 'white',
            borderRadius: 12,
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
            zIndex: 1001,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong>Files</strong>
            <button onClick={handleAddFolder} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18 }}>+</button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
            {folders.length === 0 ? (
              <div style={{ padding: 16, textAlign: 'center', color: '#888' }}>No folders. Click + to add.</div>
            ) : (
              folders.map((folder) => (
                <div key={folder.id} style={{ marginBottom: 8 }}>
                  <div
                    onClick={() => toggleFolder(folder.id)}
                    style={{ padding: '8px 12px', cursor: 'pointer', background: '#f5f5f5', borderRadius: 6, fontWeight: 500 }}
                  >
                    {expandedFolders.has(folder.id) ? '▼' : '▶'} {folder.name}
                  </div>
                  {expandedFolders.has(folder.id) && (
                    <div style={{ paddingLeft: 16 }}>
                      {(filesByFolder[folder.id] || []).map((file) => (
                        <div
                          key={file.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('application/json', JSON.stringify({ type: 'markdown-file', file }));
                          }}
                          style={{ padding: '6px 12px', cursor: 'grab', borderRadius: 4 }}
                          onMouseOver={(e) => (e.currentTarget.style.background = '#eee')}
                          onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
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
