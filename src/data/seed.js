// Seeded fallback data. IMPORTANT: statuses/doctors below are SAMPLE seed data
// so every screen works out of the box. Replace with verified local reports
// (via Firestore) before promoting the app publicly. Fees/fares are approximate.

export const PLACES = [
  { id: 'nadra-timergara', name: 'NADRA Timergara', area: 'Timergara, Lower Dir', category: 'office', currentStatus: 'open', minutesAgo: 15, confirmCount: 3, verified: true },
  { id: 'nadra-chakdara', name: 'NADRA Chakdara', area: 'Chakdara, Lower Dir', category: 'office', currentStatus: 'rush', minutesAgo: 40, confirmCount: 2, verified: false },
  { id: 'dc-office', name: 'DC Office Dir Lower', area: 'Timergara', category: 'office', currentStatus: 'open', minutesAgo: 25, confirmCount: 4, verified: true },
  { id: 'dhq-timergara', name: 'DHQ Hospital Timergara', area: 'Timergara', category: 'hospital', currentStatus: 'open', minutesAgo: 10, confirmCount: 5, verified: true },
  { id: 'uom', name: 'University of Malakand (UoM)', area: 'Chakdara', category: 'office', currentStatus: 'open', minutesAgo: 60, confirmCount: 1, verified: false },
  { id: 'post-office', name: 'Post Office Timergara', area: 'Main Bazaar, Timergara', category: 'office', currentStatus: 'closed', minutesAgo: 90, confirmCount: 2, verified: false },
  { id: 'bank-timergara', name: 'Banks — Timergara Bazaar', area: 'Timergara', category: 'bank', currentStatus: 'netdown', minutesAgo: 20, confirmCount: 3, verified: false },
  { id: 'nadra-dir-khas', name: 'NADRA Dir Khas', area: 'Dir Khas, Upper Dir', category: 'office', currentStatus: 'open', minutesAgo: 50, confirmCount: 2, verified: false },
]

export const GUIDES = [
  {
    id: 'domicile', icon: '🏠', title: 'Domicile Certificate', ps: 'ډومیسایل', fee: 'Takreeban Rs 200–500 (office se confirm karein)', audio: 'domicile.mp3',
    speak: 'Domicile ke liye pehle apna CNIC ya B-Form, walid ka CNIC, aur ghar ke kagazat tayyar karein. Phir tehsil ya DC office jayein, form bharein, fee jama karein, aur raseed sambhal kar rakhein.',
    steps: ['1. Kaagaz ghar se tayyar karein (neeche tick karein)', '2. Tehsil / DC Office Timergara ya Dir Khas jayein', '3. Form bharein + fee jama karein', '4. Raseed lein — date par certificate milega'],
    docs: ['Apna CNIC / B-Form (copy + asal)', 'Walid ka CNIC copy', 'Ghar / zameen ka saboot (bijli bill ya fard)', '2 tasaveer (photos)', 'School certificate (agar hai)'],
  },
  {
    id: 'cnic', icon: '🪪', title: 'CNIC / Smart Card', ps: 'شناختي کارډ', fee: 'Normal takreeban Rs 750, urgent zyada (NADRA se confirm karein)', audio: 'cnic.mp3',
    speak: 'CNIC ke liye NADRA centre jayein. B-Form ya purana CNIC, walid ya shohar ka CNIC, aur nikah nama agar shadi shuda hain, saath le jayein. Token lein, photo aur ungliyon ke nishan dein, fee jama karein.',
    steps: ['1. Qareebi NADRA (Timergara / Chakdara / Dir Khas) jayein', '2. Token lein, apni baari ka intezar karein', '3. Photo + fingerprint + dastakhat', '4. Fee jama karein, raseed par date dekhein'],
    docs: ['B-Form ya purana CNIC (asal)', 'Walid / shohar ka CNIC copy', 'Nikah nama (shadi shuda ke liye)', 'Bijli bill / pata ka saboot'],
  },
  {
    id: 'bform', icon: '👶', title: 'B-Form / FRC', ps: 'بې فارم', fee: 'Takreeban Rs 50–200 (NADRA se confirm karein)', audio: 'bform.mp3',
    speak: 'B-Form ke liye maa baap dono ke CNIC aur bachay ka birth certificate le kar NADRA jayein. Form bharein aur fee jama karein.',
    steps: ['1. Pehle Birth Certificate banwayein (Union Council)', '2. Maa + Baap CNIC le kar NADRA jayein', '3. Form + fee, raseed lein'],
    docs: ['Maa ka CNIC', 'Baap ka CNIC', 'Bachay ka Birth Certificate', 'Nikah nama copy'],
  },
  {
    id: 'license', icon: '🚗', title: 'Driving License', ps: 'ډرایونګ لایسنس', fee: 'Learner + license fee alag (traffic office se confirm karein)', audio: 'license.mp3',
    speak: 'Pehle learner permit banwayein. Phir muqarrara muddat ke baad driving test dein. CNIC, tasaveer aur medical certificate saath rakhein.',
    steps: ['1. Learner permit — traffic police office', '2. Muddat poori honay par test ki date lein', '3. Driving test + nishanaat ka test', '4. Pass honay par license fee jama karein'],
    docs: ['CNIC copy + asal', '2 tasaveer', 'Medical / blood group certificate', 'Learner permit (test ke waqt)'],
  },
  {
    id: 'birth', icon: '📜', title: 'Birth Certificate', ps: 'د زیږون سند', fee: 'Takreeban Rs 100–300 (Union Council se confirm karein)', audio: 'birth.mp3',
    speak: 'Birth certificate apni Union Council se banta hai. Maa baap ke CNIC aur hospital ki parchi le jayein.',
    steps: ['1. Apni Union Council jayein', '2. Form bharein, kaagaz dikhayein', '3. Fee jama karein, certificate lein'],
    docs: ['Maa + Baap CNIC copy', 'Hospital discharge parchi (agar hai)', 'Nikah nama copy'],
  },
]

