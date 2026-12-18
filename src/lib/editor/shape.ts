import { mergeAttributes, Node, ResizableNodeView } from '@tiptap/core'

export type ShapeVariant = 'rounded' | 'square' | 'pill' | 'circle'

export interface ShapeAttrs {
  variant: ShapeVariant
  background: string
  width: string | null
  height: string | null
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
 * editable text on top of a coloured background and can be freely resized.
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
      },
      background: {
        default: '#EFF6FF',
        parseHTML: (el) => el.style.backgroundColor || '#EFF6FF',
      },
      width: {
        default: null,
        parseHTML: (el) => el.style.width || null,
      },
      height: {
        default: null,
        parseHTML: (el) => el.style.height || null,
      },
      align: {
        default: 'center',
        parseHTML: (el) => el.getAttribute('data-align') || 'center',
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-shape]' }]
  },

  renderHTML({ node }) {
    const attrs = node.attrs as ShapeAttrs
    const style = [
      `background-color: ${attrs.background}`,
      attrs.width ? `width: ${attrs.width}` : '',
      attrs.height ? `height: ${attrs.height}` : '',
    ]
      .filter(Boolean)
      .join('; ')
    return [
      'div',
      mergeAttributes({
        'data-shape': '',
        'data-variant': attrs.variant,
        'data-align': attrs.align,
        style,
      }),
      0,
    ]
  },

  addNodeView() {
    return ({ node, getPos, editor }) => {
      const element = document.createElement('div')
      element.setAttribute('data-shape', '')
      element.setAttribute('data-variant', node.attrs.variant ?? 'rounded')
      element.setAttribute('data-align', node.attrs.align ?? 'center')
      element.style.backgroundColor = node.attrs.background ?? '#EFF6FF'
      if (node.attrs.width) element.style.width = node.attrs.width
      if (node.attrs.height) element.style.height = node.attrs.height

      const content = document.createElement('div')
      content.classList.add('shape-content')

      return new ResizableNodeView({
        element,
        contentElement: content,
        node,
        editor,
        getPos,
        onResize: (width, height) => {
          element.style.width = `${width}px`
          element.style.height = `${height}px`
        },
        onCommit: (width, height) => {
          const pos = getPos()
          if (pos === undefined) return
          const currentNode = editor.state.doc.nodeAt(pos)
          if (!currentNode || currentNode.type.name !== 'shape') return
          editor.view.dispatch(
            editor.state.tr.setNodeMarkup(pos, undefined, {
              ...currentNode.attrs,
              width: `${width}px`,
              height: `${height}px`,
            }),
          )
        },
        onUpdate: (updated) => {
          if (updated.type.name !== 'shape') return false
          element.setAttribute(
            'data-variant',
            updated.attrs.variant ?? 'rounded',
          )
          element.setAttribute('data-align', updated.attrs.align ?? 'center')
          element.style.backgroundColor = updated.attrs.background ?? '#EFF6FF'
          if (updated.attrs.width) element.style.width = updated.attrs.width
          if (updated.attrs.height) element.style.height = updated.attrs.height
          return true
        },
        options: {
          directions: ['bottom-right', 'right', 'bottom'],
          min: { width: 140, height: 60 },
        },
      })
    }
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
