import React, { useCallback, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { MarkdownCardShape } from './MarkdownCardShape';

interface Props {
  shape: MarkdownCardShape;
  onToggleCollapse: () => void;
}

export function MarkdownCardComponent({ shape, onToggleCollapse }: Props) {
  const contentRef = useRef<HTMLDivElement>(null);
  const { props } = shape;

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    // Allow scrolling inside the content area
    if (contentRef.current?.contains(e.target as Node)) {
      e.stopPropagation();
    }
  }, []);

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleCollapse();
  }, [onToggleCollapse]);

  return (
    <div
      className="w-full h-full flex flex-col bg-white rounded-lg shadow-card overflow-hidden"
      onPointerDown={handlePointerDown}
    >
      <div
        className="flex items-center justify-between px-3.5 py-2.5 text-white cursor-pointer min-h-[40px]"
        style={{ backgroundColor: props.headerColor }}
        onDoubleClick={handleDoubleClick}
      >
        <span className="text-sm font-semibold overflow-hidden text-ellipsis whitespace-nowrap flex-1">
          {props.fileName}
        </span>
        <button
          className="bg-transparent border-none text-white cursor-pointer px-2 py-1 text-xs opacity-80 hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            onToggleCollapse();
          }}
        >
          {props.collapsed ? '▼' : '▲'}
        </button>
      </div>

      {!props.collapsed && (
        <div
          ref={contentRef}
          className="flex-1 p-4 overflow-y-auto text-sm leading-relaxed text-gray-800 prose prose-sm max-w-none prose-headings:mt-0 prose-headings:mb-3 prose-headings:font-semibold prose-p:my-0 prose-p:mb-3 prose-a:text-teal-500 prose-a:no-underline hover:prose-a:underline prose-pre:bg-zinc-100 prose-code:bg-zinc-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-[0.9em] prose-code:before:content-none prose-code:after:content-none"
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {props.content}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
}
