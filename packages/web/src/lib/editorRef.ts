import type { Editor } from 'tldraw';

// Simple module-level reference to the tldraw editor
let editorInstance: Editor | null = null;

export function setEditor(editor: Editor | null) {
  editorInstance = editor;
}

export function getEditorSnapshot() {
  if (!editorInstance) return null;
  return editorInstance.store.getSnapshot();
}
