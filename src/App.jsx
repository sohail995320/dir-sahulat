import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, BadgeCheck, Building2, FileText, Stethoscope, Route, PenLine, Siren, Home, BookOpen, Phone, MessageCircle, Copy, Check } from 'lucide-react'
import { PLACES, GUIDES, DOCTORS, ROUTES, NETWORKS, PESCO, EMERGENCY, STORES, TRANSPORT } from './data/seed.js'
import { db } from './lib/db.js'
import { fetchLive, submitReport, firebaseConfigured } from './lib/firebase.js'
import AudioGuide from './components/AudioGuide.jsx'
import InstallBanner from './components/InstallBanner.jsx'

const STATUS = {
  open:      { label: 'Khula Hai / خلاص دی', cls: 'bg-[#147a5a] text-white', dot: '🟢' },
  clear:     { label: 'Clear / خلاص دی', cls: 'bg-[#147a5a] text-white', dot: '🟢' },
  available: { label: 'Available Today / موجود دی', cls: 'bg-[#147a5a] text-white', dot: '🟢' },
  working:   { label: 'Working / چلیږي', cls: 'bg-[#147a5a] text-white', dot: '🟢' },
  on:        { label: 'Light Hai / رڼا شته', cls: 'bg-[#147a5a] text-white', dot: '🟢' },
  closed:    { label: 'Band Hai / بند دی', cls: 'bg-[#c0392b] text-white', dot: '🔴' },
  blocked:   { label: 'Band Hai / بند دی', cls: 'bg-[#c0392b] text-white', dot: '🔴' },
  leave:     { label: 'On Leave / رخصت دی', cls: 'bg-[#c0392b] text-white', dot: '🔴' },
  down:      { label: 'Down / بند دی', cls: 'bg-[#c0392b] text-white', dot: '🔴' },
  off:       { label: 'Band Hai / بند دی', cls: 'bg-[#c0392b] text-white', dot: '🔴' },
  netdown:   { label: 'Net Down / نیټ نشته', cls: 'bg-[#c26d21] text-white', dot: '🟠' },
  rush:      { label: 'Bheed Hai / ګڼه ګوڼه', cls: 'bg-[#c26d21] text-white', dot: '🟠' },
  jam:       { label: 'Traffic Jam / ګڼه ګوڼه', cls: 'bg-[#c26d21] text-white', dot: '🟠' },
  weak:      { label: 'Weak Signal / کمزوری', cls: 'bg-[#c26d21] text-white', dot: '🟠' },
  scheduled: { label: 'Scheduled Off', cls: 'bg-[#c26d21] text-white', dot: '🟠' },
}
const Badge = ({ s }) => {
  const m = STATUS[s] || STATUS.closed
  return <span className={`inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1 text-base font-bold ${m.cls}`}>{m.dot} {m.label}</span>
}
const wa = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`
const Card = ({ children }) => <div className="mb-4 rounded-3xl border border-[#dbe7e0] bg-white p-4 shadow-[0_2px_12px_rgba(11,61,46,0.07)]">{children}</div>

export default function App() {
  const [view, setView] = useState('home')
  const [lang, setLang] = useState(() => localStorage.getItem('ds-lang') || 'ps')
  const [online, setOnline] = useState(navigator.onLine)
  const [places, setPlaces] = useState(PLACES)
  const [doctors, setDoctors] = useState(DOCTORS)

  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])

  // Live data if Firebase configured; otherwise seeded fallback. Cache last-known.
  useEffect(() => {
    ;(async () => {
      const cached = await db.statusCache.toArray().catch(() => [])
      if (cached.length) setPlaces(cached)
      const livePlaces = await fetchLive('places')
      if (livePlaces?.length) { setPlaces(livePlaces); db.statusCache.bulkPut(livePlaces).catch(() => {}) }
      const liveDoctors = await fetchLive('doctors')
      if (liveDoctors?.length) setDoctors(liveDoctors)
    })()
  }, [])

  const setLangSave = (l) => { setLang(l); localStorage.setItem('ds-lang', l) }
  const go = (v) => { setView(v); window.scrollTo(0, 0) }

  const tiles = [
    { v: 'offices', icon: Building2, emoji: '🏢', label: 'Aaj Office', ps: 'دفتر', desc: 'NADRA • DC Office • Bank', chip: 'bg-[#e3f2ea]' },
    { v: 'guides', icon: FileText, emoji: '📄', label: 'Kaagaz / Audio', ps: 'اسناد', desc: 'CNIC • Domicile • B-Form — Suno 🔊', chip: 'bg-[#e6eef7]' },
    { v: 'doctors', icon: Stethoscope, emoji: '🩺', label: 'Doctor', ps: 'ډاکټر', desc: 'DHQ Timergara OPD timing', chip: 'bg-[#e0f2f2]' },
    { v: 'rasta', icon: Route, emoji: '🛣️', label: 'Rasta / Net', ps: 'لاره / نیټ', desc: 'Road • Mobile Net • Bijli', chip: 'bg-[#fbeedd]' },
    { v: 'form', icon: PenLine, emoji: '📝', label: 'Form Draft', ps: 'فارم', desc: 'Baghair net ke phone mein save', chip: 'bg-[#eceafd]' },
    { v: 'emergency', icon: Siren, emoji: '🚨', label: 'Emergency', ps: 'ایمرجنسي', desc: '1122 • Police 15 • Edhi 115', chip: 'bg-[#fbe7e4]' },
  ]

  return (
    <div className="min-h-screen w-full pb-28">
      <header className="sticky top-0 z-10 bg-[linear-gradient(135deg,#0b3d2e,#116149)] px-4 py-3 text-white shadow-md">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Dir Sahulat <span className="text-xl">دیر سہولت</span></h1>
            <p className="text-base text-emerald-100/90">Lower Dir • Upper Dir {online ? '• 🟢 Online' : '• 🔴 Offline — app chalegi'}</p>
          </div>
          <div className="flex shrink-0 overflow-hidden rounded-full bg-white/95 text-base font-bold text-[#0b3d2e]" role="group" aria-label="Language">
            {[['ps', 'پښتو'], ['ur', 'اردو'], ['en', 'EN']].map(([l, label]) => (
              <button key={l} onClick={() => setLangSave(l)} className={`min-h-[48px] px-3 ${lang === l ? 'bg-[#147a5a] text-white' : ''}`}>{label}</button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl space-y-4 p-4">
        {view !== 'home' && (
          <button onClick={() => go('home')} className="mb-4 flex min-h-[56px] items-center gap-2 rounded-2xl bg-white px-4 text-lg font-bold text-[#10231b] shadow">
            <ArrowLeft size={24} /> Wapas / شاته (Back)
          </button>
        )}

        {view === 'home' && (
          <div className="flex flex-col gap-4" style={{ minHeight: 'calc(100dvh - 13.5rem)' }}>
            <InstallBanner />
            <p className="mb-4 text-lg sm:text-xl">Assalam-o-Alaikum! Kya chahiye? Neeche bara button dabayein 👇</p>
            <div className="grid flex-1 grid-cols-2 grid-rows-3 gap-3">
              {tiles.map((t) => (
                <button key={t.v} onClick={() => go(t.v)}
                  className="flex h-full min-h-[132px] flex-col items-start justify-between rounded-3xl border border-[#dbe7e0] bg-white p-4 text-left shadow-[0_2px_12px_rgba(11,61,46,0.08)] transition active:scale-[.98] sm:p-5">
                  <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl sm:h-16 sm:w-16 sm:text-4xl ${t.chip}`} aria-hidden>{t.emoji}</span>
                  <span>
                    <span className="block text-xl font-bold leading-tight text-[#10231b] sm:text-2xl">{t.label} <span className="text-lg font-semibold text-[#5b6f66]">{t.ps}</span></span>
                    <span className="mt-1 block text-base leading-snug text-[#5b6f66]">{t.desc}</span>
                  </span>
                </button>
              ))}
            </div>
            <a href="tel:1122" className="mt-5 flex min-h-[72px] items-center justify-center gap-2 rounded-3xl bg-[#c0392b] text-2xl font-bold text-white shadow">
              <Phone size={30} /> Emergency: 1122 Call
            </a>
            <h2 className="mb-2 mt-6 text-xl font-bold">Aaj ki jhalak <span className="text-base font-semibold text-[#5b6f66]">(sample)</span></h2>
            <div className="grid grid-cols-1 gap-2">
              {[['offices','🏢','NADRA Timergara','open'],['doctors','🩺','DHQ Doctor OPD','available'],['rasta','🛣️','Timergara → Chakdara','clear']].map(([v,icon,label,st]) => (
                <button key={v} onClick={() => go(v)} className="flex min-h-[64px] items-center gap-3 rounded-2xl border border-[#dbe7e0] bg-white px-4 text-left shadow-sm active:scale-[.99]">
                  <span className="text-2xl" aria-hidden>{icon}</span>
                  <span className="flex-1 text-lg font-bold leading-tight">{label}</span>
                  <Badge s={st} />
                </button>
              ))}
            </div>
            <p className="mt-4 text-base text-[#10231b]/70">
              {firebaseConfigured ? 'Live reports on hain.' : 'Abhi sample (test) data hai — asal maloomat jald aa rahi hain.'}
              {' '}Status safar se pehle confirm kar lein. <span className="opacity-60">(Design v6)</span>
            </p>
          </div>
        )}

        {view === 'offices' && <Offices places={places} setPlaces={setPlaces} />}
        {view === 'guides' && <Guides />}
        {view === 'doctors' && <Doctors doctors={doctors} />}
        {view === 'rasta' && <Rasta />}
        {view === 'form' && <FormDraft />}
        {view === 'emergency' && <Emergency />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-[#dbe7e0] bg-white/95 backdrop-blur" aria-label="Main">
        <div className="mx-auto grid w-full max-w-2xl grid-cols-4">
          {[
            ['home', Home, 'Home', 'کور'], ['guides', BookOpen, 'Guides', 'لارښود'],
            ['doctors', Stethoscope, 'Doctors', 'ډاکټر'], ['emergency', Siren, 'Emergency', 'ایمرجنسي'],
          ].map(([v, Icon, label, ps]) => (
            <button key={v} onClick={() => go(v)}
              className={`m-1 flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-2 text-base font-bold ${view === v ? 'bg-[#e3f2ea] text-[#0b3d2e]' : 'text-[#33463c]'}`}>
              <Icon size={26} /> <span className="leading-tight">{label}</span><span className="text-sm leading-tight opacity-80">{ps}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

function Offices({ places, setPlaces }) {
  const [openId, setOpenId] = useState(null)
  const [msg, setMsg] = useState('')

  const update = async (place, status) => {
    const key = `ds-cooldown-${place.id}`
    const last = Number(localStorage.getItem(key) || 0)
    if (Date.now() - last < 15 * 60 * 1000) {
      setMsg('Thoda intezar karein — 15 minute baad dobara bata sakte hain.')
      return
    }
    localStorage.setItem(key, String(Date.now()))
    const next = places.map((p) => p.id === place.id
      ? { ...p, currentStatus: status, minutesAgo: 0, confirmCount: (p.confirmCount || 0) + 1 } : p)
    setPlaces(next)
    db.statusCache.bulkPut(next).catch(() => {})
    const sent = await submitReport(place.id, status)
    setMsg(sent ? 'Shukriya! Report bhej di gayi ✅' : 'Shukriya! Phone mein save ho gaya — net aane par WhatsApp se bhej dein ✅')
    setOpenId(null)
  }

  return (
    <>
      <h2 className="mb-1 text-2xl font-bold">🏢 Aaj Office (دفتر)</h2>
      <p className="mb-4 text-base">Khula hai ya band? Safar se pehle yahan dekhein.</p>
      {msg && <p className="mb-4 rounded-2xl bg-[#e3f2ea] p-3 text-lg font-semibold">{msg}</p>}
      {places.map((p) => (
        <Card key={p.id}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-xl font-bold">{p.name} {p.verified && <span className="inline-flex items-center gap-1 text-base text-[#116149]"><BadgeCheck size={20} /> Verified</span>}</h3>
              <p className="text-base text-[#10231b]/70">{p.area}</p>
              <p className="text-base">{p.minutesAgo === 0 ? 'Abhi abhi' : `${p.minutesAgo} min ago`} • {p.confirmCount || 0} logon ne bataya</p>
            </div>
            <Badge s={p.currentStatus} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button onClick={() => setOpenId(openId === p.id ? null : p.id)}
              className="min-h-[56px] rounded-2xl bg-[#116149] px-3 text-lg font-bold text-white">Update Status</button>
            <a target="_blank" rel="noreferrer" href={wa(`Dir Sahulat: ${p.name} (${p.area}) — ${STATUS[p.currentStatus]?.label || p.currentStatus}. ${p.minutesAgo} min pehle ki report.`)}
              className="flex min-h-[56px] items-center justify-center gap-1 rounded-2xl bg-[#25D366] px-3 text-center text-lg font-bold text-white">
              <MessageCircle size={22} /> WhatsApp par batayein
            </a>
          </div>
          {openId === p.id && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[['open', '🟢 Open / Khula'], ['closed', '🔴 Closed / Band'], ['netdown', '🟠 Net Down'], ['rush', '🟠 Heavy Rush / Bheed']].map(([s, label]) => (
                <button key={s} onClick={() => update(p, s)} className="min-h-[60px] rounded-2xl border-2 border-[#116149] bg-[#eef5f1] px-2 text-lg font-bold">{label}</button>
              ))}
            </div>
          )}
        </Card>
      ))}
    </>
  )
}

function Guides() {
  const [sel, setSel] = useState(null)
  const [ticks, setTicks] = useState({})

  useEffect(() => {
    if (!sel) return
    db.checklists.get(sel.id).then((row) => setTicks(row?.ticks || {})).catch(() => setTicks({}))
  }, [sel])

  const toggle = async (i) => {
    const next = { ...ticks, [i]: !ticks[i] }
    setTicks(next)
    await db.checklists.put({ guideId: sel.id, ticks: next }).catch(() => {})
  }

  if (!sel) return (
    <>
      <h2 className="mb-1 text-2xl font-bold">📄 Kaagaz / Audio (اسناد)</h2>
      <p className="mb-4 text-base">Kaunsa kaam hai? Bara button dabayein, phir “Suno” se sun lein.</p>
      <div className="grid grid-cols-1 gap-3 min-[700px]:grid-cols-2">
        {GUIDES.map((g) => (
          <button key={g.id} onClick={() => setSel(g)}
            className="flex min-h-[84px] items-center gap-3 rounded-3xl bg-white p-4 text-left shadow border-2 border-[#dbe7e0]">
            <span className="text-4xl">{g.icon}</span>
            <span><span className="block text-xl font-bold">{g.title}</span><span className="text-lg">{g.ps}</span></span>
          </button>
        ))}
      </div>
    </>
  )

  return (
    <>
      <button onClick={() => setSel(null)} className="mb-4 flex min-h-[56px] items-center gap-2 rounded-2xl bg-white px-4 text-lg font-bold shadow">
        <ArrowLeft size={24} /> Sab Guides
      </button>
      <Card>
        <h2 className="text-2xl font-bold">{sel.icon} {sel.title} — {sel.ps}</h2>
        <p className="mt-1 text-lg"><b>Fee:</b> {sel.fee}</p>
        <div className="mt-3"><AudioGuide file={sel.audio} speakText={sel.speak} /></div>
        <h3 className="mt-5 text-xl font-bold">Tareeqa (1-2-3)</h3>
        <ol className="mt-2 space-y-2">{sel.steps.map((s) => <li key={s} className="rounded-2xl bg-[#eef5f1] p-3 text-lg">{s}</li>)}</ol>
        <h3 className="mt-5 text-xl font-bold">Kaagaz tick karein ✔</h3>
        <p className="text-base">Jo tayyar hai us par tap karein — phone mein save rahega, baghair net ke bhi.</p>
        <div className="mt-2 space-y-2">
          {sel.docs.map((d, i) => (
            <button key={d} onClick={() => toggle(i)} aria-pressed={!!ticks[i]}
              className={`flex min-h-[64px] w-full items-center gap-3 rounded-2xl border-2 p-3 text-left text-lg font-semibold ${ticks[i] ? 'border-[#147a5a] bg-[#e3f2ea] line-through' : 'border-[#cfe0d6] bg-white'}`}>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 ${ticks[i] ? 'bg-[#147a5a] text-white' : 'bg-white'}`}>{ticks[i] && <Check size={24} />}</span>
              {d}
            </button>
          ))}
        </div>
        <a target="_blank" rel="noreferrer" href={wa(`Dir Sahulat Guide — ${sel.title}\nFee: ${sel.fee}\nKaagaz:\n${sel.docs.map((d) => `• ${d}`).join('\n')}`)}
          className="mt-4 flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-[#25D366] text-lg font-bold text-white">
          <MessageCircle size={22} /> WhatsApp par bhejein
        </a>
      </Card>
    </>
  )
}

function Doctors({ doctors }) {
  const specs = useMemo(() => ['Sab / All', ...new Set(doctors.map((d) => d.specialty))], [doctors])
  const [spec, setSpec] = useState('Sab / All')
  const list = spec === 'Sab / All' ? doctors : doctors.filter((d) => d.specialty === spec)
  return (
    <>
      <h2 className="mb-1 text-2xl font-bold">🩺 Doctor (ډاکټر)</h2>
      <p className="mb-3 text-base">Ghar se nikalne se pehle check karein — khaas kar Upper Dir se aane wale.</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {specs.map((s) => (
          <button key={s} onClick={() => setSpec(s)}
            className={`min-h-[52px] rounded-full px-4 text-lg font-bold ${spec === s ? 'bg-[#116149] text-white' : 'bg-white border-2 border-[#cfe0d6]'}`}>{s}</button>
        ))}
      </div>
      {list.map((d) => (
        <Card key={d.id}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-xl font-bold">{d.name}</h3>
              <p className="text-lg">{d.specialty} • {d.hospital}</p>
              <p className="text-base">{d.days} • {d.timing}</p>
            </div>
            <Badge s={d.todayStatus} />
          </div>
          <a target="_blank" rel="noreferrer" href={wa(`Dir Sahulat: ${d.name}, ${d.hospital} — ${STATUS[d.todayStatus]?.label}. ${d.days}, ${d.timing}`)}
            className="mt-3 flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#25D366] text-lg font-bold text-white">
            <MessageCircle size={22} /> WhatsApp par batayein
          </a>
        </Card>
      ))}
      <p className="text-base text-[#10231b]/70">Note: yeh sample roster hai — asal doctor list DHQ/clinic se confirm karke Firestore mein daalein.</p>
    </>
  )
}

function Rasta() {
  const [routes, setRoutes] = useState(ROUTES)
  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">🛣️ Rasta / Net / Bijli (لاره / نیټ)</h2>
      <h3 className="mb-2 text-xl font-bold">Rasta (Roads)</h3>
      {routes.map((r) => (
        <Card key={r.id}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div><h4 className="text-xl font-bold">{r.name}</h4><p className="text-base">{r.note}</p></div>
            <Badge s={r.status} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[['clear', '🟢 Clear'], ['jam', '🟠 Jam'], ['blocked', '🔴 Band']].map(([s, label]) => (
              <button key={s} onClick={() => setRoutes(routes.map((x) => x.id === r.id ? { ...x, status: s, note: 'Aap ne abhi bataya' } : x))}
                className="min-h-[52px] rounded-2xl border-2 border-[#116149] bg-[#eef5f1] text-base font-bold">{label}</button>
            ))}
          </div>
        </Card>
      ))}
      <h3 className="mb-2 mt-6 text-xl font-bold">Mobile Net (Telenor / Jazz / Zong / Ufone)</h3>
      {NETWORKS.map((n) => (
        <Card key={n.area}>
          <h4 className="mb-2 text-xl font-bold">{n.area}</h4>
          <div className="grid grid-cols-2 gap-2 text-base">
            {[['Telenor', n.telenor], ['Jazz', n.jazz], ['Zong', n.zong], ['Ufone', n.ufone]].map(([name, s]) => (
              <div key={name} className="flex items-center justify-between gap-1 rounded-xl bg-[#eef5f1] p-2"><b>{name}</b><Badge s={s} /></div>
            ))}
          </div>
        </Card>
      ))}
      <h3 className="mb-2 mt-6 text-xl font-bold">⚡ PESCO Bijli / Feeder</h3>
      {PESCO.map((p) => (
        <Card key={p.feeder}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div><h4 className="text-xl font-bold">{p.feeder}</h4><p className="text-base">{p.note}</p></div>
            <Badge s={p.status} />
          </div>
        </Card>
      ))}
    </>
  )
}

const FORM_TYPES = [
  { id: 'domicile', label: '🏠 Domicile Draft', fields: [['name', 'Naam (Name)'], ['father', 'Walid ka naam'], ['cnic', 'CNIC / B-Form number'], ['village', 'Gaon / Mohalla'], ['tehsil', 'Tehsil (Timergara / Balambat / Dir Khas…)']] },
  { id: 'complaint', label: '📢 Shikayat (Complaint)', fields: [['name', 'Naam'], ['area', 'Ilaqa / Gaon'], ['issue', 'Masla kya hai? (bijli / pani / rasta…)'], ['detail', 'Thodi tafseel']] },
  { id: 'token', label: '🩺 Doctor Token', fields: [['name', 'Mareez ka naam'], ['age', 'Umar (Age)'], ['doctor', 'Doctor / OPD'], ['problem', 'Bimari / masla']] },
]

function FormDraft() {
  const [type, setType] = useState(FORM_TYPES[0])
  const [fields, setFields] = useState({})
  const [savedAt, setSavedAt] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    db.drafts.get(type.id).then((row) => { setFields(row?.fields || {}); setSavedAt(row?.updatedAt || null) }).catch(() => {})
  }, [type])

  const save = async (next) => {
    setFields(next)
    const now = Date.now()
    setSavedAt(now)
    await db.drafts.put({ id: type.id, type: type.id, fields: next, updatedAt: now, synced: false }).catch(() => {})
  }
  const text = `${type.label} — Dir Sahulat\n` + type.fields.map(([k, label]) => `${label}: ${fields[k] || ''}`).join('\n')

  return (
    <>
      <h2 className="mb-1 text-2xl font-bold">📝 Form Draft (فارم)</h2>
      <p className="mb-3 text-base">Baghair net ke bharein — phone mein save rahega. Net aaye to WhatsApp se bhej dein.</p>
      <div className="mb-4 grid grid-cols-1 gap-2 min-[700px]:grid-cols-3">
        {FORM_TYPES.map((t) => (
          <button key={t.id} onClick={() => setType(t)}
            className={`min-h-[60px] rounded-2xl px-4 text-left text-lg font-bold ${type.id === t.id ? 'bg-[#0b3d2e] text-white' : 'bg-white border-2 border-[#cfe0d6]'}`}>{t.label}</button>
        ))}
      </div>
      <Card>
        <span className="inline-flex min-h-[40px] items-center rounded-full bg-[#fbeedd] px-3 text-base font-bold text-[#8a4d12]">
          {savedAt ? `📱 Phone mein Save hai (Offline) • ${new Date(savedAt).toLocaleTimeString()}` : 'Abhi save nahi — likhna shuru karein'}
        </span>
        <div className="mt-3 space-y-3">
          {type.fields.map(([k, label]) => (
            <label key={k} className="block">
              <span className="mb-1 block text-lg font-bold">{label}</span>
              <input value={fields[k] || ''} onChange={(e) => save({ ...fields, [k]: e.target.value })}
                className="min-h-[60px] w-full rounded-2xl border-2 border-[#cfe0d6] bg-white px-3 text-lg" autoComplete="off" />
            </label>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a target="_blank" rel="noreferrer" href={wa(text)}
            className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[#25D366] text-lg font-bold text-white">
            <MessageCircle size={22} /> WhatsApp bhejein
          </a>
          <button onClick={async () => { await navigator.clipboard?.writeText(text).catch(() => {}); setCopied(true) }}
            className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[#116149] text-lg font-bold text-white">
            <Copy size={22} /> {copied ? 'Copy ho gaya ✔' : 'Copy karein'}
          </button>
        </div>
      </Card>
    </>
  )
}

function Emergency() {
  return (
    <>
      <h2 className="mb-1 text-2xl font-bold">🚨 Emergency (ایمرجنسي)</h2>
      <p className="mb-4 text-base">Bara button dabayein — seedha call lagegi. Baghair net ke bhi.</p>
      <div className="grid grid-cols-1 gap-3 min-[700px]:grid-cols-2">
        {EMERGENCY.map((e) => (
          <a key={e.label} href={`tel:${e.tel}`}
            className="flex min-h-[92px] items-center gap-3 rounded-3xl bg-[#c0392b] p-4 text-white shadow active:bg-[#a93226]">
            <span className="text-5xl">{e.icon}</span>
            <span className="flex-1"><span className="block text-2xl font-bold">{e.label}</span><span className="text-base">{e.sub}</span></span>
            <Phone size={34} />
          </a>
        ))}
      </div>
      <h3 className="mb-2 mt-6 text-xl font-bold">💊 Raat / Sunday Medical Store + Lab</h3>
      {STORES.map((s) => (
        <Card key={s.name}><h4 className="text-xl font-bold">{s.name}</h4><p className="text-base">{s.note}</p><p className="text-base">📍 {s.landmark}</p></Card>
      ))}
      <h3 className="mb-2 mt-6 text-xl font-bold">🚌 Adda / Transport (approx fare)</h3>
      {TRANSPORT.map((t) => (
        <Card key={t.route}><h4 className="text-xl font-bold">{t.route}</h4><p className="text-base">🕐 {t.time}</p><p className="text-base">💰 {t.fare} — adda se confirm karein</p></Card>
      ))}
    </>
  )
}
