import assert from 'node:assert/strict'
import test from 'node:test'
import notify from '../api/notify.ts'

const origin = 'https://bozhuri-za-gabi.kartichkata.com'
const request = (method = 'POST', source = origin) =>
    new Request(origin + '/api/notify', {method, headers: {Origin: source}})

test('only accepts production opens and sends a fixed message', async t => {
    const send = t.mock.method(globalThis, 'fetch', async () => Response.json({status: 1}))
    const previous = process.env
    process.env = {VERCEL_ENV: 'production'}
    t.after(() => { process.env = previous })

    assert.equal((await notify.fetch(request('GET'))).status, 405)
    assert.equal((await notify.fetch(request('POST', 'https://example.com'))).status, 403)
    assert.equal((await notify.fetch(request())).status, 503)
    process.env.PUSHOVER_USER_KEY = 'test-user'
    process.env.PUSHOVER_APP_TOKEN = 'test-app'
    process.env.VERCEL_ENV = 'preview'
    assert.equal((await notify.fetch(request())).status, 403)
    assert.equal(send.mock.callCount(), 0)

    process.env.VERCEL_ENV = 'production'
    assert.equal((await notify.fetch(request())).status, 204)
    assert.equal((await notify.fetch(request())).status, 429)
    assert.equal(send.mock.callCount(), 1)
    const [url, options] = send.mock.calls[0].arguments
    assert.equal(url, 'https://api.pushover.net/1/messages.json')
    assert.equal(options.method, 'POST')
    assert.deepEqual(Object.fromEntries(options.body), {
        token: 'test-app', user: 'test-user',
        title: '🌸 Божури за Габи', message: 'Картичката беше отворена!',
    })

    const later = Date.now() + 31_000
    t.mock.method(Date, 'now', () => later)
    send.mock.mockImplementation(async () => { throw new Error('simulated outage') })
    const failure = await notify.fetch(request())
    assert.equal(failure.status, 502)
    assert.equal(await failure.text(), '')
})
