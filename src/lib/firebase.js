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
    await addDoc(collection(db, 'appointments'), {
      token: a.token, doctorId: a.doctorId, doctor: a.doctor, hospital: a.hospital,
      specialty: a.specialty || '', name: a.name, phone: a.phone, date: a.date,
      dateLabel: a.dateLabel, slot: a.slot, reason: a.reason || '',
      status: 'pending', createdAt: serverTimestamp(),
    })
    return true
  } catch { return false }
}
