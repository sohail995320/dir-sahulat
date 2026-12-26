// Firebase Firestore — optional live backend.
// If env vars are missing, the app runs 100% on seeded local data (fallback mode).
// Collections: places, statusReports, doctors  (see README + firestore.rules)

// Public web config for project sahulat-30000 (created 2026-12-25).
// This identifies the project; security is enforced by Firestore rules.
const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCLW0EOqbDiPDc99AVXH_qyACfdpGT0Vlo',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'sahulat-30000.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'sahulat-30000',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'sahulat-30000.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '282515888892',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:282515888892:web:63a10af962a74e348d5579',
}

export const firebaseConfigured = Boolean(cfg.apiKey && cfg.projectId)

let dbPromise = null
async function getDb() {
  if (!firebaseConfigured) return null
  if (!dbPromise) {
    dbPromise = (async () => {
      const { initializeApp } = await import('firebase/app')
      const { getFirestore } = await import('firebase/firestore')
      return getFirestore(initializeApp(cfg))
    })()
  }
  return dbPromise
}

/** Live places/doctors if configured; returns null in fallback mode. */
export async function fetchLive(collectionName) {
  const db = await getDb()
  if (!db || !navigator.onLine) return null
  try {
    const { collection, getDocs } = await import('firebase/firestore')
    const snap = await getDocs(collection(db, collectionName))
    if (snap.empty) return null
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  } catch { return null }
}

/** Crowd report. Silently no-ops offline / unconfigured (local update still applies). */
export async function submitReport(placeId, status) {
  const db = await getDb()
  if (!db || !navigator.onLine) return false
  try {
    const { collection, addDoc, doc, updateDoc, increment, serverTimestamp } = await import('firebase/firestore')
    await addDoc(collection(db, 'statusReports'), {
      placeId, status, note: '', networkStatus: navigator.onLine ? 'online' : 'offline',
      createdAt: serverTimestamp(), isVerified: false,
    })
    await updateDoc(doc(db, 'places', placeId), {
      currentStatus: status, lastUpdated: serverTimestamp(), confirmCount: increment(1),
    }).catch(() => {})
    return true
  } catch { return false }
}


/** Appointment booking -> Firestore (create-only by rules). Returns true if saved live. */
export async function submitAppointment(a) {
  const db = await getDb()
  if (!db || !navigator.onLine) return false
  try {
    const { collection, addDoc, serverTimestamp } = await import('firebase/firestore')
    const ref = await addDoc(collection(db, 'appointments'), {
      token: a.token, doctorId: a.doctorId, doctor: a.doctor, hospital: a.hospital,
      specialty: a.specialty || '', name: a.name, phone: a.phone, date: a.date,
      dateLabel: a.dateLabel, slot: a.slot, reason: a.reason || '',
      status: 'pending', createdAt: serverTimestamp(),
    })
    return ref.id
  } catch { return false }
}
export async function fetchAppointment(id) {
  const db = await getDb(); if (!db || !id) return null
  try { const { doc, getDoc } = await import('firebase/firestore'); const snap = await getDoc(doc(db, 'appointments', id)); return snap.exists() ? { id: snap.id, ...snap.data() } : null } catch { return null }
}

