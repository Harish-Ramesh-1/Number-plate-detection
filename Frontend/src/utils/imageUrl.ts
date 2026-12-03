const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export const resolveImageUrl = (url?: string | null): string | undefined => {
  if (!url) return undefined
  if (url.startsWith('data:') || url.startsWith('blob:') || /^https?:\/\//i.test(url)) return url
  return new URL(url, `${apiBaseUrl.replace(/\/+$/, '')}/`).toString()
}
