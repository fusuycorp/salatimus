# 🌙 Salatimus

> **Clean, Luxury & Zero-Knowledge Islamic Companion**  
> *Namaz Vakitleri, Hicri Takvim, Kur'an-ı Kerim ve İbadet Rehberi*

[![License: MIT](https://img.shields.io/badge/License-MIT-gold.svg)](https://opensource.org/licenses/MIT)
[![Privacy: Zero-Knowledge](https://img.shields.io/badge/Privacy-100%25%20On--Device-emerald.svg)](PRIVACY.md)
[![TypeScript: Strict](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
[![Turborepo](https://img.shields.io/badge/Turborepo-Monorepo-rose.svg)](https://turbo.build/)

---

## 🏛️ Core Manifesto: Waqf Fī Sabīlillāh

Salatimus is built as a non-commercial, open-source spiritual gift (*Waqf*) to the global Muslim Ummah:

1. **100% Free Forever**: No subscriptions, no locked tiers, no in-app purchases.
2. **Zero Advertisements Ever**: No banners, no popups, no sponsored placements.
3. **Zero Data Collection (Zero-Knowledge Trust)**: No analytics beacons, no telemetry, no tracking SDKs. Coordinates and religious counters remain 100% on the user's device.
4. **Offline-First Autonomy**: Core mathematical algorithms, Hijri conversions, and scripture run locally without requiring backend servers.
5. **Solid Matte Luxury Aesthetics**: Designed with obsidian canvas (`#06080e`), Damascus Rose, Celestial Gold, and Lunar Platinum accents.

---

## 🌟 Features

### 1. Primary Pillars
* **⏱️ Namaz Vakitleri (*Auqāt aṣ-Ṣalāt*)**:
  * Precision calculation for Diyanet (Turkey), JAKIM (Malaysia), Kemenag (Indonesia with 2-minute *ihtiyat* buffer), MWL, Karachi (Hanafi Asr), and Umm al-Qura.
  * Karahah (prohibited) periods: *İşrak* (Sunrise $+45\text{m}$), *İstiva* (Zenith $-45\text{m}$), and *Ghurub* (Sunset $-45\text{m}$).
  * Exact next-day astronomical transit for *Tahajjud* (Last Third of the Night).
  * High-Latitude Polar Fallback for Scandinavian summer twilight.
* **🌙 Hicri Takvim & Dini Günler (*At-Taqwīm al-Hijrī*)**:
  * Tabular Julian Day to Hijri conversion ($1\text{ Muharram } 1\text{ AH} = \text{JD } 1948439.5$).
  * Dynamic calculation of the 10 Sacred Holy Days (*Kandiller ve Bayramlar*).

### 2. İbadet & Maneviyat Rehberi (*Spiritual Companion Suite*)
* **📖 Kur'an-ı Kerim (*114 Surahs / 6,236 Ayahs*)**:
  * Medina *Rasm al-'Uthmani* Arabic text.
  * Verified translations in Turkish (Diyanet), Indonesian (Kemenag), Malay (JAKIM), and English (Sahih International).
  * Continuous verse-by-verse audio playback via EveryAyah 128kbps streaming CDN.
  * 3 typography scales (`A`, `A+`, `A++`) and 1-tap verse copy.
* **🧭 Kıble Pusulası (*Istiqbāl al-Qiblah*)**:
  * Great Circle forward azimuth geodesics to the Holy Kaaba ($21.422487^\circ\text{ N}, 39.826206^\circ\text{ E}$).
  * Exponential Moving Average (EMA) and `requestAnimationFrame` 60fps sensor needle smoothing.
  * iOS 13+ WebKit permission handling.
* **🛡️ Sabah & Akşam Duaları (*Hisn al-Muslim*)**:
  * Authentic supplications from *Sahih al-Bukhari*, *Sahih Muslim*, and canonical collections.
  * Smart morning/evening time switcher with repetition tap counter.
* **📊 Kaza Namazı Çetelesi (*Qada Tracker*)**:
  * Missing prayer debt calculator (years/months/days) for 6 daily prayers + fasting.
  * Milestone completion forecasting based on daily pace.
* **📿 Dijital Zikirmatik (*Tasbih*)**:
  * Haptic tap feedback with persistent module-level Web Audio singleton.
* **📍 Yakın Camiler**:
  * Coordinate-sanitized query passing only city/country to preserve exact location privacy.

---

## 🏗️ Architecture & Monorepo Structure

Salatimus follows the **"Architecture at the Boundary, Ponytail in the Core"** philosophy with a Turborepo/pnpm workspace:

```
salatimus/
├── 📦 packages/
│   ├── tsconfig/                    # Shared TypeScript configs
│   └── core/                        # Zero-UI pure TypeScript domain engine
│       ├── src/
│       │   ├── types.ts             # Strict domain contracts
│       │   ├── prayer-engine/       # Multi-authority astronomical math
│       │   ├── qibla/               # Great Circle geodesics & distance
│       │   ├── calendar/            # Julian Day Hijri & holy days
│       │   ├── quran/               # 114 Surahs catalog & audio builders
│       │   ├── adhkar/              # Hisn al-Muslim authentic dataset
│       │   ├── kaza/                # Missed prayer debt math & milestones
│       │   ├── tasbih/              # Prophetic dhikr presets
│       │   ├── geo/                 # 81 TR provinces, MY zones, ID cities
│       │   └── i18n/                # Multilingual dictionary (TR, ID, MS, EN, AR)
│       └── test/                    # 11 runnable unit tests (100% pass)
│
├── 🌐 apps/
│   └── web/                         # Next.js 15 App Router + React 19 + Tailwind
│       ├── public/data/quran/       # 114 static chunked Surah JSON files
│       └── src/components/          # Solid Matte luxury UI components
│
└── 📱 apps/mobile/ (Phase 2)         # Expo / React Native consuming @salatimus/core
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js `>= 18.18.0`
- pnpm `>= 9.0.0`

### Installation & Development

```bash
# Clone the repository
git clone https://github.com/fusuycorp/salatimus.git
cd salatimus

# Install dependencies
pnpm install

# Run all unit tests
pnpm --filter @salatimus/core test

# Start local Next.js development server
pnpm dev
```

### Production Build

```bash
pnpm build
pnpm --filter @salatimus/web start
```

---

## 📜 Canonical Data Sources

* **Sacred Arabic Script**: King Fahd Complex for Printing the Holy Quran (*Madinah Mushaf*) & Tanzil Project.
* **Turkish Translation**: Diyanet İşleri Başkanlığı Kur'an-ı Kerim Meali.
* **Indonesian Translation**: Kementerian Agama Republik Indonesia (Kemenag LPMQ).
* **Malay Translation**: Jabatan Kemajuan Islam Malaysia (JAKIM Basmeih).
* **English Translation**: Sahih International.
* **Audio Recitations**: EveryAyah CDN (Mishary Alafasy, Abdul Basit, Mahmoud Khalil Al-Husary, Saad Al-Ghamdi).

---

## 📄 License & Privacy

- **License**: [MIT License](LICENSE)
- **Privacy Covenant**: [PRIVACY.md](PRIVACY.md) — Zero tracking, zero telemetry, zero analytics.
- **Dedication**: *Fī Sabīlillāh* for all believers worldwide.
