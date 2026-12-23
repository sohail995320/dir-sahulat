import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, BadgeCheck, Building2, FileText, Stethoscope, Route, PenLine, Siren, Home, BookOpen, Phone, MessageCircle, Copy, Check } from 'lucide-react'
import { PLACES, GUIDES, DOCTORS, ROUTES, NETWORKS, PESCO, EMERGENCY, STORES, TRANSPORT } from './data/seed.js'
import { db } from './lib/db.js'
import { fetchLive, submitReport, firebaseConfigured } from './lib/firebase.js'
import AudioGuide from './components/AudioGuide.jsx'
import InstallBanner from './components/InstallBanner.jsx'
import { STRINGS, STATUS_LABELS } from './lib/i18n.js'
import { scopeForCode, canUpdate } from './lib/auth.js'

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
const Badge = ({ s, lang = 'ps' }) => {
  const m = STATUS[s] || STATUS.closed
  const label = STATUS_LABELS[lang]?.[s] || m.label
  return <span className={`inline-flex min-h-[40px] items-center gap-1 rounded-full px-3 py-1 text-base font-bold ${m.cls}`}>{m.dot} {label}</span>
}
const wa = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`
const Card = ({ children }) => <div className="mb-4 h-full rounded-3xl border border-[#dbe7e0] bg-white p-4 shadow-[0_2px_12px_rgba(11,61,46,0.07)]">{children}</div>

export default function App() {
  const [view, setView] = useState('home')
  const [lang, setLang] = useState(() => localStorage.getItem('ds-lang') || 'ps')
  const [online, setOnline] = useState(navigator.onLine)
  const [places, setPlaces] = useState(PLACES)
  const [doctors, setDoctors] = useState(DOCTORS)
  const [auth, setAuth] = useState(() => localStorage.getItem('ds-auth') || null)
  const saveAuth = (a) => { setAuth(a); a ? localStorage.setItem('ds-auth', a) : localStorage.removeItem('ds-auth') }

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

  const t = STRINGS[lang] || STRINGS.ps
  const setLangSave = (l) => { setLang(l); localStorage.setItem('ds-lang', l); document.documentElement.lang = l === 'ps' ? 'ps' : l === 'ur' ? 'ur' : 'en' }
  const go = (v) => { setView(v); window.scrollTo(0, 0) }

  const tiles = [
    { v: 'offices', emoji: '🏢', chip: 'bg-[#e3f2ea]' },
    { v: 'guides', emoji: '📄', chip: 'bg-[#e6eef7]' },
    { v: 'doctors', emoji: '🩺', chip: 'bg-[#e0f2f2]' },
    { v: 'rasta', emoji: '🛣️', chip: 'bg-[#fbeedd]' },
    { v: 'form', emoji: '📝', chip: 'bg-[#eceafd]' },
    { v: 'emergency', emoji: '🚨', chip: 'bg-[#fbe7e4]' },
  ].map((tile) => ({ ...tile, label: t.tiles[tile.v][0], desc: t.tiles[tile.v][1] }))

  return (
    <div className="min-h-screen w-full pb-28">
      <header className="sticky top-0 z-10 bg-[linear-gradient(135deg,#0b3d2e,#116149)] px-4 py-3 text-white shadow-md">
        <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-2 lg:max-w-6xl">
          <div>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Dir Sahulat <span className="text-xl">دیر سہولت</span></h1>
            <p className="text-base text-emerald-100/90">Lower Dir • Upper Dir • {online ? t.online : t.offline}</p>
          </div>
          <nav className="hidden items-center gap-5 text-base font-semibold lg:flex" aria-label="Website">
            {[['offices', t.tiles.offices[0]], ['guides', t.tiles.guides[0]], ['doctors', t.tiles.doctors[0]], ['rasta', t.tiles.rasta[0]], ['emergency', t.tiles.emergency[0]]].map(([v, label]) => (
              <button key={v} onClick={() => go(v)} className={view === v ? 'underline underline-offset-4' : 'opacity-90 hover:opacity-100'}>{label}</button>
            ))}
          </nav>
          <div className="flex shrink-0 overflow-hidden rounded-full bg-white/95 text-base font-bold text-[#0b3d2e]" role="group" aria-label="Language">
            {[['ps', 'پښتو'], ['ur', 'اردو'], ['en', 'EN']].map(([l, label]) => (
              <button key={l} onClick={() => setLangSave(l)} className={`min-h-[48px] px-3 ${lang === l ? 'bg-[#147a5a] text-white' : ''}`}>{label}</button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl space-y-4 p-4 lg:max-w-6xl lg:px-8 lg:py-8">
        {view !== 'home' && (
          <button onClick={() => go('home')} className="mb-4 flex min-h-[56px] items-center gap-2 rounded-2xl bg-white px-4 text-lg font-bold text-[#10231b] shadow">
            <ArrowLeft size={24} /> {t.back}
          </button>
        )}

        {view === 'home' && (
          <div className="flex flex-col gap-4" style={{ minHeight: 'calc(100dvh - 13.5rem)' }}>
            <InstallBanner t={t} />
            <div className="hidden py-8 text-center lg:block">
              <img src={`${import.meta.env.BASE_URL}icons/icon-512.png`} alt="" className="mx-auto mb-4 h-28 w-28 rounded-[28px] shadow-lg" />
              <p className="text-5xl font-bold leading-tight">دیر سہولت</p>
              <p className="mx-auto mt-3 max-w-2xl text-xl text-[#33463c]">{t.heroLine}</p>
            </div>
            <p className="mb-4 text-lg sm:text-xl lg:hidden">{t.greeting}</p>
            <div className="grid flex-1 grid-cols-2 grid-rows-3 gap-3 lg:flex-none lg:grid-cols-3 lg:grid-rows-2 lg:gap-5">
              {tiles.map((t) => (
                <button key={t.v} onClick={() => go(t.v)}
                  className="flex h-full min-h-[132px] flex-col items-start justify-between rounded-3xl border border-[#dbe7e0] bg-white p-4 text-left shadow-[0_2px_12px_rgba(11,61,46,0.08)] transition active:scale-[.98] sm:p-5">
                  <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl sm:h-16 sm:w-16 sm:text-4xl ${t.chip}`} aria-hidden>{t.emoji}</span>
                  <span>
                    <span className="block text-xl font-bold leading-tight text-[#10231b] sm:text-2xl">{t.label}</span>
                    <span className="mt-1 block text-base leading-snug text-[#5b6f66]">{t.desc}</span>
                  </span>
                </button>
              ))}
            </div>
            <a href="tel:1122" className="mt-5 flex min-h-[72px] items-center justify-center gap-2 rounded-3xl bg-[#c0392b] text-2xl font-bold text-white shadow">
              <Phone size={30} /> {t.emergencyCall}
            </a>
            <h2 className="mb-2 mt-6 text-xl font-bold">{t.glance} <span className="text-base font-semibold text-[#5b6f66]">{t.sample}</span></h2>
            <div className="grid grid-cols-1 gap-2 lg:grid-cols-3 lg:gap-4">
              {[['offices','🏢','NADRA Timergara','open'],['doctors','🩺','DHQ Doctor OPD','available'],['rasta','🛣️','Timergara → Chakdara','clear']].map(([v,icon,label,st]) => (
                <button key={v} onClick={() => go(v)} className="flex min-h-[64px] items-center gap-3 rounded-2xl border border-[#dbe7e0] bg-white px-4 text-left shadow-sm active:scale-[.99]">
                  <span className="text-2xl" aria-hidden>{icon}</span>
                  <span className="flex-1 text-lg font-bold leading-tight">{label}</span>
                  <Badge s={st} lang={lang} />
                </button>
              ))}
            </div>
            <p className="mt-4 text-base text-[#10231b]/70">
              {firebaseConfigured ? t.liveNote : t.sampleNote} {t.confirmNote} <span className="opacity-60">(Design v9)</span>
            </p>
          </div>
        )}

        {view === 'offices' && <Offices places={places} setPlaces={setPlaces} t={t} lang={lang} auth={auth} saveAuth={saveAuth} />}
        {view === 'guides' && <Guides t={t} />}
        {view === 'doctors' && <Doctors doctors={doctors} setDoctors={setDoctors} t={t} lang={lang} auth={auth} saveAuth={saveAuth} />}
        {view === 'rasta' && <Rasta t={t} lang={lang} auth={auth} saveAuth={saveAuth} />}
        {view === 'form' && <FormDraft t={t} />}
        {view === 'emergency' && <Emergency t={t} />}
      </main>

      <footer className="mt-10 hidden bg-[#0b3d2e] text-emerald-50 lg:block">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-8 py-6 text-base">
          <span><b>Dir Sahulat دیر سہولت</b> — Lower Dir • Upper Dir</span>
          <span>پښتو | اردو | EN</span>
        </div>
      </footer>
      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-[#dbe7e0] bg-white/95 backdrop-blur" aria-label="Main">
        <div className="mx-auto grid w-full max-w-2xl grid-cols-4 lg:hidden">
          {[
            ['home', Home], ['guides', BookOpen], ['doctors', Stethoscope], ['emergency', Siren],
          ].map(([v, Icon]) => (
            <button key={v} onClick={() => go(v)}
              className={`m-1 flex min-h-[64px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-2 text-base font-bold ${view === v ? 'bg-[#e3f2ea] text-[#0b3d2e]' : 'text-[#33463c]'}`}>
              <Icon size={26} /> <span className="leading-tight">{t.nav[v]}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}


function AuthBox({ t, auth, saveAuth }) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  if (auth) return (
    <p className="mb-4 flex items-center justify-between rounded-2xl bg-[#0b3d2e] p-3 text-lg font-bold text-white">
      {t.authOn} ({auth})
      <button onClick={() => saveAuth(null)} className="min-h-[44px] rounded-xl bg-white/20 px-3">{t.authOff}</button>
    </p>
  )
  return (
    <div className="mb-4">
      <button onClick={() => setOpen(!open)} className="min-h-[48px] rounded-2xl border-2 border-dashed border-[#116149] px-4 text-base font-bold text-[#116149]">{t.authLogin}</button>
      {open && (
        <div className="mt-2 flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={t.authCode} autoComplete="off"
            className="min-h-[56px] flex-1 rounded-2xl border-2 border-[#cfe0d6] px-3 text-lg uppercase" />
          <button onClick={() => { const sc = scopeForCode(code); sc ? saveAuth(sc) : setErr(t.authWrong) }}
            className="min-h-[56px] rounded-2xl bg-[#116149] px-5 text-lg font-bold text-white">{t.authEnter}</button>
        </div>
      )}
      {err && <p className="mt-2 text-base font-bold text-[#c0392b]">{err}</p>}
    </div>
  )
}

function Offices({ places, setPlaces, t, lang, auth, saveAuth }) {
  const [openId, setOpenId] = useState(null)
  const [msg, setMsg] = useState('')
  const authorised = canUpdate(auth, 'offices')

  // Authorised people change the status instantly (verified).
  const update = async (place, status) => {
    const next = places.map((p) => p.id === place.id
      ? { ...p, currentStatus: status, minutesAgo: 0, verified: true, disputeCount: 0 } : p)
    setPlaces(next)
    db.statusCache.bulkPut(next).catch(() => {})
    const sent = await submitReport(place.id, status)
    setMsg(sent ? t.thanksSent : t.thanksSaved)
    setOpenId(null)
  }

  return (
    <>
      <h2 className="mb-1 text-2xl font-bold">{t.officesTitle}</h2>
      <p className="mb-3 text-base">{t.officesSub}</p>
      <p className="mb-3 rounded-2xl bg-[#e3f2ea] p-3 text-base font-semibold">{t.officeAuthOnly}</p>
      <AuthBox t={t} auth={auth} saveAuth={saveAuth} />
      {msg && <p className="mb-4 rounded-2xl bg-[#e3f2ea] p-3 text-lg font-semibold">{msg}</p>}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {places.map((p) => (
        <Card key={p.id}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-xl font-bold">{p.name} {p.verified && <span className="inline-flex items-center gap-1 text-base text-[#116149]"><BadgeCheck size={20} /> {t.verified}</span>}</h3>
              <p className="text-base text-[#10231b]/70">{p.area}</p>
              <p className="text-base">{p.minutesAgo === 0 ? t.justNow : t.minAgo(p.minutesAgo)} • {t.peopleSaid(p.confirmCount || 0)}</p>
              {p.minutesAgo > 360 && <p className="text-base font-bold text-[#c26d21]">{t.staleReport}</p>}
              
            </div>
            <Badge s={p.currentStatus} lang={lang} />
          </div>
          <div className="mt-2 grid grid-cols-1 gap-2">
            <a target="_blank" rel="noreferrer" href={wa(`Dir Sahulat: ${p.name} (${p.area}) — ${STATUS[p.currentStatus]?.label || p.currentStatus}. ${p.minutesAgo} min pehle ki report.`)}
              className="flex min-h-[52px] items-center justify-center gap-1 rounded-2xl bg-[#25D366] px-3 text-center text-lg font-bold text-white">
              <MessageCircle size={22} /> {t.waTell}
            </a>
          </div>
          {authorised && (
            <>
              <button onClick={() => setOpenId(openId === p.id ? null : p.id)}
                className="mt-2 min-h-[56px] w-full rounded-2xl bg-[#116149] px-3 text-lg font-bold text-white">🔑 {t.updateStatus}</button>
              {openId === p.id && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {['open', 'closed', 'netdown', 'rush'].map((st) => (
                    <button key={st} onClick={() => update(p, st)} className="min-h-[60px] rounded-2xl border-2 border-[#116149] bg-[#eef5f1] px-2 text-lg font-bold">{t.statusBtn[st]}</button>
                  ))}
                </div>
              )}
            </>
          )}
        </Card>
      ))}
      </div>
    </>
  )
}

function Guides({ t }) {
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
      <h2 className="mb-1 text-2xl font-bold">{t.guidesTitle}</h2>
      <p className="mb-4 text-base">{t.guidesSub}</p>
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
        <ArrowLeft size={24} /> {t.allGuides}
      </button>
      <Card>
        <h2 className="text-2xl font-bold">{sel.icon} {sel.title} — {sel.ps}</h2>
        <p className="mt-1 text-lg"><b>{t.fee}:</b> {sel.fee}</p>
        <div className="mt-3"><AudioGuide file={sel.audio} speakText={sel.speak} t={t} /></div>
        <h3 className="mt-5 text-xl font-bold">{t.steps}</h3>
        <ol className="mt-2 space-y-2">{sel.steps.map((s) => <li key={s} className="rounded-2xl bg-[#eef5f1] p-3 text-lg">{s}</li>)}</ol>
        <h3 className="mt-5 text-xl font-bold">{t.tickDocs}</h3>
        <p className="text-base">{t.tickSub}</p>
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
          <MessageCircle size={22} /> {t.waSend}
        </a>
      </Card>
    </>
  )
}

function Doctors({ doctors, setDoctors, t, lang, auth, saveAuth }) {
  const specs = useMemo(() => [t.all, ...new Set(doctors.map((d) => d.specialty))], [doctors, t])
  const [spec, setSpec] = useState(null)
  const authorised = canUpdate(auth, 'doctors')
  const list = !spec || spec === t.all ? doctors : doctors.filter((d) => d.specialty === spec)
  const today = new Date().toDateString()
  // Doctor status: authorised clinic/hospital people only. Public sees only.
  const update = (doc, status) => {
    setDoctors(doctors.map((d) => d.id === doc.id
      ? { ...d, todayStatus: status, updatedDay: today, updatedTime: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) } : d))
  }
  return (
    <>
      <h2 className="mb-1 text-2xl font-bold">{t.doctorsTitle}</h2>
      <p className="mb-3 text-base">{t.doctorsSub}</p>
      <p className="mb-3 rounded-2xl bg-[#e3f2ea] p-3 text-base font-semibold">🔒 {t.doctorAuthOnly}</p>
      <AuthBox t={t} auth={auth} saveAuth={saveAuth} />
      <div className="mb-4 flex flex-wrap gap-2">
        {specs.map((sp) => (
          <button key={sp} onClick={() => setSpec(sp)}
            className={`min-h-[52px] rounded-full px-4 text-lg font-bold ${spec === sp ? 'bg-[#116149] text-white' : 'bg-white border-2 border-[#cfe0d6]'}`}>{sp}</button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {list.map((d) => (
        <Card key={d.id}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-xl font-bold">{d.name} {d.updatedDay === today && <span className="inline-flex items-center gap-1 text-base text-[#116149]"><BadgeCheck size={20} /> {t.verified} {d.updatedTime}</span>}</h3>
              <p className="text-lg">{d.specialty} • {d.hospital}</p>
              <p className="text-base">{d.days} • {d.timing}</p>
              {d.updatedDay !== today && <p className="text-base font-bold text-[#c26d21]">{t.noUpdateToday}</p>}
            </div>
            <Badge s={d.todayStatus} lang={lang} />
          </div>
          {authorised && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button onClick={() => update(d, 'available')} className="min-h-[56px] rounded-2xl bg-[#147a5a] px-3 text-lg font-bold text-white">{t.doctorToday}</button>
              <button onClick={() => update(d, 'leave')} className="min-h-[56px] rounded-2xl bg-[#c0392b] px-3 text-lg font-bold text-white">{t.doctorLeave}</button>
            </div>
          )}
          <a target="_blank" rel="noreferrer" href={wa(`Dir Sahulat: ${d.name}, ${d.hospital} — ${STATUS[d.todayStatus]?.label}. ${d.days}, ${d.timing}`)}
            className="mt-3 flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#25D366] text-lg font-bold text-white">
            <MessageCircle size={22} /> {t.waTell}
          </a>
        </Card>
      ))}
      </div>
      <p className="text-base text-[#10231b]/70">{t.doctorNote}</p>
    </>
  )
}

function Rasta({ t, lang, auth, saveAuth }) {
  const [routes, setRoutes] = useState(ROUTES)
  const [networks, setNetworks] = useState(NETWORKS)
  const [pesco, setPesco] = useState(PESCO)
  const authorised = canUpdate(auth, 'offices')
  // Roads & mobile net: public majority — status changes only when 2+ agree.
  // Everything else (offices, doctors, bijli/PESCO): authorised people only.
  const [votes, setVotes] = useState(() => { try { return JSON.parse(localStorage.getItem('ds-road-votes') || '{}') } catch { return {} } })
  const castVote = (id, st) => {
    const dayKey = `${id}-${new Date().toDateString()}`
    if (localStorage.getItem('ds-vote-' + dayKey)) return null
    localStorage.setItem('ds-vote-' + dayKey, st)
    const next = { ...votes, [id]: { ...(votes[id] || {}), [st]: ((votes[id] || {})[st] || 0) + 1 } }
    setVotes(next); localStorage.setItem('ds-road-votes', JSON.stringify(next))
    return next[id][st]
  }
  const voteRoad = (r, st) => {
    const n = castVote(r.id, st)
    if (n >= 2) setRoutes(routes.map((x) => x.id === r.id ? { ...x, status: st, note: t.peopleSaid(n) } : x))
  }
  const voteNet = (area, op, st) => {
    const n = castVote(`${area}-${op}`, st)
    if (n >= 2) setNetworks(networks.map((x) => x.area === area ? { ...x, [op]: st } : x))
  }
  return (
    <>
      <h2 className="mb-2 text-2xl font-bold">{t.rastaTitle}</h2>
      <p className="mb-3 rounded-2xl bg-[#e3f2ea] p-3 text-base font-semibold">🛣️ {t.publicRastaNet}</p>
      <AuthBox t={t} auth={auth} saveAuth={saveAuth} />
      <h3 className="mb-2 text-xl font-bold">{t.roads}</h3>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {routes.map((r) => (
        <Card key={r.id}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div><h4 className="text-xl font-bold">{r.name}</h4><p className="text-base">{r.note}</p></div>
            <Badge s={r.status} lang={lang} />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {['clear', 'jam', 'blocked'].map((st) => (
              <button key={st} onClick={() => voteRoad(r, st)}
                className="min-h-[52px] rounded-2xl border-2 border-[#116149] bg-[#eef5f1] text-base font-bold">{t.statusBtn[st]}{votes[r.id]?.[st] ? ` (${votes[r.id][st]})` : ''}</button>
            ))}
          </div>
        </Card>
      ))}
      </div>
      <h3 className="mb-2 mt-6 text-xl font-bold">{t.mobileNet}</h3>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {networks.map((n) => (
        <Card key={n.area}>
          <h4 className="mb-2 text-xl font-bold">{n.area}</h4>
          <div className="grid grid-cols-1 gap-2 text-base">
            {[['Telenor', 'telenor'], ['Jazz', 'jazz'], ['Zong', 'zong'], ['Ufone', 'ufone']].map(([name, op]) => (
              <div key={op} className="rounded-xl bg-[#eef5f1] p-2">
                <div className="flex items-center justify-between gap-1"><b>{name}</b><Badge s={n[op]} lang={lang} /></div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {['working', 'weak', 'down'].map((st) => (
                    <button key={st} onClick={() => voteNet(n.area, op, st)}
                      className="min-h-[44px] rounded-xl border-2 border-[#116149] bg-white text-sm font-bold">{STATUS_LABELS[lang][st]}{votes[`${n.area}-${op}`]?.[st] ? ` (${votes[`${n.area}-${op}`][st]})` : ''}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
      </div>
      <h3 className="mb-2 mt-6 text-xl font-bold">{t.pesco}</h3>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {pesco.map((p) => (
        <Card key={p.feeder}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div><h4 className="text-xl font-bold">{p.feeder}</h4><p className="text-base">{p.note}</p></div>
            <Badge s={p.status} lang={lang} />
          </div>
          {authorised && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {['on', 'off', 'scheduled'].map((st) => (
                <button key={st} onClick={() => setPesco(pesco.map((x) => x.feeder === p.feeder ? { ...x, status: st } : x))}
                  className="min-h-[52px] rounded-2xl border-2 border-[#116149] bg-[#eef5f1] text-base font-bold">🔑 {STATUS_LABELS[lang][st]}</button>
              ))}
            </div>
          )}
        </Card>
      ))}
      </div>
    </>
  )
}

const FORM_TYPES = [
  { id: 'domicile', fields: ['name', 'father', 'cnic', 'village', 'tehsil'] },
  { id: 'complaint', fields: ['name', 'area', 'issue', 'detail'] },
  { id: 'token', fields: ['name', 'age', 'doctor', 'problem'] },
]

function FormDraft({ t }) {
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
  const text = `${t.formTypes[type.id]} — Dir Sahulat\n` + type.fields.map((k) => `${t.fields[k]}: ${fields[k] || ''}`).join('\n')

  return (
    <>
      <h2 className="mb-1 text-2xl font-bold">{t.formTitle}</h2>
      <p className="mb-3 text-base">{t.formSub}</p>
      <div className="mb-4 grid grid-cols-1 gap-2 min-[700px]:grid-cols-3">
        {FORM_TYPES.map((ft) => (
          <button key={ft.id} onClick={() => setType(ft)}
            className={`min-h-[60px] rounded-2xl px-4 text-left text-lg font-bold ${type.id === ft.id ? 'bg-[#0b3d2e] text-white' : 'bg-white border-2 border-[#cfe0d6]'}`}>{t.formTypes[ft.id]}</button>
        ))}
      </div>
      <Card>
        <span className="inline-flex min-h-[40px] items-center rounded-full bg-[#fbeedd] px-3 text-base font-bold text-[#8a4d12]">
          {savedAt ? t.savedOffline(new Date(savedAt).toLocaleTimeString()) : t.notSaved}
        </span>
        <div className="mt-3 space-y-3">
          {type.fields.map((k) => (
            <label key={k} className="block">
              <span className="mb-1 block text-lg font-bold">{t.fields[k]}</span>
              <input value={fields[k] || ''} onChange={(e) => save({ ...fields, [k]: e.target.value })}
                className="min-h-[60px] w-full rounded-2xl border-2 border-[#cfe0d6] bg-white px-3 text-lg" autoComplete="off" />
            </label>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a target="_blank" rel="noreferrer" href={wa(text)}
            className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[#25D366] text-lg font-bold text-white">
            <MessageCircle size={22} /> {t.waSend}
          </a>
          <button onClick={async () => { await navigator.clipboard?.writeText(text).catch(() => {}); setCopied(true) }}
            className="flex min-h-[60px] items-center justify-center gap-2 rounded-2xl bg-[#116149] text-lg font-bold text-white">
            <Copy size={22} /> {copied ? t.copied : t.copy}
          </button>
        </div>
      </Card>
    </>
  )
}

function Emergency({ t }) {
  return (
    <>
      <h2 className="mb-1 text-2xl font-bold">{t.emergencyTitle}</h2>
      <p className="mb-4 text-base">{t.emergencySub}</p>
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
      <h3 className="mb-2 mt-6 text-xl font-bold">{t.stores}</h3>
      {STORES.map((s) => (
        <Card key={s.name}><h4 className="text-xl font-bold">{s.name}</h4><p className="text-base">{s.note}</p><p className="text-base">📍 {s.landmark}</p></Card>
      ))}
      <h3 className="mb-2 mt-6 text-xl font-bold">{t.transport}</h3>
      {TRANSPORT.map((tr) => (
        <Card key={tr.route}><h4 className="text-xl font-bold">{tr.route}</h4><p className="text-base">🕐 {tr.time}</p><p className="text-base">💰 {tr.fare} — {t.confirmAdda}</p></Card>
      ))}
    </>
  )
}
