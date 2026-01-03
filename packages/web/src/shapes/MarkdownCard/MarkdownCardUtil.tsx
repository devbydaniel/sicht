import {
  ShapeUtil,
  HTMLContainer,
  Rectangle2d,
  TLOnResizeHandler,
  resizeBox,
  TLShapeUtilCanBindOpts,
} from 'tldraw';
import type { MarkdownCardShape, MarkdownCardProps } from './MarkdownCardShape';
import { MarkdownCardComponent } from './MarkdownCardComponent';

export class MarkdownCardUtil extends ShapeUtil<MarkdownCardShape> {
  static override type = 'markdown-card' as const;

  getDefaultProps(): MarkdownCardProps {
    return {
      fileId: '',
      filePath: '',
      fileName: 'Untitled',
      content: '',
      w: 320,
      h: 400,
      collapsed: false,
      headerColor: '#14B8A6',
    };
  }

  getGeometry(shape: MarkdownCardShape) {
    return new Rectangle2d({
      width: shape.props.w,
      height: shape.props.collapsed ? 40 : shape.props.h,
      isFilled: true,
    });
  }

  component(shape: MarkdownCardShape) {
    return (
      <HTMLContainer
        id={shape.id}
        style={{
          width: shape.props.w,
          height: shape.props.collapsed ? 40 : shape.props.h,
          pointerEvents: 'all',
        }}
      >
        <MarkdownCardComponent
          shape={shape}
          onToggleCollapse={() => {
            this.editor.updateShape<MarkdownCardShape>({
              id: shape.id,
              type: 'markdown-card',
              props: { collapsed: !shape.props.collapsed },
            });
          }}
        />
      </HTMLContainer>
    );
  }

  indicator(shape: MarkdownCardShape) {
    return (
      <rect
        width={shape.props.w}
        height={shape.props.collapsed ? 40 : shape.props.h}
        rx={8}
        ry={8}
      />
    );
  }

  override onResize: TLOnResizeHandler<MarkdownCardShape> = (shape, info) => {
    return resizeBox(shape, info);
  };

  override canResize = () => true;

  override canBind(_opts: TLShapeUtilCanBindOpts<MarkdownCardShape>) {
    return true;
  }

  override canEdit = () => false;
}
