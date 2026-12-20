import {useEffect, useState} from 'react'
import {mountPeonies} from './peonies.js'
import {watchCardOpen} from './watchCardOpen'

export default function App() {
    useEffect(() => mountPeonies(), [])
    useEffect(watchCardOpen, [])
    const [reducedMotion, setReducedMotion] = useState(
        () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
    useEffect(() => {
        const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
        const update = () => setReducedMotion(preference.matches)
        preference.addEventListener('change', update)
        return () => preference.removeEventListener('change', update)
    }, [])

    return <>
        <p id="msg">Opening the bloom…</p>
        <canvas id="c" role="img"
                aria-label="A rotating 3D peony whose petals, leaves and stem are covered in a repeated sentence"/>
        <h1 className="dedication">For <span>Gabi</span></h1>
        <img className="signature"
             src={`${import.meta.env.BASE_URL}images/letter-signature.${reducedMotion ? 'png' : 'gif'}`}
             alt="T.H." width={768} height={506}/>
        <p id="hint">Tap a flower to read it</p>
        <form id="f" hidden><input id="t" aria-label="Sentence the peony is written in"
                                   defaultValue="I still don't know the color of your eyes, and that's the interesting part."/>
        </form>
    </>
}
