# Canvas - AI Agent Guide

## Build Order
```bash
npm install
npm run build -w @canvas/shared   # Must be first
npm run build -w @canvas/web      # Second (outputs to packages/web/dist)
npm run build -w @canvas/cli      # Last (copies web/dist into cli/dist/web)
```

## Run
```bash
node packages/cli/dist/index.js open board.json --folder ./test-notes
```

## Key Architecture Decisions

- **Custom tldraw shape**: `packages/web/src/shapes/MarkdownCard/` - extends `ShapeUtil`, must be registered in `shapeUtils` array passed to `<Tldraw>`
- **Board persistence**: Only saves to disk if a board.json path is provided via CLI argument
- **No real-time file watching**: User clicks refresh button in sidebar to reload files
- **Drag-drop**: Native HTML5 drag from sidebar `FileItem` → canvas drop handler creates shape via `editor.createShape()`

## Adding New Shape Props
1. Update `MarkdownCardProps` interface in `MarkdownCardShape.ts`
2. Update `getDefaultProps()` in `MarkdownCardUtil.tsx`
3. Update component rendering in `MarkdownCardComponent.tsx`

## API Routes
All in `packages/cli/src/server.ts`. In-memory state: `folders[]`, `currentBoard`, `currentBoardPath`.

## Board File Format
See `packages/shared/src/types/board.ts` - wraps tldraw snapshot with custom `extensions` for folders, file bindings, UI state.
