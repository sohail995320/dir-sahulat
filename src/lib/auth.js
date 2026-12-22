// Authorised reporter codes (trust system, decided 2026-12-22).
// Doctor updates: authorised only. Offices: authorised change status,
// public can only confirm/dispute. Roads: public majority votes.
// IMPORTANT: these client-side codes are for the pre-Firebase phase.
// When Firebase is connected, enforcement moves to Firebase Auth custom
// claims + Firestore rules, and codes are rotated. Change codes before
// giving them to real authorised people; never publish them in the app UI.
export const AUTH_CODES = {
  'DIR-ADMIN-2026': 'admin',
  'DIR-OFFICE-2026': 'offices',
  'DIR-DOCTOR-2026': 'doctors',
}
export const scopeForCode = (code) => AUTH_CODES[(code || '').trim().toUpperCase()] || null
export const canUpdate = (auth, area) => auth === 'admin' || auth === area
