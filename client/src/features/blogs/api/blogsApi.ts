import { API_URL } from '../../../shared/api/apiUrl'
import { readJsonResponse } from '../../../shared/api/readJsonResponse'
import type { PublicBlog, PublicBlogDetails } from '../types/blog'

// Loads the published blogs (newest first, without the full text)
export async function getPublicBlogs(): Promise<PublicBlog[]> {
  const response = await fetch(`${API_URL}/public/blogs`)
  return (await readJsonResponse(response)) as PublicBlog[]
}

// Loads one published blog with its full text
export async function getPublicBlogBySlug(slug: string): Promise<PublicBlogDetails> {
  const response = await fetch(`${API_URL}/public/blogs/${encodeURIComponent(slug)}`)
  return (await readJsonResponse(response)) as PublicBlogDetails
}

// Tells the server one more person opened this blog (the count is only shown in the admin panel)
export async function sendBlogView(slug: string): Promise<void> {
  try {
    await fetch(`${API_URL}/public/blogs/${encodeURIComponent(slug)}/view`, { method: 'POST' })
  } catch {
    // A view that could not be counted must never bother the reader
  }
}
