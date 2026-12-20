const lastOpenKey = 'bozhuri:last-open'
const cooldown = 30 * 60 * 1000

async function notifyOpen() {
    const now = Date.now()
    try {
        const last = Number(localStorage.getItem(lastOpenKey))
        if (last <= now && now - last < cooldown) return
        // Reserve the timestamp before sending so a refresh doesn't send twice.
        localStorage.setItem(lastOpenKey, String(now))
    } catch {
        // Storage can be disabled. The visibility listener still fires only once.
    }

    try {
        const response = await fetch('/api/notify', {
            method: 'POST',
            credentials: 'omit',
            referrerPolicy: 'origin',
            keepalive: true,
        })
        if (response.ok) return
    } catch {
        // Let the next page load try again if the request failed.
    }

    try {
        if (localStorage.getItem(lastOpenKey) === String(now)) localStorage.removeItem(lastOpenKey)
    } catch {
        // Storage unavailable.
    }
}

export function watchCardOpen() {
    if (!import.meta.env.PROD || location.origin !== 'https://bozhuri-za-gabi.kartichkata.com') return

    let timer: number | undefined
    function stop() {
        window.clearTimeout(timer)
        document.removeEventListener('visibilitychange', schedule)
    }
    function schedule() {
        window.clearTimeout(timer)
        if (document.visibilityState !== 'visible') return
        timer = window.setTimeout(() => {
            if (document.visibilityState !== 'visible') return
            stop()
            void notifyOpen()
        }, 3000)
    }

    document.addEventListener('visibilitychange', schedule)
    schedule()
    return stop
}
