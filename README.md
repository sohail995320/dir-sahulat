# Sahulat سہولت — Har sahulat, ek jagah

A live bilingual (Urdu/English) service platform for Dir, Khyber Pakhtunkhwa, Pakistan — starting with doctors and clinics, designed for everyday non-technical users.

**Live site:** https://sohail995320.github.io/sahulat/

## What it does
- **Patients (no login):** search a doctor by name, book an appointment with day/time slots, receive a token, track it in My Appointments, and confirm via WhatsApp to the clinic.
- **Clinics (authorised login):** self-register with a full official form, get admin approval, then use a dashboard for live availability status, appointment confirm/cancel, WhatsApp contact, and token assignment including walk-ins.
- **Trust model:** live status for offices/doctors comes only from authorised people; public reports are limited to roads and mobile network, decided by majority.
- **Design:** Urdu-first with English toggle, huge labelled tiles, tap-to-select instead of typing, large readable text, traffic-light statuses paired with words.

## Tech
JavaScript · Firebase (Firestore, Authentication) · GitHub Pages · responsive mobile-first PWA design

## Run locally
```bash
npm install
npm run dev      # develop
npm run build    # production build
```

## Note
Seeded doctor entries are sample data used while onboarding the first real clinics; they are not verified listings.
