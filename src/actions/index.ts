import { ActionError, defineAction } from 'astro:actions'
import { z } from 'astro/zod'
import { ResourceNotFoundError } from '../domain/errors'
import { getAuth } from '../infrastructure/auth'
import {
  isSecurePassword,
  PASSWORD_POLICY_MESSAGE,
} from '../infrastructure/auth/password'
import {
  getDocumentRepository,
  getDocumentService,
  getExportHtmlService,
  getExportPdfService,
  getImportHtmlService,
  getStorageProvider,
} from '../lib/container'
import { parseCanonicalDocument } from '../lib/document/canonical'
import { validateImage } from '../lib/files'
import { newPublicId } from '../lib/uuid'

const publicId = z.string().min(1)
const title = z.string().trim().max(200)

/** A session older than this must re-authenticate before setting a password. */
const REAUTH_WINDOW_MS = 5 * 60 * 1000

function toActionError(error: unknown): never {
  if (error instanceof ResourceNotFoundError) {
    throw new ActionError({ code: 'NOT_FOUND', message: 'Document not found' })
  }
  throw error
}

function requireUserId(user: { id: string } | null): string {
  if (!user)
    throw new ActionError({
      code: 'UNAUTHORIZED',
      message: 'Authentication required',
    })
  return user.id
}

