export interface Env {
  ASSETS: {
    fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>
  }
}

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

function applyHeaders(response: Response, extra: Record<string, string> = {}): Response {
  const headers = new Headers(response.headers)
  for (const [key, value] of Object.entries({ ...SECURITY_HEADERS, ...extra })) {
    headers.set(key, value)
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const isDevHost = url.hostname.endsWith('.workers.dev')
    const noindexHeaders: Record<string, string> = isDevHost
      ? { 'X-Robots-Tag': 'noindex, nofollow' }
      : {}

    if (url.hostname === 'www.mediapath.eu') {
      const target = new URL(url.pathname + url.search, 'https://mediapath.eu')
      return applyHeaders(Response.redirect(target.toString(), 301), noindexHeaders)
    }

    if (url.pathname === '/blog-2' || url.pathname === '/blog-2/') {
      const target = new URL('/services/', url.origin)
      return applyHeaders(Response.redirect(target.toString(), 301), noindexHeaders)
    }

    if (isDevHost && url.pathname === '/robots.txt') {
      return new Response('User-agent: *\nDisallow: /\n', {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          ...SECURITY_HEADERS,
          ...noindexHeaders,
        },
      })
    }

    const response = await env.ASSETS.fetch(request)
    return applyHeaders(response, noindexHeaders)
  },
}
