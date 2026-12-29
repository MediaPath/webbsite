import { describe, expect, it } from 'bun:test'
import worker, { type Env } from '../src/worker'

function createMockEnv(handler?: (request: Request) => Response | Promise<Response>): Env {
  return {
    ASSETS: {
      async fetch(input) {
        const request = input instanceof Request ? input : new Request(input)
        if (handler) return handler(request)
        return new Response('ok', {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        })
      },
    },
  }
}

describe('mediapath.eu worker', () => {
  it('redirects /blog-2 and /blog-2/ to /services/ with 301', async () => {
    const env = createMockEnv()

    for (const path of ['/blog-2', '/blog-2/']) {
      const res = await worker.fetch(new Request(`https://mediapath.eu${path}`), env)
      expect(res.status).toBe(301)
      expect(res.headers.get('Location')).toBe('https://mediapath.eu/services/')
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff')
      expect(res.headers.get('X-Frame-Options')).toBe('DENY')
    }
  })

  it('redirects www.mediapath.eu to apex mediapath.eu preserving path and query', async () => {
    const env = createMockEnv()
    const res = await worker.fetch(
      new Request('https://www.mediapath.eu/contact/?sent=1'),
      env,
    )
    expect(res.status).toBe(301)
    expect(res.headers.get('Location')).toBe('https://mediapath.eu/contact/?sent=1')
    expect(res.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
  })

  it('returns disallow-all robots.txt and noindex header on workers.dev hosts', async () => {
    let calledAssets = false
    const env = createMockEnv(() => {
      calledAssets = true
      return new Response('should not be used', { status: 200 })
    })

    const res = await worker.fetch(
      new Request('https://mediapath-eu-demo.digitalshift-ee.workers.dev/robots.txt'),
      env,
    )
    expect(calledAssets).toBe(false)
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow')
    expect(await res.text()).toBe('User-agent: *\nDisallow: /\n')
  })

  it('adds X-Robots-Tag noindex and security headers to assets on workers.dev hosts', async () => {
    const env = createMockEnv(
      () => new Response('<h1>Hello</h1>', { status: 200, headers: { 'Content-Type': 'text/html' } }),
    )
    const res = await worker.fetch(
      new Request('https://mediapath-eu-demo.digitalshift-ee.workers.dev/about/'),
      env,
    )
    expect(res.status).toBe(200)
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow')
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(res.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(res.headers.get('X-Frame-Options')).toBe('DENY')
    expect(res.headers.get('Permissions-Policy')).toBe('camera=(), microphone=(), geolocation=()')
    expect(await res.text()).toBe('<h1>Hello</h1>')
  })

  it('serves production assets without X-Robots-Tag noindex while keeping security headers', async () => {
    const env = createMockEnv(
      () => new Response('ok', { status: 200, headers: { 'Content-Type': 'text/html' } }),
    )
    const res = await worker.fetch(new Request('https://mediapath.eu/services/'), env)
    expect(res.status).toBe(200)
    expect(res.headers.get('X-Robots-Tag')).toBeNull()
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff')
    expect(res.headers.get('X-Frame-Options')).toBe('DENY')
  })

  it('passes through 404 responses with security headers', async () => {
    const env = createMockEnv(() => new Response('not found', { status: 404 }))
    const res = await worker.fetch(new Request('https://mediapath.eu/missing/'), env)
    expect(res.status).toBe(404)
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff')
  })
})
