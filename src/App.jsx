import { useEffect, useMemo, useState } from 'react'
import { Search, MapPin, Star, Clock, CalendarDays, ShieldCheck, ChevronDown, ArrowLeft, MessageCircle, Share2, Stethoscope, Pill, FlaskConical, UtensilsCrossed, ShoppingBasket, Wrench, Building2, Bus, BadgeCheck } from 'lucide-react'
import { DOCTORS } from './data/seed.js'
import { scopeForCode, canUpdate } from './lib/auth.js'
import { fetchLive } from './lib/firebase.js'
import InstallBanner from './components/InstallBanner.jsx'
import { STRINGS } from './lib/i18n.js'

// Sahulat — Marketplace layout (A), doctors first (Sohail, 2026-12-24).
// Structure is City -> Category -> Provider, ready to expand beyond Dir.
// Doctors is the only live category; others show as Coming Soon.

const CITIES = ['Timergara', 'Chakdara', 'Balambat', 'Dir Khas']
const CATEGORIES = [
  { id: 'doctors', icon: Stethoscope, live: true },
  { id: 'pharmacy', icon: Pill },
  { id: 'labs', icon: FlaskConical },
  { id: 'food', icon: UtensilsCrossed },
  { id: 'grocery', icon: ShoppingBasket },
  { id: 'services', icon: Wrench },
  { id: 'offices', icon: Building2 },
  { id: 'transport', icon: Bus },
]
const SPECIALTIES = ['All', 'Medical', 'Surgery', 'Children', 'Gyne', 'Eye', 'Dental']

