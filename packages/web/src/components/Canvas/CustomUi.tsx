import { track, useEditor } from 'tldraw'
import { FilePlus, Save, MoveRight, ChevronDown, ChevronRight, FolderPlus, MousePointer2, Square, StickyNote } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useFiles } from '@/hooks/useFiles'
import { useBoard } from '@/hooks/useBoard'
import { useState } from 'react'

export const CustomUi = track(() => {
  const editor = useEditor()
  const [open, setOpen] = useState(false)
  const { folders, filesByFolder, expandedFolders, addFolder, toggleFolder } = useFiles()
  const { save, create, getBoardPath } = useBoard()

  const handleAddFolder = async () => {
    const path = prompt('Enter folder path:')
    if (path) await addFolder(path)
  }

  const handleSave = async () => {
    const document = editor.store.getSnapshot()
    const boardPath = getBoardPath()

    if (boardPath) {
      await save(document)
    } else {
      const name = prompt('Enter board name:')
      if (name) await create(document, name)
    }
  }

  const currentTool = editor.getCurrentToolId()

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-1000">
      <div className="flex items-center gap-1 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80 border rounded-full shadow-lg px-2 py-1.5">
        {/* Select Tool */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={currentTool === 'select' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-9 w-9 rounded-full"
              onClick={() => editor.setCurrentTool('select')}
            >
              <MousePointer2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">Select</TooltipContent>
        </Tooltip>

        {/* Arrow Tool */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={currentTool === 'arrow' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-9 w-9 rounded-full"
              onClick={() => editor.setCurrentTool('arrow')}
            >
              <MoveRight className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">Arrow</TooltipContent>
        </Tooltip>

        {/* Square Tool */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={currentTool === 'geo' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-9 w-9 rounded-full"
              onClick={() => editor.setCurrentTool('geo')}
            >
              <Square className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">Square</TooltipContent>
        </Tooltip>

        {/* Sticky Note Tool */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={currentTool === 'note' ? 'secondary' : 'ghost'}
              size="icon"
              className="h-9 w-9 rounded-full"
              onClick={() => editor.setCurrentTool('note')}
            >
              <StickyNote className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">Sticky Note</TooltipContent>
        </Tooltip>

        {/* Divider */}
        <div className="w-px h-6 bg-border mx-1" />

        {/* Files Popover */}
        <Popover open={open} onOpenChange={setOpen}>
          <Tooltip>
            <TooltipTrigger asChild>
              <PopoverTrigger asChild>
                <Button
                  variant={open ? 'secondary' : 'ghost'}
                  size="icon"
                  className="h-9 w-9 rounded-full"
                >
                  <FilePlus className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent side="top">Files</TooltipContent>
          </Tooltip>
          <PopoverContent side="top" align="center" className="w-72 p-0">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <span className="font-semibold">Files</span>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleAddFolder}>
                <FolderPlus className="h-4 w-4" />
              </Button>
            </div>
            <ScrollArea className="h-75">
              <div className="p-2">
                {folders.length === 0 ? (
                  <div className="p-4 text-center text-muted-foreground">
                    No folders. Click + to add.
                  </div>
                ) : (
                  folders.map((folder) => (
                    <div key={folder.id} className="mb-1">
                      <button
                        onClick={() => toggleFolder(folder.id)}
                        className="flex items-center gap-2 w-full px-3 py-2 text-left bg-muted rounded-md font-medium hover:bg-muted/80"
                      >
                        {expandedFolders.has(folder.id) ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                        {folder.name}
                      </button>
                      {expandedFolders.has(folder.id) && (
                        <div className="ml-4 mt-1">
                          {(filesByFolder[folder.id] || []).map((file) => (
                            <div
                              key={file.id}
                              draggable
                              onDragStart={(e) => {
                                e.dataTransfer.setData(
                                  'application/json',
                                  JSON.stringify({ type: 'markdown-file', file })
                                )
                              }}
                              className="px-3 py-1.5 cursor-grab rounded hover:bg-accent text-sm"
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
            </ScrollArea>
          </PopoverContent>
        </Popover>

        {/* Save Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full"
              onClick={handleSave}
            >
              <Save className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">Save</TooltipContent>
        </Tooltip>
      </div>
    </div>
  )
})
