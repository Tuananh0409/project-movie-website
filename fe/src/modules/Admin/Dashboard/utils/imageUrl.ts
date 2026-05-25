const API_BASE_URL = 'http://localhost:3000';

/**
 * Convert relative or absolute image URL to full URL
 * @param url - Image URL (can be relative or absolute)
 * @returns Full image URL
 */
export function getFullImageUrl(url?: string): string {
  if (!url) {
    return 'https://via.placeholder.com/40?text=No+Image';
  }

  // If already absolute URL, return as is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  // If relative path, prepend API base URL
  if (url.startsWith('/')) {
    return `${API_BASE_URL}${url}`;
  }

  // Otherwise return original
  return url;
}
