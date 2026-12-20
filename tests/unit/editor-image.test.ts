// @vitest-environment jsdom
import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { describe, expect, it } from 'vitest'
import { ResizableImage } from '../../src/lib/editor/image'

describe('ResizableImage extension', () => {
  it('keeps the parent setImage command alongside setImageAlign', () => {
    const editor = new Editor({
      extensions: [StarterKit, ResizableImage],
    })

    // Regression: the sub-extension overrode addCommands() and dropped the
    // parent `setImage` command, so uploading an image crashed at runtime.
    expect(typeof editor.commands.setImage).toBe('function')
    expect(typeof editor.commands.setImageAlign).toBe('function')

    editor.commands.setImage({
      src: 'data:image/png;base64,aGVsbG8=',
      alt: 'Logo',
    })

    const html = editor.getHTML()
    expect(html).toContain('<img')
    expect(html).toContain('alt="Logo"')
    expect(html).toContain('data-align="left"')

    editor.destroy()
  })
})
