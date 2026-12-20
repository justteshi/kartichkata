const cardOrigin = 'https://bozhuri-za-gabi.kartichkata.com'
// Best-effort burst protection within one warm instance. Use the WAF across instances.
let nextAllowedAt = 0

export default {
    async fetch(request: Request): Promise<Response> {
        if (request.method !== 'POST') {
            return new Response(null, {status: 405, headers: {Allow: 'POST'}})
        }
        const {VERCEL_ENV, PUSHOVER_APP_TOKEN, PUSHOVER_USER_KEY} = process.env
        if (VERCEL_ENV !== 'production' || new URL(request.url).origin !== cardOrigin ||
            request.headers.get('origin') !== cardOrigin) {
            return new Response(null, {status: 403})
        }
        if (!PUSHOVER_APP_TOKEN || !PUSHOVER_USER_KEY) return new Response(null, {status: 503})

        const now = Date.now()
        if (now < nextAllowedAt) return new Response(null, {status: 429})
        nextAllowedAt = now + 30_000

        try {
            const result = await fetch('https://api.pushover.net/1/messages.json', {
                method: 'POST',
                body: new URLSearchParams({
                    token: PUSHOVER_APP_TOKEN,
                    user: PUSHOVER_USER_KEY,
                    title: '🌸 Божури за Габи',
                    message: 'Картичката беше отворена!',
                }),
                redirect: 'error',
                signal: AbortSignal.timeout(5000),
            })
            if (result.ok && (await result.json()).status === 1) return new Response(null, {status: 204})
        } catch {
            // Never expose provider details or credentials in the response.
        }
        return new Response(null, {status: 502})
    },
}