const L = {
  ps: { tagline: 'هر سهولت، یو ځای', search: 'ډاکټر، کلینیک یا تخصص ولټوئ…', cats: { doctors: 'ډاکټران', pharmacy: 'درملتون', labs: 'لیب', food: 'خوړه', grocery: 'راشن', services: 'خدمتونه', offices: 'دفترونه', transport: 'ټرانسپورټ' }, soon: 'ژر راځي', hero: 'ډاکټر نن شته؟ له کوره له وتلو مخکې وګورئ', heroSub: 'یوازې باوري کلینیک خلک حالت تازه کوي — دروغ نشته.', availableToday: 'نن شته', allDoctors: 'ټول ډاکټران', fee: 'فیس', token: 'ټوکن په WhatsApp', share: 'شریک کړئ', verified: 'باوري', partner: 'کلینیک لرئ؟ له Sahulat سره یوځای شئ', partnerSub: 'خپل ډاکټر وړیا ولیکئ، هر سهار یو ټپ — ناروغان پخپله راځي.', join: 'پارټنر جوړ شئ', how: 'دا څنګه کار کوي', steps: ['ډاکټر ولټوئ', 'نننی حالت وګورئ', 'ټوکن واخلئ او لاړ شئ'], sample: 'دا نمونه (ټیسټ) معلومات دي — اصلي ډاکټران ژر راځي. له سفر مخکې تصدیق وکړئ.', noResult: 'ډاکټر ونه موندل شو. بل تخصص یا ښار وټاکئ.', back: 'بیرته', authLogin: 'باوري کس یاست؟ کوډ واچوئ', authCode: 'کوډ', authOn: 'باوري حالت چالان دی', authOff: 'بند کړئ', wrong: 'کوډ سم نه دی', updated: 'تازه شو', noUpdate: 'نن تازه معلومات نشته — عادي وخت وګورئ', status: { available: '🟢 نن شته', rush: '🟠 ګڼه ګوڼه', leave: '🔴 نن رخصت', closed: '🔴 بند دی' }, setStatus: 'حالت وټاکئ:' },
  ur: { tagline: 'ہر سہولت، ایک جگہ', search: 'ڈاکٹر، کلینک یا شعبہ تلاش کریں…', cats: { doctors: 'ڈاکٹرز', pharmacy: 'فارمیسی', labs: 'لیب', food: 'کھانا', grocery: 'راشن', services: 'خدمات', offices: 'دفاتر', transport: 'ٹرانسپورٹ' }, soon: 'جلد آ رہا ہے', hero: 'ڈاکٹر آج موجود ہے؟ گھر سے نکلنے سے پہلے دیکھیں', heroSub: 'صرف مجاز کلینک عملہ حالت تازہ کرتا ہے — جھوٹ نہیں۔', availableToday: 'آج موجود', allDoctors: 'تمام ڈاکٹرز', fee: 'فیس', token: 'WhatsApp پر ٹوکن', share: 'شیئر کریں', verified: 'تصدیق شدہ', partner: 'کلینک ہے؟ Sahulat سے جڑیں', partnerSub: 'اپنا ڈاکٹر مفت درج کریں، ہر صبح ایک ٹیپ — مریض خود آئیں گے۔', join: 'پارٹنر بنیں', how: 'یہ کیسے کام کرتا ہے', steps: ['ڈاکٹر تلاش کریں', 'آج کی حالت دیکھیں', 'ٹوکن لیں اور جائیں'], sample: 'یہ نمونہ (ٹیسٹ) معلومات ہیں — اصل ڈاکٹرز جلد آ رہے ہیں۔ سفر سے پہلے تصدیق کریں۔', noResult: 'ڈاکٹر نہیں ملا۔ دوسرا شعبہ یا شہر منتخب کریں۔', back: 'واپس', authLogin: 'مجاز فرد ہیں؟ کوڈ درج کریں', authCode: 'کوڈ', authOn: 'مجاز موڈ آن ہے', authOff: 'بند کریں', wrong: 'کوڈ درست نہیں', updated: 'تازہ ہوا', noUpdate: 'آج تازہ معلومات نہیں — معمول کا وقت دیکھیں', status: { available: '🟢 آج موجود', rush: '🟠 رش ہے', leave: '🔴 آج چھٹی', closed: '🔴 بند ہے' }, setStatus: 'حالت منتخب کریں:' },
  en: { tagline: 'Har sahulat, ek jagah', search: 'Search doctor, clinic or specialty…', cats: { doctors: 'Doctors', pharmacy: 'Pharmacy', labs: 'Labs', food: 'Food', grocery: 'Grocery', services: 'Home Services', offices: 'Offices', transport: 'Transport' }, soon: 'Coming Soon', hero: 'Is the doctor in today? Check before leaving home', heroSub: 'Only authorised clinic staff update status — no lies.', availableToday: 'Available today', allDoctors: 'All Doctors', fee: 'Fee', token: 'Token on WhatsApp', share: 'Share', verified: 'Verified', partner: 'Run a clinic? Join Sahulat', partnerSub: 'List your doctor free. One tap each morning — patients come to you.', join: 'Become a Partner', how: 'How it works', steps: ['Find a doctor', 'Check today’s status', 'Get token & go'], sample: 'Sample (test) data — real doctors coming soon. Please confirm before travelling.', noResult: 'No doctor found. Try another specialty or city.', back: 'Back', authLogin: 'Authorised? Enter code', authCode: 'Code', authOn: 'Authorised mode on', authOff: 'Turn off', wrong: 'Wrong code', updated: 'Updated', noUpdate: 'No fresh update today — see normal timing', status: { available: '🟢 Available today', rush: '🟠 Rush / busy', leave: '🔴 On leave today', closed: '🔴 Closed' }, setStatus: 'Set status:' },
}

