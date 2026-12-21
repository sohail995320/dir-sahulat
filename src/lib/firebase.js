// Firebase Firestore — optional live backend.
// If env vars are missing, the app runs 100% on seeded local data (fallback mode).
// Collections: places, statusReports, doctors  (see README + firestore.rules)

const cfg = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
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
