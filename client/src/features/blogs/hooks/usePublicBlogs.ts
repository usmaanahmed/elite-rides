import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { getPublicBlogBySlug, getPublicBlogs, sendBlogView } from '../api/blogsApi'

// Blogs change rarely, so React Query keeps them for 5 minutes before asking again
const FIVE_MINUTES = 5 * 60 * 1000

// The published blogs (home page section and the blogs page)
export function usePublicBlogs() {
  return useQuery({
    queryKey: ['public-blogs'],
    queryFn: getPublicBlogs,
    staleTime: FIVE_MINUTES,
  })
}

// One blog, for its page. A missing blog (404) is not retried.
export function usePublicBlog(slug: string) {
  return useQuery({
    queryKey: ['public-blog', slug],
    queryFn: () => getPublicBlogBySlug(slug),
    enabled: slug !== '',
    staleTime: FIVE_MINUTES,
    retry: false,
  })
}

// Counts one view when a blog is opened. A reader who opens the same blog again in the same
// browser visit (refresh, back button) is counted only once.
export function useCountBlogView(slug: string, isBlogLoaded: boolean): void {
  useEffect(() => {
    if (slug === '' || !isBlogLoaded) {
      return
    }

    const storageKey = 'viewed-blog-' + slug
    if (sessionStorage.getItem(storageKey) === 'yes') {
      return
    }
    sessionStorage.setItem(storageKey, 'yes')
    sendBlogView(slug)
  }, [slug, isBlogLoaded])
}