const statusStyle = {
  available: 'bg-[#e3f2ea] text-[#0f7a5c]',
  rush: 'bg-[#fbeedd] text-[#b45f06]',
  leave: 'bg-[#fbe7e4] text-[#c0392b]',
  closed: 'bg-[#fbe7e4] text-[#c0392b]',
}
const todayKey = () => new Date().toISOString().slice(0, 10)

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('ds-lang') || 'ps')
  const [city, setCity] = useState('Timergara')
  const [query, setQuery] = useState('')
  const [spec, setSpec] = useState('All')
  const [doctors, setDoctors] = useState(DOCTORS)
  const [selected, setSelected] = useState(null)
  const [auth, setAuth] = useState(() => localStorage.getItem('ds-auth') || null)
  const t = L[lang] || L.ps
  const installT = STRINGS[lang] || STRINGS.ps

  const saveAuth = (a) => { setAuth(a); a ? localStorage.setItem('ds-auth', a) : localStorage.removeItem('ds-auth') }
  const setLangSave = (l) => { setLang(l); localStorage.setItem('ds-lang', l) }

  useEffect(() => {
    ;(async () => {
      const live = await fetchLive('doctors').catch(() => null)
      if (live?.length) setDoctors(live)
    })()
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return doctors
      .filter((d) => spec === 'All' || d.specialty === spec)
      .filter((d) => !q || `${d.name} ${d.specialty} ${d.hospital}`.toLowerCase().includes(q))
      .sort((a, b) => (a.todayStatus === 'available' ? 0 : 1) - (b.todayStatus === 'available' ? 0 : 1))
  }, [doctors, spec, query])

  const updateDoctor = (id, status) => {
    const stamp = { todayStatus: status, updatedAt: new Date().toISOString(), updatedDay: todayKey() }
    setDoctors((ds) => ds.map((d) => (d.id === id ? { ...d, ...stamp } : d)))
    setSelected((s) => (s && s.id === id ? { ...s, ...stamp } : s))
  }

  return (
    <div className="min-h-screen w-full bg-[#f4f7f5] text-[#10231b]">
      <header className="sticky top-0 z-20 bg-[#0b3d2e] text-white shadow-md">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-3 px-4 py-3 lg:px-8">
          <a href="#" onClick={(e) => { e.preventDefault(); setSelected(null) }} className="flex items-center gap-2.5">
            <img src={`${import.meta.env.BASE_URL}icons/icon-192.png`} alt="" className="h-11 w-11 rounded-xl" />
            <span className="leading-tight">
              <span className="block text-xl font-extrabold tracking-tight">Dir Sahulat <span className="font-bold text-emerald-200">دیر سہولت</span></span>
              <span className="block text-xs text-emerald-100/80">{t.tagline} • Sahulat</span>
            </span>
          </a>
          <label className="order-3 flex w-full items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[#10231b] lg:order-none lg:w-auto lg:flex-1 lg:max-w-xl">
            <Search size={20} className="shrink-0 text-[#5b6f66]" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} className="w-full bg-transparent text-base outline-none" />
          </label>
          <div className="relative ml-auto lg:ml-0">
            <MapPin size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#f4c542]" />
            <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="City" className="appearance-none rounded-full bg-white/10 py-2.5 pl-9 pr-8 text-base font-bold text-white outline-none [&>option]:text-black">
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
          <div className="flex shrink-0 overflow-hidden rounded-full bg-white/95 text-base font-bold text-[#0b3d2e]" role="group" aria-label="Language">
            {[['ps', 'پښتو'], ['ur', 'اردو'], ['en', 'EN']].map(([l, label]) => (
              <button key={l} onClick={() => setLangSave(l)} className={`min-h-[44px] px-3 ${lang === l ? 'bg-[#147a5a] text-white' : ''}`}>{label}</button>
            ))}
          </div>
        </div>
        <nav className="border-t border-white/10" aria-label="Categories">
          <div className="mx-auto flex w-full max-w-7xl gap-2 overflow-x-auto px-4 py-2.5 lg:px-8">
            {CATEGORIES.map(({ id, icon: Icon, live }) => (
              <button key={id} disabled={!live} onClick={() => setSelected(null)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-base font-bold ${live ? 'bg-[#f4c542] text-[#10231b]' : 'bg-white/10 text-white/70'}`}>
                <Icon size={19} /> {t.cats[id]}
                {!live && <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold">{t.soon}</span>}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 pb-16 lg:px-8">
        {selected ? (
          <DoctorDetail d={selected} t={t} auth={auth} onBack={() => setSelected(null)} onUpdate={updateDoctor} />
        ) : (
          <>
            <section className="mt-5 overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#0b3d2e,#147a5a)] px-6 py-8 text-white shadow-lg lg:px-12 lg:py-12">
              <p className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#f4c542]"><ShieldCheck size={18} /> {t.verified} • {city}</p>
              <h2 className="max-w-3xl text-3xl font-extrabold leading-tight lg:text-5xl">{t.hero}</h2>
              <p className="mt-3 max-w-2xl text-lg text-emerald-50/90">{t.heroSub}</p>
              <div className="mt-6 flex flex-wrap gap-3 text-base font-bold">
                <span className="rounded-full bg-white/15 px-4 py-2">🩺 {doctors.filter((d) => d.todayStatus === 'available').length} {t.availableToday}</span>
                <span className="rounded-full bg-white/15 px-4 py-2">📍 {city}, Dir</span>
              </div>
            </section>

            <div className="mt-5"><InstallBanner t={installT} /></div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-2xl font-extrabold">{t.allDoctors}</h3>
              <AuthBox t={t} auth={auth} saveAuth={saveAuth} />
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Specialty">
              {SPECIALTIES.map((s) => (
                <button key={s} onClick={() => setSpec(s)}
                  className={`min-h-[48px] shrink-0 rounded-full border px-5 text-base font-bold ${spec === s ? 'border-[#0b3d2e] bg-[#0b3d2e] text-white' : 'border-[#dbe7e0] bg-white text-[#33463c]'}`}>
                  {s}
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <p className="mt-8 rounded-3xl bg-white p-8 text-center text-lg text-[#5b6f66] shadow-sm">{t.noResult}</p>
            ) : (
              <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visible.map((d) => (
                  <DoctorCard key={d.id} d={d} t={t} onOpen={() => { setSelected(d); window.scrollTo(0, 0) }} />
                ))}
              </section>
            )}

            <section className="mt-12">
              <h3 className="text-2xl font-extrabold">{t.how}</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {t.steps.map((s, i) => (
                  <div key={s} className="rounded-3xl bg-white p-6 shadow-sm">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e3f2ea] text-xl font-extrabold text-[#0f7a5c]">{i + 1}</span>
                    <p className="mt-3 text-lg font-bold">{s}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-10 flex flex-col items-start gap-4 rounded-3xl bg-[#10231b] px-6 py-8 text-white lg:flex-row lg:items-center lg:px-12">
              <div className="flex-1">
                <h3 className="text-2xl font-extrabold lg:text-3xl">{t.partner}</h3>
                <p className="mt-2 text-lg text-white/80">{t.partnerSub}</p>
              </div>
              <a href={`https://wa.me/?text=${encodeURIComponent('Assalam-o-Alaikum, main apna clinic Dir Sahulat (Sahulat) par list karna chahta hoon.')}`} target="_blank" rel="noreferrer"
                className="flex min-h-[56px] items-center gap-2 rounded-full bg-[#f4c542] px-7 text-lg font-extrabold text-[#10231b]">
                <BadgeCheck size={22} /> {t.join}
              </a>
            </section>

            <p className="mt-8 text-base text-[#5b6f66]">{t.sample} <span className="opacity-60">(Design v11 — Marketplace)</span></p>
          </>
        )}
      </main>

      <footer className="bg-[#0b3d2e] text-emerald-50">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 lg:px-8">
          <div>
            <p className="text-xl font-extrabold">Dir Sahulat دیر سہولت</p>
            <p className="mt-2 text-emerald-100/80">{t.tagline}. Lower Dir • Upper Dir — jald poora Pakistan.</p>
          </div>
          <div>
            <p className="font-extrabold">{t.cats.doctors}</p>
            <p className="mt-2 text-emerald-100/80">{SPECIALTIES.slice(1).join(' • ')}</p>
          </div>
          <div>
            <p className="font-extrabold">Cities</p>
            <p className="mt-2 text-emerald-100/80">{CITIES.join(' • ')}</p>
            <p className="mt-3 text-emerald-100/80">پښتو | اردو | EN</p>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-sm text-emerald-100/70">© 2026 Sahulat — Har sahulat, ek jagah.</div>
      </footer>
    </div>
  )
}

