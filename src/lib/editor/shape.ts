import { mergeAttributes, Node } from '@tiptap/core'

export type ShapeVariant = 'rounded' | 'square' | 'pill' | 'circle'
export type ShapeSize = 'small' | 'medium' | 'large'

export interface ShapeAttrs {
  variant: ShapeVariant
  background: string
  size: ShapeSize
  align: 'left' | 'center' | 'right' | 'justify'
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    shape: {
      insertShape: (attrs?: Partial<ShapeAttrs>) => ReturnType
    }
  }
}

/**
 * A block-level "shape" container (rectangle, pill or circle) that holds
 * editable text on top of a coloured background, with three size presets.
 */
export const Shape = Node.create({
  name: 'shape',
  group: 'block',
  content: 'block+',
  defining: true,
  draggable: true,

  addAttributes() {
    return {
      variant: {
        default: 'rounded',
        parseHTML: (el) =>
          (el.getAttribute('data-variant') as ShapeVariant) || 'rounded',
        renderHTML: (attrs) => ({ 'data-variant': attrs.variant as string }),
      },
      background: {
        default: '#EFF6FF',
        parseHTML: (el) => el.style.backgroundColor || '#EFF6FF',
        renderHTML: (attrs) => ({
          style: `background-color: ${attrs.background}`,
        }),
      },
      size: {
        default: 'medium',
        parseHTML: (el) =>
          (el.getAttribute('data-size') as ShapeSize) || 'medium',
        renderHTML: (attrs) => ({ 'data-size': attrs.size as string }),
      },
      align: {
        default: 'center',
        parseHTML: (el) => el.getAttribute('data-align') || 'center',
        renderHTML: (attrs) => ({ 'data-align': attrs.align as string }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-shape]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { 'data-shape': '' }), 0]
  },

  addCommands() {
    return {
      insertShape:
        (attrs) =>
        ({ chain }) =>
          chain()
            .insertContent({
              type: this.name,
              attrs,
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: 'Escribe aquí' }],
                },
              ],
            })
            .focus()
            .run(),
    }
  },
})
