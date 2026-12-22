import { useRef, useState } from 'react'
import { Play, Square } from 'lucide-react'

// Big "▶ Suno (واورئ)" button. Plays public/audio/<file> (cached offline by the
// service worker). If the mp3 has not been uploaded yet, falls back to the
// phone's built-in voice reading the guide text, and says so plainly.
export default function AudioGuide({ file, speakText }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [fallback, setFallback] = useState(false)

  const stop = () => {
    audioRef.current?.pause()
    window.speechSynthesis?.cancel()
    setPlaying(false)
  }

  const play = async () => {
    if (playing) return stop()
    setFallback(false)
    const src = `${import.meta.env.BASE_URL}audio/${file}`
    try {
      if (!audioRef.current) audioRef.current = new Audio()
      audioRef.current.src = src
      audioRef.current.onended = () => setPlaying(false)
      await audioRef.current.play()
      setPlaying(true)
    } catch {
      // mp3 missing / not cached yet → device voice fallback
      setFallback(true)
      if ('speechSynthesis' in window && speakText) {
        const u = new SpeechSynthesisUtterance(speakText)
        u.lang = 'ur-PK'
        u.rate = 0.9
        u.onend = () => setPlaying(false)
        window.speechSynthesis.speak(u)
        setPlaying(true)
      }
    }
  }

  return (
    <div>
      <button onClick={play} aria-label="Suno — listen"
        className="flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl bg-[#116149] px-4 py-3 text-xl font-bold text-white shadow active:bg-[#0b3d2e]">
        {playing ? <Square size={26} /> : <Play size={26} />}
        {playing ? 'Band karein ⏹' : '▶ Suno (واورئ)'}
      </button>
      {fallback && (
        <p className="mt-2 text-base text-orange-800">
          Audio file abhi upload nahi hui — phone ki awaaz se parh raha hai. (Pashto mp3 <code>public/audio/{file}</code> mein rakhein.)
        </p>
      )}
    </div>
  )
}
