import { track, useEditor } from 'tldraw'
import { Plus, MoveRight, ChevronDown, ChevronRight, FolderPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useFiles } from '@/hooks/useFiles'
import { useState } from 'react'

export const CustomUi = track(() => {
  const editor = useEditor()
  const [open, setOpen] = useState(false)
  const { folders, filesByFolder, expandedFolders, addFolder, toggleFolder } = useFiles()

  const handleAddFolder = async () => {
    const path = prompt('Enter folder path:')
    if (path) await addFolder(path)
  }

  const isArrowTool = editor.getCurrentToolId() === 'arrow'

  return (
    <div className="fixed bottom-6 right-6 z-1000 flex flex-col gap-2 items-end">
      {/* Arrow Tool Button */}
      <Button
        variant={isArrowTool ? 'default' : 'outline'}
        size="icon"
        className="h-12 w-12 rounded-full shadow-lg"
        onClick={() => editor.setCurrentTool(isArrowTool ? 'select' : 'arrow')}
      >
        <MoveRight className="h-5 w-5" />
      </Button>

      {/* Files FAB with Popover */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            size="icon"
            className="h-14 w-14 rounded-full bg-teal-500 hover:bg-teal-600 shadow-lg"
          >
            <Plus className={`h-7 w-7 transition-transform duration-200 ${open ? 'rotate-45' : ''}`} />
          </Button>
        </PopoverTrigger>
        <PopoverContent side="top" align="end" className="w-72 p-0">
          <div className="flex items-center justify-between px-4 py-3 border-b">
            <span className="font-semibold">Files</span>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleAddFolder}>
              <FolderPlus className="h-4 w-4" />
            </Button>
          </div>
          <ScrollArea className="h-[300px]">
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
    </div>
  )
})
