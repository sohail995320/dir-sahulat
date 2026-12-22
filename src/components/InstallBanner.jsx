import { useEffect, useState } from 'react'
import { Download, X } from 'lucide-react'

export default function InstallBanner() {
  const [prompt, setPrompt] = useState(null)
  const [dismissed, setDismissed] = useState(() => localStorage.getItem('ds-install-dismissed') === '1')

  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setPrompt(e) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!prompt || dismissed) return null
  return (
    <div className="mb-4 flex items-center gap-3 rounded-2xl bg-[#0b3d2e] p-4 text-white shadow-lg">
      <Download size={32} className="shrink-0" />
      <div className="flex-1">
        <p className="text-lg font-bold">Install Dir Sahulat</p>
        <p className="text-base">Phone par rakhein — baghair net ke chalegi.</p>
      </div>
      <button className="min-h-[56px] rounded-xl bg-white px-4 text-lg font-bold text-[#0b3d2e]"
        onClick={async () => { prompt.prompt(); await prompt.userChoice; setPrompt(null) }}>
        Install
      </button>
      <button aria-label="Band karein" className="min-h-[48px] min-w-[48px]"
        onClick={() => { localStorage.setItem('ds-install-dismissed', '1'); setDismissed(true) }}>
        <X size={24} />
      </button>
    </div>
  )
}
