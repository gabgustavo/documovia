export async function postJson(
  path: string,
  payload: Record<string, unknown>,
): Promise<Response> {
  return fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function getErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const payload: unknown = await response.json()
    if (
      typeof payload === 'object' &&
      payload !== null &&
      'message' in payload &&
      typeof (payload as { message: unknown }).message === 'string'
    ) {
      return (payload as { message: string }).message
    }
  } catch {
    // Ignore non-JSON bodies.
  }
  return fallback
}
