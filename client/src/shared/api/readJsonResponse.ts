// Message to show when the server could not be reached at all (no internet, server is down)
export const NETWORK_ERROR_MESSAGE =
  'We could not reach our server. Please check your internet connection and try again in a moment.'

// The server writes validation errors like "fullName: Enter your full name".
// The user only needs the sentence after the field name.
function removeFieldName(message: string): string {
  const colonIndex = message.indexOf(': ')
  if (colonIndex > 0) {
    const beforeColon = message.slice(0, colonIndex)
    const isFieldName = /^[A-Za-z0-9_.]+$/.test(beforeColon)
    if (isFieldName) {
      return message.slice(colonIndex + 2)
    }
  }
  return message
}

// A clear message for errors that came without a message from our server
function getMessageForStatus(status: number): string {
  if (status === 413) {
    return 'Your files are too large to send. Each document must be 5 MB or smaller.'
  }
  if (status === 404) {
    return 'This service is not available right now. Please try again later or call us.'
  }
  if (status === 429) {
    return 'Too many attempts. Please wait a few minutes and try again.'
  }
  if (status >= 500) {
    return 'Something went wrong on our side. Please try again in a few minutes.'
  }
  return 'We could not complete your request. Please check your details and try again.'
}

// Server ke jawab ko JSON me badalta hai. Agar server ne error bheja to us ka message error bana deta hai
export async function readJsonResponse(response: Response): Promise<unknown> {
  const data: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    let message = getMessageForStatus(response.status)
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string' && data.message !== '') {
      message = removeFieldName(data.message)
    }
    throw new Error(message)
  }

  return data
}