// Sample roster structure only — replace names/status with the verified DHQ/clinic roster.
export const DOCTORS = [
  { id: 'd1', name: 'Medical OPD — Doctor on Duty', specialty: 'Medical', hospital: 'DHQ Hospital Timergara', days: 'Mon–Sat', timing: '8am – 2pm', todayStatus: 'available' },
  { id: 'd2', name: 'Surgical OPD — Doctor on Duty', specialty: 'Surgery', hospital: 'DHQ Hospital Timergara', days: 'Mon, Wed, Fri', timing: '8am – 2pm', todayStatus: 'available' },
  { id: 'd3', name: 'Children OPD — Doctor on Duty', specialty: 'Children', hospital: 'DHQ Hospital Timergara', days: 'Mon–Sat', timing: '8am – 2pm', todayStatus: 'rush' },
  { id: 'd4', name: 'Gyne OPD — Doctor on Duty', specialty: 'Gyne', hospital: 'DHQ Hospital Timergara', days: 'Tue, Thu, Sat', timing: '8am – 2pm', todayStatus: 'leave' },
  { id: 'd5', name: 'Eye OPD — Doctor on Duty', specialty: 'Eye', hospital: 'DHQ Hospital Timergara', days: 'Mon, Thu', timing: '8am – 2pm', todayStatus: 'available' },
  { id: 'd6', name: 'Dental OPD — Doctor on Duty', specialty: 'Dental', hospital: 'DHQ Hospital Timergara', days: 'Mon–Fri', timing: '8am – 2pm', todayStatus: 'closed' },
  { id: 'd7', name: 'Medical Clinic — Balambat', specialty: 'Medical', hospital: 'Balambat Chowk (private clinic)', days: 'Daily', timing: '4pm – 9pm', todayStatus: 'available' },
  { id: 'd8', name: 'Children Clinic — Chakdara', specialty: 'Children', hospital: 'Chakdara Bazaar (private clinic)', days: 'Mon–Sat', timing: '5pm – 10pm', todayStatus: 'available' },
]

export const ROUTES = [
  { id: 'r1', name: 'Timergara ↔ Chakdara', status: 'clear', note: 'Sample report — safar se pehle confirm karein' },
  { id: 'r2', name: 'Timergara ↔ Dir Upper (Dir Khas)', status: 'jam', note: 'Sample report — bheed ho sakti hai' },
  { id: 'r3', name: 'Lowari Tunnel', status: 'clear', note: 'Sample report — mausam check karein' },
]

export const NETWORKS = [
  { area: 'Timergara', telenor: 'working', jazz: 'working', zong: 'weak', ufone: 'weak' },
  { area: 'Balambat', telenor: 'working', jazz: 'weak', zong: 'weak', ufone: 'down' },
  { area: 'Chakdara', telenor: 'working', jazz: 'working', zong: 'working', ufone: 'weak' },
  { area: 'Dir Khas', telenor: 'weak', jazz: 'working', zong: 'down', ufone: 'weak' },
]

export const PESCO = [
  { feeder: 'Timergara City Feeder', status: 'on', note: 'Light hai (sample)' },
  { feeder: 'Balambat Feeder', status: 'scheduled', note: 'Scheduled off ho sakta hai (sample)' },
  { feeder: 'Chakdara Feeder', status: 'off', note: 'Band hai (sample)' },
  { feeder: 'Dir Khas Feeder', status: 'on', note: 'Light hai (sample)' },
]

export const EMERGENCY = [
  { label: 'Rescue 1122', sub: 'Dir Lower / Upper — Ambulance + Rescue', tel: '1122', icon: '🚑' },
  { label: 'Police 15', sub: 'Police Control', tel: '15', icon: '👮' },
  { label: 'Edhi 115', sub: 'Edhi Ambulance', tel: '115', icon: '🚑' },
  { label: 'DHQ Emergency', sub: '1122 par call karein — DHQ Timergara pohchayenge', tel: '1122', icon: '🏥' },
]

export const STORES = [
  { name: 'Medical Store — DHQ Gate 1 ke paas', note: 'Raat ko khula (sample — confirm karein)', landmark: 'Near DHQ Gate 1, Timergara' },
  { name: 'Medical Store — Balambat Chowk', note: 'Sunday khula (sample — confirm karein)', landmark: 'Balambat Chowk' },
  { name: 'Diagnostic Lab — Timergara Bazaar', note: 'Blood test waghera (sample)', landmark: 'Main Bazaar, Timergara' },
]

export const TRANSPORT = [
  { route: 'Timergara ↔ Chakdara', time: 'Subah se shaam, har 30 min (approx)', fare: 'Takreeban Rs 150–250' },
  { route: 'Timergara ↔ Peshawar', time: 'Subah 6am se (approx)', fare: 'Takreeban Rs 800–1,200' },
  { route: 'Timergara ↔ Islamabad', time: 'Subah / raat coach (approx)', fare: 'Takreeban Rs 1,500–2,500' },
  { route: 'Timergara ↔ Dir Khas', time: 'Din bhar (approx)', fare: 'Takreeban Rs 300–500' },
]