let authPromise = null
async function getAuthSvc() {
  const db = await getDb(); if (!db) return null
  if (!authPromise) authPromise = (async () => {
    const { getApp } = await import('firebase/app')
    const { getAuth } = await import('firebase/auth')
    return getAuth(getApp())
  })()
  return authPromise
}
export async function clinicSignIn(email, password) {
  const auth = await getAuthSvc(); if (!auth) throw new Error('no-firebase')
  const { signInWithEmailAndPassword } = await import('firebase/auth')
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return cred.user
}
export async function clinicSignUp(email, password) {
  const auth = await getAuthSvc(); if (!auth) throw new Error('no-firebase')
  const { createUserWithEmailAndPassword } = await import('firebase/auth')
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  return cred.user
}
export async function clinicSignOut() {
  const auth = await getAuthSvc(); if (!auth) return
  const { signOut } = await import('firebase/auth'); await signOut(auth)
}
export async function onClinicUser(cb) {
  const auth = await getAuthSvc(); if (!auth) { cb(null); return () => {} }
  const { onAuthStateChanged } = await import('firebase/auth')
  return onAuthStateChanged(auth, cb)
}
export async function fetchClinicProfile(uid) {
  const db = await getDb(); if (!db) return null
  try {
    const { doc, getDoc } = await import('firebase/firestore')
    const snap = await getDoc(doc(db, 'clinicUsers', uid))
    return snap.exists() ? snap.data() : null
  } catch { return null }
}
export async function updateDoctorStatusLive(id, status) {
  const db = await getDb(); if (!db) return false
  try {
    const { doc, updateDoc } = await import('firebase/firestore')
    await updateDoc(doc(db, 'doctors', id), { todayStatus: status, updatedAt: new Date().toISOString(), updatedDay: (()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`})() })
    return true
  } catch { return false }
}
export async function fetchClinicAppointments(doctorId) {
  const db = await getDb(); if (!db) return []
  try {
    const { collection, query, where, getDocs } = await import('firebase/firestore')
    const snap = await getDocs(query(collection(db, 'appointments'), where('doctorId', '==', doctorId)))
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a,b) => String(a.date+a.slot).localeCompare(String(b.date+b.slot)))
  } catch { return [] }
}
export async function setAppointmentStatus(id, status) {
  const db = await getDb(); if (!db) return false
  try {
    const { doc, updateDoc } = await import('firebase/firestore')
    await updateDoc(doc(db, 'appointments', id), { status }); return true
  } catch { return false }
}

export async function submitClinicRegistration(r) {
  const db = await getDb(); if (!db) return false
  try {
    const { collection, addDoc, serverTimestamp } = await import('firebase/firestore')
    await addDoc(collection(db, 'clinicRegistrations'), { ...r, status: 'pending', createdAt: serverTimestamp() })
    return true
  } catch { return false }
}

export async function setAppointmentToken(id, token) {
  const db = await getDb(); if (!db) return false
  try { const { doc, updateDoc } = await import('firebase/firestore'); await updateDoc(doc(db, 'appointments', id), { token }); return true } catch { return false }
}
export async function clinicResetPassword(email) {
  const auth = await getAuthSvc(); if (!auth) return false
  try { const { sendPasswordResetEmail } = await import('firebase/auth'); await sendPasswordResetEmail(auth, email); return true } catch { return false }
}
export async function fetchRegistrations() {
  const db = await getDb(); if (!db) return []
  try { const { collection, getDocs } = await import('firebase/firestore'); const s = await getDocs(collection(db, 'clinicRegistrations')); return s.docs.map(d => ({ id: d.id, ...d.data() })) } catch { return [] }
}
export async function approveRegistration(r) {
  const db = await getDb(); if (!db) return false
  try {
    const { collection, addDoc, doc, setDoc, updateDoc } = await import('firebase/firestore')
    const ref = await addDoc(collection(db, 'doctors'), { name: r.doctorName.startsWith('Dr') ? r.doctorName : 'Dr. ' + r.doctorName, specialty: r.specialty, hospital: `${r.clinicName}, ${r.address}, ${r.city}`, days: r.days, timing: r.timing, fee: Number(r.fee) || 0, todayStatus: 'available', updatedDay: (()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`})(), whatsapp: r.whatsapp, city: r.city })
    await setDoc(doc(db, 'clinicUsers', r.uid), { doctorId: ref.id, clinicName: r.clinicName, role: 'clinic' })
    await updateDoc(doc(db, 'clinicRegistrations', r.id), { status: 'approved' })
    return true
  } catch { return false }
}
export async function rejectRegistration(id) {
  const db = await getDb(); if (!db) return false
  try { const { doc, updateDoc } = await import('firebase/firestore'); await updateDoc(doc(db, 'clinicRegistrations', id), { status: 'rejected' }); return true } catch { return false }
}
export async function deleteDoctor(id) {
  const db = await getDb(); if (!db) return false
  try { const { doc, deleteDoc } = await import('firebase/firestore'); await deleteDoc(doc(db, 'doctors', id)); return true } catch { return false }
}
export async function requestTeamJoin(uid, email, doctorId, doctorName) {
  const db = await getDb(); if (!db) return false
  try { const { collection, addDoc, serverTimestamp } = await import('firebase/firestore')
    await addDoc(collection(db, 'teamRequests'), { uid, email, doctorId, doctorName, status: 'pending', createdAt: serverTimestamp() }); return true } catch { return false }
}
export async function fetchTeamRequests(doctorId) {
  const db = await getDb(); if (!db) return []
  try { const { collection, query, where, getDocs } = await import('firebase/firestore')
    const snap = await getDocs(query(collection(db, 'teamRequests'), where('doctorId', '==', doctorId)))
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })) } catch { return [] }
}
export async function approveTeamRequest(req, clinicName) {
  const db = await getDb(); if (!db) return false
  try { const { doc, setDoc, updateDoc } = await import('firebase/firestore')
    await setDoc(doc(db, 'clinicUsers', req.uid), { doctorId: req.doctorId, clinicName: clinicName || req.doctorName, role: 'manager' })
    await updateDoc(doc(db, 'teamRequests', req.id), { status: 'approved' }); return true } catch { return false }
}
export async function rejectTeamRequest(id) {
  const db = await getDb(); if (!db) return false
  try { const { doc, updateDoc } = await import('firebase/firestore')
    await updateDoc(doc(db, 'teamRequests', id), { status: 'rejected' }); return true } catch { return false }
}
export async function saveTokenSettings(doctorId, prefix, next) {
  const db = await getDb(); if (!db) return false
  try { const { doc, updateDoc } = await import('firebase/firestore')
    await updateDoc(doc(db, 'doctors', doctorId), { tokenPrefix: prefix, tokenNext: next }); return true } catch { return false }
}