function DoctorCard({ d, t, onOpen }) {
  const fresh = d.updatedDay === todayKey()
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-[#e2ece6] transition hover:shadow-md">
      <button onClick={onOpen} className="flex flex-1 flex-col p-5 text-left">
        <span className="flex items-start justify-between gap-2">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e0f2f2] text-3xl" aria-hidden>🩺</span>
          <span className={`rounded-full px-3 py-1 text-sm font-extrabold ${statusStyle[d.todayStatus] || statusStyle.available}`}>{t.status[d.todayStatus] || d.todayStatus}</span>
        </span>
        <span className="mt-3 text-lg font-extrabold leading-snug">{d.name}</span>
        <span className="mt-1 flex items-center gap-1.5 text-base text-[#5b6f66]"><MapPin size={16} /> {d.hospital}</span>
        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-[#33463c]">
          <span className="font-bold text-[#0f7a5c]">{d.specialty}</span>
          <span className="flex items-center gap-1"><CalendarDays size={16} /> {d.days}</span>
          <span className="flex items-center gap-1"><Clock size={16} /> {d.timing}</span>
        </span>
        <span className="mt-2 flex items-center gap-1 text-base"><Star size={16} className="fill-[#f4c542] text-[#f4c542]" /> <b>{d.rating || '—'}</b>{d.fee ? <span className="text-[#5b6f66]">• {t.fee} Rs {d.fee}</span> : null}</span>
        <span className="mt-2 text-sm text-[#5b6f66]">{fresh ? `✔ ${t.verified} • ${t.updated} ${new Date(d.updatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : t.noUpdate}</span>
      </button>
      <div className="flex gap-2 border-t border-[#eef3f0] p-3">
        <a href={`https://wa.me/?text=${encodeURIComponent(`Assalam-o-Alaikum, mujhe ${d.name} (${d.hospital}) ka token chahiye. Aaj ki timing: ${d.timing}`)}`} target="_blank" rel="noreferrer"
          className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#147a5a] text-base font-extrabold text-white">
          <MessageCircle size={20} /> {t.token}
        </a>
        <a href={`https://wa.me/?text=${encodeURIComponent(`${d.name} — ${d.hospital}, ${d.days} ${d.timing}. Aaj: ${t.status[d.todayStatus]}. Dir Sahulat par dekhein.`)}`} target="_blank" rel="noreferrer" aria-label={t.share}
          className="flex min-h-[52px] w-14 items-center justify-center rounded-2xl bg-[#e3f2ea] text-[#0b3d2e]">
          <Share2 size={20} />
        </a>
      </div>
    </article>
  )
}

function DoctorDetail({ d, t, auth, onBack, onUpdate }) {
  const fresh = d.updatedDay === todayKey()
  return (
    <div className="mx-auto mt-5 max-w-3xl">
      <button onClick={onBack} className="flex min-h-[52px] items-center gap-2 rounded-2xl bg-white px-4 text-lg font-bold shadow-sm"><ArrowLeft size={22} /> {t.back}</button>
      <article className="mt-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#e2ece6] lg:p-10">
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#e0f2f2] text-5xl" aria-hidden>🩺</span>
          <span className={`rounded-full px-4 py-1.5 text-base font-extrabold ${statusStyle[d.todayStatus]}`}>{t.status[d.todayStatus]}</span>
        </div>
        <h2 className="mt-4 text-3xl font-extrabold leading-tight">{d.name}</h2>
        <p className="mt-2 flex items-center gap-2 text-lg text-[#5b6f66]"><MapPin size={20} /> {d.hospital}</p>
        <div className="mt-5 grid gap-3 text-lg sm:grid-cols-2">
          <p className="rounded-2xl bg-[#f4f7f5] p-4"><b>{d.specialty}</b></p>
          <p className="flex items-center gap-2 rounded-2xl bg-[#f4f7f5] p-4"><CalendarDays size={20} /> {d.days}</p>
          <p className="flex items-center gap-2 rounded-2xl bg-[#f4f7f5] p-4"><Clock size={20} /> {d.timing}</p>
          <p className="flex items-center gap-2 rounded-2xl bg-[#f4f7f5] p-4"><Star size={20} className="fill-[#f4c542] text-[#f4c542]" /> <b>{d.rating || '—'}</b>{d.fee ? ` • ${t.fee} Rs ${d.fee}` : ''}</p>
        </div>
        <p className="mt-4 text-base text-[#5b6f66]">{fresh ? `✔ ${t.verified} • ${t.updated} ${new Date(d.updatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : t.noUpdate}</p>
        {canUpdate(auth, 'doctors') && (
          <div className="mt-6 rounded-2xl bg-[#0b3d2e] p-4 text-white">
            <p className="mb-3 text-lg font-extrabold">{t.setStatus}</p>
            <div className="grid grid-cols-2 gap-2">
              {['available', 'rush', 'leave', 'closed'].map((s) => (
                <button key={s} onClick={() => onUpdate(d.id, s)} className={`min-h-[56px] rounded-2xl text-base font-extrabold ${d.todayStatus === s ? 'bg-[#f4c542] text-[#10231b]' : 'bg-white/15 text-white'}`}>{t.status[s]}</button>
              ))}
            </div>
          </div>
        )}
        <a href={`https://wa.me/?text=${encodeURIComponent(`Assalam-o-Alaikum, mujhe ${d.name} (${d.hospital}) ka token chahiye. Aaj ki timing: ${d.timing}`)}`} target="_blank" rel="noreferrer"
          className="mt-6 flex min-h-[64px] items-center justify-center gap-2 rounded-2xl bg-[#147a5a] text-xl font-extrabold text-white">
          <MessageCircle size={24} /> {t.token}
        </a>
      </article>
    </div>
  )
}

function AuthBox({ t, auth, saveAuth }) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  if (auth) return (
    <span className="flex items-center gap-2 rounded-full bg-[#0b3d2e] py-1.5 pl-4 pr-1.5 text-sm font-bold text-white">
      🔑 {t.authOn} ({auth})
      <button onClick={() => saveAuth(null)} className="min-h-[40px] rounded-full bg-white/20 px-3">{t.authOff}</button>
    </span>
  )
  return (
    <span className="relative">
      <button onClick={() => setOpen(!open)} className="min-h-[48px] rounded-full border-2 border-dashed border-[#116149] px-4 text-base font-bold text-[#116149]">🔑 {t.authLogin}</button>
      {open && (
        <span className="absolute right-0 z-30 mt-2 block w-72 rounded-2xl bg-white p-3 shadow-xl ring-1 ring-[#e2ece6]">
          <span className="flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={t.authCode} autoComplete="off" className="min-h-[52px] w-full rounded-xl border border-[#dbe7e0] px-3 text-base outline-none" />
            <button onClick={() => { const s = scopeForCode(code); if (s) { saveAuth(s); setOpen(false); setErr('') } else setErr(t.wrong) }} className="min-h-[52px] shrink-0 rounded-xl bg-[#147a5a] px-4 font-extrabold text-white">OK</button>
          </span>
          {err && <span className="mt-2 block text-base font-bold text-[#c0392b]">{err}</span>}
        </span>
      )}
    </span>
  )
}
