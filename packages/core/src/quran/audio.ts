import { Reciter } from '../types';

export const RECITERS: Reciter[] = [
  {
    id: 'alafasy',
    name: 'Mishary Rashid Alafasy',
    style: 'Murattal',
    audioBaseUrl: 'https://everyayah.com/data/Alafasy_128kbps',
  },
  {
    id: 'abdulbasit',
    name: 'Abdul Basit Abdul Samad',
    style: 'Mujawwad',
    audioBaseUrl: 'https://everyayah.com/data/Abdul_Basit_Mujawwad_128kbps',
  },
  {
    id: 'ghamadi',
    name: 'Saad Al-Ghamdi',
    style: 'Murattal',
    audioBaseUrl: 'https://everyayah.com/data/Ghamadi_40kbps',
  },
  {
    id: 'husary',
    name: 'Mahmoud Khalil Al-Husary',
    style: 'Murattal',
    audioBaseUrl: 'https://everyayah.com/data/Husary_128kbps',
  },
];

export function getAyahAudioUrl(surahNumber: number, ayahNumber: number, reciterId: string = 'alafasy'): string {
  const reciter = RECITERS.find((r) => r.id === reciterId) || RECITERS[0];
  const s = String(surahNumber).padStart(3, '0');
  const a = String(ayahNumber).padStart(3, '0');
  return `${reciter.audioBaseUrl}/${s}${a}.mp3`;
}
