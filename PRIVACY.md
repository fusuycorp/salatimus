# Salatimus: Manifesto & Absolute Privacy Pledge

*Bismillāhirraḥmānirraḥīm*

> **"Your worship is sacred. Technology should elevate your spiritual presence, not exploit your attention or commodify your private moments of devotion."**

---

## 🛡️ The Salatimus Covenant: 4 Inviolable Pillars

### 1. Free Forever (*Waqf / Fī Sabīlillāh*)
Salatimus is free for all humanity, everywhere, forever. 
- There are **no subscriptions**, **no paywalls**, **no in-app purchases**, and **no locked features**.
- Every calculation authority, the complete Holy Quran, the Qibla compass, the digital Tasbih, and upcoming features are 100% accessible to every user without restriction.

### 2. Zero Advertisements (*Bebas Iklan / Sıfır Reklam*)
- Salatimus will **never show advertisements**.
- No banner ads, no pop-up overlays, no interstitial video ads, and no commercial sponsorships.
- Your time of prayer, contemplation, and Quran recitation remains pure and undisturbed.

### 3. Zero Data Collection & Zero Tracking
- **Zero Telemetry**: We do not collect your name, email, phone number, IP address, device identifier, or usage habits.
- **Local-Only GPS**: When you use the GPS locate button or select a city, your coordinates are processed **exclusively on your device** via local mathematical formulas. Your geographic location is never transmitted to any external server, database, or third-party analytics provider.
- **No Third-Party Trackers**: Salatimus contains zero Google Analytics, zero Meta Pixel, zero marketing cookies, and zero advertising SDKs.
- **Local Storage**: Your preferences, selected city, prayer method, and Tasbih counts are stored strictly inside your own device's browser `localStorage`.

### 4. Offline-First Architecture
- Salatimus is built to function completely offline.
- Prayer calculations, Qibla compass trigonometry, and Quran text are executed on-device using pure algorithms. Once loaded, you can disconnect from the internet entirely and the app will continue to provide accurate prayer schedules — the two exceptions below (audio recitation, and the optional mosque finder) are the only features that need a live connection.

---

## 🌐 Third-Party Network Exceptions

The Covenant above governs data *collection* — Salatimus itself never phones home. Two optional features do make direct, on-demand network requests to a named third party, and neither ever includes your GPS coordinates:

| Feature | Destination | What it sends | When |
| :--- | :--- | :--- | :--- |
| **Quran ayah audio playback** | `everyayah.com` | The requested reciter/surah/ayah (and, inherent to any HTTP request, your IP address) | Only when you tap Play on a verse |
| **"Nearby Mosques" link-out** | `google.com/maps` | Your resolved city and country **name** — never raw GPS coordinates | Only when you tap the Nearby Mosques button |

Everything else — prayer time math, Qibla bearing, the Hijri calendar, Tasbih, and the bundled Quran text — runs fully on-device with no network access at all.

---

## 📜 Privacy Policy Summary

| Data Category | Collected? | Stored Where? | Shared with Anyone? |
| :--- | :---: | :--- | :---: |
| **GPS / Location Data** | ❌ No | Processed in-memory locally on your device only | ❌ Never |
| **Personal Identifiers** | ❌ No | None requested or collected | ❌ Never |
| **Quran Reading Habits** | ❌ No | None tracked | ❌ Never |
| **Tasbih & Dhikr Counts**| ❌ No | Saved locally in your device's browser storage | ❌ Never |
| **Usage Analytics** | ❌ No | Zero analytics trackers installed | ❌ Never |

---

## 🌍 Inquiries
For questions regarding the architectural privacy design of Salatimus:
- **Repository**: [github.com/fusuycorp/salatimus](https://github.com/fusuycorp/salatimus)
- **Organization**: Fusuy Corp
