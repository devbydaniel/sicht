import { TLBaseShape } from 'tldraw';

export type MarkdownCardShape = TLBaseShape<'markdown-card', MarkdownCardProps>;

export interface MarkdownCardProps {
  fileId: string;
  filePath: string;
  fileName: string;
  content: string;
  w: number;
  h: number;
  collapsed: boolean;
  headerColor: string;
}
