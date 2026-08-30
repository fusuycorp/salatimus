import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Salatimus — Prayer Times & Islamic Companion',
    short_name: 'Salatimus',
    description: 'Centralized prayer times (Diyanet, JAKIM, Kemenag), Qibla compass, Quran reader, Hijri calendar, and Tasbih.',
    start_url: '/',
    display: 'standalone',
    background_color: '#080d16',
    theme_color: '#047857',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