export const server = {
  documents: {
    create: defineAction({
      input: z.object({
        title: z.string().trim().max(200).optional(),
      }),
      handler: async (input, context) => {
        const userId = requireUserId(context.locals.user)
        try {
          const document = await getDocumentService().create(
            userId,
            input.title ?? undefined,
          )
          return { publicId: document.publicId }
        } catch (error) {
          toActionError(error)
        }
      },
    }),

    rename: defineAction({
      input: z.object({ publicId, title }),
      handler: async (input, context) => {
        const userId = requireUserId(context.locals.user)
        try {
          await getDocumentService().rename(userId, input.publicId, input.title)
          return { ok: true }
        } catch (error) {
          toActionError(error)
        }
      },
    }),

    duplicate: defineAction({
      input: z.object({ publicId }),
      handler: async (input, context) => {
        const userId = requireUserId(context.locals.user)
        try {
          const document = await getDocumentService().duplicate(
            userId,
            input.publicId,
          )
          return { publicId: document.publicId }
        } catch (error) {
          toActionError(error)
        }
      },
    }),

    remove: defineAction({
      input: z.object({ publicId }),
      handler: async (input, context) => {
        const userId = requireUserId(context.locals.user)
        try {
          await getDocumentService().remove(userId, input.publicId)
          return { ok: true }
        } catch (error) {
          toActionError(error)
        }
      },
    }),

    save: defineAction({
      input: z.object({ publicId: z.string(), content: z.string() }),
      handler: async (input, context) => {
        const userId = requireUserId(context.locals.user)
        try {
          parseCanonicalDocument(input.content)
        } catch {
          throw new ActionError({
            code: 'BAD_REQUEST',
            message: 'Invalid document content',
          })
        }
        try {
          const document = await getDocumentService().saveContent(
            userId,
            input.publicId,
            input.content,
          )
          return { ok: true, title: document.title }
        } catch (error) {
          toActionError(error)
        }
      },
    }),

    removeMany: defineAction({
      input: z.object({
        publicIds: z.array(z.string()).min(1).max(100),
      }),
      handler: async (input, context) => {
        const userId = requireUserId(context.locals.user)
        try {
          const count = await getDocumentService().removeMany(
            userId,
            input.publicIds,
          )
          return { count }
        } catch (error) {
          toActionError(error)
        }
      },
    }),

    exportHtml: defineAction({
      input: z.object({ publicId }),
      handler: async (input, context) => {
        const userId = requireUserId(context.locals.user)
        try {
          return getExportHtmlService().export(userId, input.publicId)
        } catch (error) {
          toActionError(error)
        }
      },
    }),

    exportPdf: defineAction({
      input: z.object({
        publicId,
        format: z.enum(['A4', 'Letter']).catch('A4'),
      }),
      handler: async (input, context) => {
        const userId = requireUserId(context.locals.user)
        try {
          return getExportPdfService().export(
            userId,
            input.publicId,
            input.format,
          )
        } catch (error) {
          toActionError(error)
        }
      },
    }),

    importHtml: defineAction({
      accept: 'form',
      input: z.object({ file: z.instanceof(File) }),
      handler: async (input, context) => {
        const userId = requireUserId(context.locals.user)
        try {
          const html = await input.file.text()
          const { document } = await getImportHtmlService().importHtml(
            userId,
            html,
            input.file.name,
          )
          return { publicId: document.publicId }
        } catch (error) {
          toActionError(error)
        }
      },
    }),

    uploadResource: defineAction({
      accept: 'form',
      input: z.object({
        publicId: z.string(),
        file: z.instanceof(File),
        kind: z.enum(['image', 'signature']).catch('image'),
      }),
      handler: async (input, context) => {
        const userId = requireUserId(context.locals.user)

        const bytes = new Uint8Array(await input.file.arrayBuffer())
        let dimensions
        try {
          dimensions = validateImage(bytes, input.file.type)
        } catch {
          throw new ActionError({
            code: 'BAD_REQUEST',
            message: 'Invalid image',
          })
        }

        try {
          const document = await getDocumentService().getOwned(
            userId,
            input.publicId,
          )
          const resourcePublicId = newPublicId()
          await getStorageProvider().put(resourcePublicId, bytes)
          try {
            await getDocumentRepository().addResource({
              publicId: resourcePublicId,
              ownerId: userId,
              documentId: document.id,
              kind: input.kind,
              mimeType: input.file.type,
              width: dimensions.width,
              height: dimensions.height,
              byteSize: bytes.byteLength,
              storageKey: resourcePublicId,
            })
          } catch (error) {
            // Keep storage free of orphaned blobs when registration fails.
            await getStorageProvider().delete(resourcePublicId)
            throw error
          }

          return {
            url: `/resources/${resourcePublicId}`,
            publicId: resourcePublicId,
          }
        } catch (error) {
          toActionError(error)
        }
      },
    }),
  },

  account: {
    updateAvatar: defineAction({
      accept: 'form',
      input: z.object({ file: z.instanceof(File) }),
      handler: async (input, context) => {
        const userId = requireUserId(context.locals.user)

        const bytes = new Uint8Array(await input.file.arrayBuffer())
        let dimensions
        try {
          dimensions = validateImage(bytes, input.file.type)
        } catch {
          throw new ActionError({
            code: 'BAD_REQUEST',
            message: 'Invalid image',
          })
        }

        const repository = getDocumentRepository()
        const storage = getStorageProvider()
        const publicId = newPublicId()

        await storage.put(publicId, bytes)
        try {
          await repository.addResource({
            publicId,
            ownerId: userId,
            documentId: null,
            kind: 'avatar',
            mimeType: input.file.type,
            width: dimensions.width,
            height: dimensions.height,
            byteSize: bytes.byteLength,
            storageKey: publicId,
          })
        } catch (error) {
          await storage.delete(publicId)
          throw error
        }

        const previous = await repository.findAvatarResource(userId)
        if (previous && previous.publicId !== publicId) {
          await repository.deleteResource(userId, previous.publicId)
          await storage.delete(previous.storageKey)
        }

        return { url: `/resources/${publicId}` }
      },
    }),

    setPassword: defineAction({
      input: z.object({ newPassword: z.string() }),
      handler: async (input, context) => {
        const session = context.locals.session
        if (!session) {
          throw new ActionError({
            code: 'UNAUTHORIZED',
            message: 'Authentication required',
          })
        }

        // Setting the first password is sensitive: require a recent session.
        const createdAt = new Date(session.createdAt).getTime()
        if (Date.now() - createdAt > REAUTH_WINDOW_MS) {
          throw new ActionError({
            code: 'FORBIDDEN',
            message:
              'Reautenticación requerida. Vuelve a iniciar sesión e inténtalo de nuevo.',
          })
        }

        if (!isSecurePassword(input.newPassword)) {
          throw new ActionError({
            code: 'BAD_REQUEST',
            message: PASSWORD_POLICY_MESSAGE,
          })
        }

        await getAuth().api.setPassword({
          body: { newPassword: input.newPassword },
          headers: context.request.headers,
        })

        return { ok: true }
      },
    }),
  },
}
