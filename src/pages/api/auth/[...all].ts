import type { APIRoute } from 'astro'
import { getAuth } from '../../../infrastructure/auth'

// Better Auth exposes a web-standard handler (request: Request) => Response.
// Astro routes every /api/auth/* request through this catch-all endpoint.
export const ALL: APIRoute = ({ request }) => getAuth().handler(request)
