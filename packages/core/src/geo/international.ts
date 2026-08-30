import { LocationInfo } from '../types';

export const INTERNATIONAL_CITIES: LocationInfo[] = [
  // Holy Cities
  { id: 'sa-makkah', name: 'Makkah al-Mukarramah (Mecca)', countryCode: 'SA', countryName: 'Saudi Arabia', coordinates: { latitude: 21.4225, longitude: 39.8262 }, timezone: 'Asia/Riyadh', defaultAuthority: 'makkah' },
  { id: 'sa-madinah', name: 'Madinah al-Munawwarah (Medina)', countryCode: 'SA', countryName: 'Saudi Arabia', coordinates: { latitude: 24.4672, longitude: 39.6111 }, timezone: 'Asia/Riyadh', defaultAuthority: 'makkah' },
  { id: 'ps-jerusalem', name: 'Al-Quds (Jerusalem / Al-Aqsa)', countryCode: 'PS', countryName: 'Palestine', coordinates: { latitude: 31.7767, longitude: 35.2345 }, timezone: 'Asia/Jerusalem', defaultAuthority: 'astronomical' },

  // European Turkish Diaspora Hubs (Diyanet / DİTİB / IGMG compatible)
  { id: 'de-berlin', name: 'Berlin', countryCode: 'DE', countryName: 'Germany', coordinates: { latitude: 52.52, longitude: 13.405 }, timezone: 'Europe/Berlin', defaultAuthority: 'diyanet' },
  { id: 'de-cologne', name: 'Köln (Cologne)', countryCode: 'DE', countryName: 'Germany', coordinates: { latitude: 50.9375, longitude: 6.9603 }, timezone: 'Europe/Berlin', defaultAuthority: 'diyanet' },
  { id: 'de-frankfurt', name: 'Frankfurt am Main', countryCode: 'DE', countryName: 'Germany', coordinates: { latitude: 50.1109, longitude: 8.6821 }, timezone: 'Europe/Berlin', defaultAuthority: 'diyanet' },
  { id: 'de-munich', name: 'München (Munich)', countryCode: 'DE', countryName: 'Germany', coordinates: { latitude: 48.1351, longitude: 11.582 }, timezone: 'Europe/Berlin', defaultAuthority: 'diyanet' },
  { id: 'nl-amsterdam', name: 'Amsterdam', countryCode: 'NL', countryName: 'Netherlands', coordinates: { latitude: 52.3676, longitude: 4.9041 }, timezone: 'Europe/Amsterdam', defaultAuthority: 'diyanet' },
  { id: 'nl-rotterdam', name: 'Rotterdam', countryCode: 'NL', countryName: 'Netherlands', coordinates: { latitude: 51.9244, longitude: 4.4777 }, timezone: 'Europe/Amsterdam', defaultAuthority: 'diyanet' },
  { id: 'at-vienna', name: 'Wien (Vienna)', countryCode: 'AT', countryName: 'Austria', coordinates: { latitude: 48.2082, longitude: 16.3738 }, timezone: 'Europe/Vienna', defaultAuthority: 'diyanet' },
  { id: 'fr-paris', name: 'Paris', countryCode: 'FR', countryName: 'France', coordinates: { latitude: 48.8566, longitude: 2.3522 }, timezone: 'Europe/Paris', defaultAuthority: 'diyanet' },
  { id: 'be-brussels', name: 'Brussels', countryCode: 'BE', countryName: 'Belgium', coordinates: { latitude: 50.8503, longitude: 4.3517 }, timezone: 'Europe/Brussels', defaultAuthority: 'diyanet' },
  { id: 'gb-london', name: 'London', countryCode: 'GB', countryName: 'United Kingdom', coordinates: { latitude: 51.5074, longitude: -0.1278 }, timezone: 'Europe/London', defaultAuthority: 'mwl' },

  // Middle East & North Africa
  { id: 'ae-dubai', name: 'Dubai', countryCode: 'AE', countryName: 'United Arab Emirates', coordinates: { latitude: 25.2048, longitude: 55.2708 }, timezone: 'Asia/Dubai', defaultAuthority: 'makkah' },
  { id: 'qa-doha', name: 'Doha', countryCode: 'QA', countryName: 'Qatar', coordinates: { latitude: 25.2854, longitude: 51.531 }, timezone: 'Asia/Qatar', defaultAuthority: 'makkah' },
  { id: 'eg-cairo', name: 'Cairo', countryCode: 'EG', countryName: 'Egypt', coordinates: { latitude: 30.0444, longitude: 31.2357 }, timezone: 'Africa/Cairo', defaultAuthority: 'egypt' },
  { id: 'ma-casablanca', name: 'Casablanca', countryCode: 'MA', countryName: 'Morocco', coordinates: { latitude: 33.5731, longitude: -7.5898 }, timezone: 'Africa/Casablanca', defaultAuthority: 'astronomical' },

  // South Asia
  { id: 'pk-karachi', name: 'Karachi', countryCode: 'PK', countryName: 'Pakistan', coordinates: { latitude: 24.8607, longitude: 67.0011 }, timezone: 'Asia/Karachi', defaultAuthority: 'karachi' },
  { id: 'pk-islamabad', name: 'Islamabad', countryCode: 'PK', countryName: 'Pakistan', coordinates: { latitude: 33.6844, longitude: 73.0479 }, timezone: 'Asia/Karachi', defaultAuthority: 'karachi' },
  { id: 'bd-dhaka', name: 'Dhaka', countryCode: 'BD', countryName: 'Bangladesh', coordinates: { latitude: 23.8103, longitude: 90.4125 }, timezone: 'Asia/Dhaka', defaultAuthority: 'karachi' },

  // Central Asia & Turkic Nations
  { id: 'uz-tashkent', name: 'Tashkent', countryCode: 'UZ', countryName: 'Uzbekistan', coordinates: { latitude: 41.2995, longitude: 69.2401 }, timezone: 'Asia/Tashkent', defaultAuthority: 'diyanet' },
  { id: 'kz-almaty', name: 'Almaty', countryCode: 'KZ', countryName: 'Kazakhstan', coordinates: { latitude: 43.222, longitude: 76.8512 }, timezone: 'Asia/Almaty', defaultAuthority: 'diyanet' },
  { id: 'az-baku', name: 'Baku', countryCode: 'AZ', countryName: 'Azerbaijan', coordinates: { latitude: 40.4093, longitude: 49.8671 }, timezone: 'Asia/Baku', defaultAuthority: 'diyanet' },

  // Americas & Others
  { id: 'us-newyork', name: 'New York City', countryCode: 'US', countryName: 'United States', coordinates: { latitude: 40.7128, longitude: -74.006 }, timezone: 'America/New_York', defaultAuthority: 'isna' },
  { id: 'ca-toronto', name: 'Toronto', countryCode: 'CA', countryName: 'Canada', coordinates: { latitude: 43.6532, longitude: -79.3832 }, timezone: 'America/Toronto', defaultAuthority: 'isna' },
  { id: 'au-sydney', name: 'Sydney', countryCode: 'AU', countryName: 'Australia', coordinates: { latitude: -33.8688, longitude: 151.2093 }, timezone: 'Australia/Sydney', defaultAuthority: 'mwl' },
];
