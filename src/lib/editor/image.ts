import { Image } from '@tiptap/extension-image'

export type ImageAlign = 'left' | 'center' | 'right'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    imageAlign: {
      setImageAlign: (align: ImageAlign) => ReturnType
    }
  }
}

/**
 * Image node with an `align` attribute (left/center/right). The attribute is
 * rendered as `data-align` on the `<img>` so the editor CSS can align the
 * resize container, and the exporter can translate it to block margins.
 */
export const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      align: {
        default: 'left',
        parseHTML: (element) =>
          (element.getAttribute('data-align') as ImageAlign) || 'left',
        renderHTML: (attributes) => ({
          'data-align': attributes.align as string,
        }),
      },
    }
  },

  addCommands() {
    return {
      ...this.parent?.(),
      setImageAlign:
        (align) =>
        ({ commands }) =>
          commands.updateAttributes('image', { align }),
    }
  },
})
