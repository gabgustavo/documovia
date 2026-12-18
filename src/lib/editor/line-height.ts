import { Extension } from '@tiptap/core'

export interface LineHeightOptions {
  /** Block node names the line height attribute can be applied to. */
  types: string[]
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    lineHeight: {
      setLineHeight: (lineHeight: string) => ReturnType
      unsetLineHeight: () => ReturnType
    }
  }
}

/**
 * Block-level line height. Unlike the textStyle mark bundled with
 * `@tiptap/extension-text-style`, this applies `line-height` as an attribute on
 * block nodes (paragraphs and headings), so it actually changes line spacing.
 */
export const LineHeight = Extension.create<LineHeightOptions>({
  name: 'lineHeight',

  addOptions() {
    return {
      types: ['paragraph', 'heading'],
    }
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          lineHeight: {
            default: null,
            parseHTML: (element) =>
              element.style.lineHeight?.replace(/['"]+/g, '') || null,
            renderHTML: (attributes) => {
              if (!attributes.lineHeight) return {}
              return { style: `line-height: ${attributes.lineHeight}` }
            },
          },
        },
      },
    ]
  },

  addCommands() {
    return {
      setLineHeight:
        (lineHeight) =>
        ({ commands }) => {
          if (!lineHeight) return false
          return this.options.types.every((type) =>
            commands.updateAttributes(type, { lineHeight }),
          )
        },
      unsetLineHeight:
        () =>
        ({ commands }) =>
          this.options.types.every((type) =>
            commands.resetAttributes(type, 'lineHeight'),
          ),
    }
  },
})
