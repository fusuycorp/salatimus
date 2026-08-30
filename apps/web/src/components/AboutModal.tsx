'use client';

import React from 'react';
import { SupportedLanguage } from '@salatimus/core';
import { ShieldCheck, Heart, Ban, WifiOff, X, Sparkles, Lock } from 'lucide-react';

interface AboutModalProps {
  language: SupportedLanguage;
  onClose: () => void;
}

export function AboutModal({ language, onClose }: AboutModalProps) {
  const content = {
    tr: {
      title: 'Hakkımızda & Gizlilik Beyannamesi',
      subtitle: 'Saf, Reklamsız ve Mahremiyete Saygılı İbadet Rehberiniz',
      p1: 'Salatimus; tüm Müslümanların namaz vakitlerini, kıblesini, Kur\'an-ı Kerim\'ini ve zikirlerini huzur içinde takip edebilmesi için inşa edilmiş modern bir ibadet platformudur.',
      pillars: [
        {
          icon: Heart,
          title: 'Sonsuza Dek Tamamen Ücretsiz',
          desc: 'Salatimus vakıf bilinciyle geliştirilmiştir. Abonelik, kilitli özellik veya ödeme duvarı asla bulunmaz.',
        },
        {
          icon: Ban,
          title: 'Sıfır Reklam, Saf Odaklanma',
          desc: 'İbadet esnasında dikkatinizi dağıtacak hiçbir banner, video veya sponsorlu reklam gösterilmez.',
        },
        {
          icon: Lock,
          title: 'Sıfır Veri Toplama & Takip',
          desc: 'GPS koordinatlarınız, okuma alışkanlıklarınız veya kişisel verileriniz asla sunuculara iletilmez ya da satılmaz. Tüm hesaplamalar cihazınızda yerel olarak yapılır.',
        },
        {
          icon: WifiOff,
          title: 'Çevrimdışı Çalışma',
          desc: 'İnternet bağlantınız olmasa dahi yerel matematiksel algoritmalarla namaz vakitlerini ve pusulayı güvenle kullanabilirsiniz.',
        },
      ],
      footerNote: 'Fusuy Corp tarafından sevgi ve hürmetle hazırlanmıştır.',
    },
    en: {
      title: 'About & Absolute Privacy Pledge',
      subtitle: 'Pure, Ad-Free, and Privacy-First Islamic Sanctuary',
      p1: 'Salatimus is an elegant, modern Islamic utility built for the global Ummah to track prayer times, Qibla, Quran, and Dhikr in peaceful serenity.',
      pillars: [
        {
          icon: Heart,
          title: '100% Free Forever',
          desc: 'Built as a Waqf / Sadaqah Jariyah service. No subscriptions, no paywalls, and no locked features.',
        },
        {
          icon: Ban,
          title: 'Zero Advertisements Ever',
          desc: 'No banner ads, popups, or video ads to disturb your sacred moments of devotion and contemplation.',
        },
        {
          icon: Lock,
          title: 'Zero Data Collection & No Tracking',
          desc: 'Your GPS coordinates and usage habits are never collected, transmitted, or sold. Everything runs locally on your device.',
        },
        {
          icon: WifiOff,
          title: 'Offline-First Architecture',
          desc: 'Functions entirely offline using pure local mathematical algorithms and on-device storage.',
        },
      ],
      footerNote: 'Crafted with devotion and precision by Fusuy Corp.',
    },
    id: {
      title: 'Tentang Kami & Jaminan Privasi',
      subtitle: 'Panduan Ibadah Murni, Bebas Iklan, dan Menjaga Privasi',
      p1: 'Salatimus adalah aplikasi Islami modern untuk seluruh umat Muslim dalam memantau waktu salat, kiblat, Al-Quran, dan zikir dengan tenang dan nyaman.',
      pillars: [
        {
          icon: Heart,
          title: '100% Gratis Selamanya',
          desc: 'Dibangun sebagai amal jariyah. Tidak ada biaya langganan atau fitur terkunci.',
        },
        {
          icon: Ban,
          title: 'Bebas Iklan Sepenuhnya',
          desc: 'Tidak ada iklan spanduk, pop-up, atau video yang mengganggu kekhusyukan ibadah Anda.',
        },
        {
          icon: Lock,
          title: 'Nol Pengumpulan Data',
          desc: 'Lokasi GPS dan data Anda diproses 100% secara lokal di perangkat Anda, tidak pernah dikirim ke server luar.',
        },
        {
          icon: WifiOff,
          title: 'Berjalan Offline',
          desc: 'Tetap berfungsi akurat tanpa koneksi internet melalui kalkulasi astronomi lokal.',
        },
      ],
      footerNote: 'Dibuat dengan penuh dedikasi oleh Fusuy Corp.',
    },
    ms: {
      title: 'Tentang Kami & Ikrar Privasi',
      subtitle: 'Panduan Ibadah Suci, Bebas Iklan & Mengutamakan Privasi',
      p1: 'Salatimus adalah aplikasi Islamik moden yang direka untuk seluruh umat Islam memantau waktu solat, kiblat, Al-Quran dan zikir.',
      pillars: [
        {
          icon: Heart,
          title: 'Percuma Selamanya',
          desc: 'Dibina sebagai khidmat wakaf. Tiada langganan atau bayaran tersembunyi.',
        },
        {
          icon: Ban,
          title: 'Sifar Iklan',
          desc: 'Tiada iklan yang mengganggu tumpuan ibadah dan ketenangan anda.',
        },
        {
          icon: Lock,
          title: 'Tiada Pengumpulan Data',
          desc: 'Koordinat GPS dan maklumat anda diproses secara setempat pada peranti anda sahaja.',
        },
        {
          icon: WifiOff,
          title: 'Fungsi Luar Talian',
          desc: 'Boleh digunakan sepenuhnya tanpa sambungan internet.',
        },
      ],
      footerNote: 'Dihasilkan dengan penuh penghormatan oleh Fusuy Corp.',
    },
    ar: {
      title: 'عن التطبيق ووثيقة الخصوصية',
      subtitle: 'ملاذ إسلامي نقي، خالٍ من الإعلانات ويحفظ خصوصيتك',
      p1: 'صلاتيموس هو تطبيق إسلامي عصري صُمم لخدمة الأمة الإسلامية لمتابعة أوقات الصلاة، القبلة، القرآن الكريم، والأذكار في سكينة تامة.',
      pillars: [
        {
          icon: Heart,
          title: 'مجاني تماماً وإلى الأبد',
          desc: 'خالٍ من أي اشتراكات أو رسوم، متاح لجميع المسلمين في كل مكان.',
        },
        {
          icon: Ban,
          title: 'خالٍ تماماً من الإعلانات',
          desc: 'لا توجد أي إعلانات مزعجة أثناء صلاتك وقراءتك للقرآن.',
        },
        {
          icon: Lock,
          title: 'صفر جمع للبيانات والخصوصية التامة',
          desc: 'لا يتم جمع أو إرسال موقعك الجغرافي أو بياناتك إلى أي خادم خارجي، كل الحسابات تتم محلياً.',
        },
        {
          icon: WifiOff,
          title: 'يعمل بدون إنترنت',
          desc: 'يعمل التطبيق بدقة حتى في حال انقطاع الاتصال بالإنترنت.',
        },
      ],
      footerNote: 'تم تطويره بكل محبة وإتقان من قِبل Fusuy Corp.',
    },
  };

  const text = content[language] || content.en;

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="flex max-h-[88vh] w-full max-w-xl flex-col rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-gold-400" />
            <h3 className="text-base font-bold text-white">{text.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Hero Insignia */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 text-center space-y-2">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 border border-slate-700 text-gold-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <h4 className="text-lg font-bold text-white">
              Salat<span className="text-rose-400">imus</span>
            </h4>
            <p className="text-xs text-rose-300 font-medium">{text.subtitle}</p>
            <p className="text-xs text-slate-400 leading-relaxed pt-1">{text.p1}</p>
          </div>

          {/* 4 Pillars Grid */}
          <div className="space-y-3">
            {text.pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-950 p-4"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-gold-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-white">{pillar.title}</h5>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-2">
            <p className="text-[11px] text-slate-500 font-mono">
              {text.footerNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
