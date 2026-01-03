import React, { useCallback, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { MarkdownCardShape } from './MarkdownCardShape';
import './MarkdownCard.css';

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
    <div className="markdown-card" onPointerDown={handlePointerDown}>
      <div
        className="markdown-card-header"
        style={{ backgroundColor: props.headerColor }}
        onDoubleClick={handleDoubleClick}
      >
        <span className="markdown-card-title">{props.fileName}</span>
        <button
          className="markdown-card-collapse-btn"
          onClick={(e) => {
            e.stopPropagation();
            onToggleCollapse();
          }}
        >
          {props.collapsed ? '▼' : '▲'}
        </button>
      </div>

      {!props.collapsed && (
        <div ref={contentRef} className="markdown-card-content">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {props.content}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
}
