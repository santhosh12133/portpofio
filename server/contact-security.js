// Browser-origin and media-type checks for the public contact endpoint.
// This is defense in depth, not authentication or a replacement for rate limiting.
export function contactRequestError({ origin, secFetchSite, contentType, allowedOrigins }) {
  if (secFetchSite === 'cross-site') return { status: 403, error: 'forbidden_origin' };
  if (origin && !allowedOrigins.has(origin)) return { status: 403, error: 'forbidden_origin' };
  if (typeof contentType !== 'string' || contentType.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
    return { status: 415, error: 'unsupported_media_type' };
  }
  return null;
}
