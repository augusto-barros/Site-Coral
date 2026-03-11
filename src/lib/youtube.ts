/**
 * Extracts YouTube video ID from various URL formats.
 * Supports: youtu.be/xxx, youtube.com/watch?v=xxx, youtube.com/embed/xxx
 */
export function getYouTubeVideoId(url: string): string | null {
  if (!url || typeof url !== "string") return null;

  const patterns = [
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
}

/** Returns true if the URL is a YouTube video URL. */
export function isYouTubeUrl(url: string): boolean {
  return getYouTubeVideoId(url) !== null;
}
