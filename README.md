# Sicht

A local-first infinite canvas for organizing and managing Markdown notes. Drag your markdown files onto a visual workspace, draw connections, and save your boards locally.

> **Sicht** (German): sight, view, perspective — regain clarity over your notes.

## Features

- **Infinite Canvas** - Pan and zoom through an unlimited workspace
- **Markdown Cards** - Drag `.md` files onto the canvas as collapsible, rendered cards
- **Drawing Tools** - Create arrows, shapes, and sticky notes to organize your thoughts
- **Folder Watching** - Link folders and automatically discover markdown files
- **Local-First** - All data saved as JSON files on your machine, no cloud required
- **File Browser** - Browse and drag files from multiple linked folders

## Installation

```bash
# Clone the repository
git clone https://github.com/your-username/sicht.git
cd sicht

# Install dependencies
npm install

# Build the project
npm run build
```

## Usage

### CLI Commands

```bash
# Open a new empty board
sicht open

# Open an existing board
sicht open ./my-board.json

# Open with a folder of markdown files
sicht open --folder ~/Documents/notes

# Specify where to save new boards
sicht open --save-to ~/boards

# Use a custom port
sicht open --port 3000

# Don't auto-open the browser
sicht open --no-browser
```

### Options

| Option | Description | Default |
|--------|-------------|---------|
| `[board]` | Path to board JSON file to open | New board |
| `--folder, -f <path>` | Watch a folder for markdown files | - |
| `--save-to, -s <path>` | Folder to save new boards to | `.` |
| `--port, -p <number>` | Server port | `3847` |
| `--no-browser` | Don't open browser automatically | Opens browser |

### Drawing Tools

- **Select Tool** - Click and drag to select and move shapes
- **Arrow Tool** - Draw arrows to connect ideas
- **Rectangle Tool** - Create rectangular shapes
- **Sticky Note** - Add sticky notes with text

### Working with Files

1. Click the folder icon in the toolbar to open the file browser
2. Click "Add Folder" to link a folder containing markdown files
3. Expand folders to see `.md` files
4. Drag files onto the canvas to create markdown cards
5. Click cards to expand/collapse the rendered content

### Saving Boards

Boards are saved as JSON files with the format `YYYYMMDD--name.json`. Use the save button in the toolbar to save your current board.

## Development

### Prerequisites

- Node.js 18+
- npm 9+

### Setup

```bash
# Install dependencies
npm install

# Start the CLI/backend server
npm run dev

# In a separate terminal, start the web dev server
cd packages/web
npm run dev
```

The web app will be available at `http://localhost:5173` with hot reload enabled.

### Building

```bash
# Build all packages
npm run build

# Type check
npm run typecheck
```

## Project Structure

```
sicht/
├── packages/
│   ├── shared/          # Shared TypeScript types
│   │   └── src/types/   # Type definitions for files, boards, API
│   │
│   ├── web/             # React frontend
│   │   ├── src/
│   │   │   ├── components/  # UI components
│   │   │   ├── hooks/       # React hooks for state
│   │   │   ├── shapes/      # Custom tldraw shapes
│   │   │   └── lib/         # Utilities and API client
│   │   └── ...
│   │
│   └── cli/             # CLI and Express backend
│       └── src/
│           ├── index.ts     # CLI entry point
│           ├── server.ts    # Express API server
│           └── commands/    # CLI command handlers
│
├── package.json         # Workspace root
└── tsconfig.base.json   # Shared TypeScript config
```

## Tech Stack

- **Frontend**: React, TypeScript, [tldraw](https://tldraw.dev), TailwindCSS, Radix UI
- **Backend**: Node.js, Express, TypeScript
- **Build**: Vite, npm workspaces

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT
