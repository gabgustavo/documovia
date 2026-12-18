import type { APIRoute } from 'astro'
import { getDocumentRepository, getStorageProvider } from '../../lib/container'
import { isPublicId } from '../../lib/uuid'

/**
 * Serves a private binary resource only to its owner.
 * Inaccessible or non-existent resources return 404 without revealing existence.
 */
export const GET: APIRoute = async ({ params, locals }) => {
  const publicId = params.publicId
  const userId = locals.user?.id
  if (!userId || !publicId || !isPublicId(publicId)) {
    return new Response(null, { status: 404 })
  }

  const resource = await getDocumentRepository().findOwnedResource(
    userId,
    publicId,
  )
  if (!resource) return new Response(null, { status: 404 })

  const bytes = await getStorageProvider().get(resource.storageKey)
  if (!bytes) return new Response(null, { status: 404 })

  return new Response(bytes as unknown as BodyInit, {
    status: 200,
    headers: {
      'Content-Type': resource.mimeType,
      'Cache-Control': 'private, max-age=3600',
    },
  })
}
