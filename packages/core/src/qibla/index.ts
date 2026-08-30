import { Coordinates, QiblaInfo } from '../types';

export const KAABA_COORDINATES: Coordinates = {
  latitude: 21.422487,
  longitude: 39.826206,
};

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

export function calculateQiblaBearing(userCoords: Coordinates): number {
  const phi1 = toRadians(userCoords.latitude);
  const phi2 = toRadians(KAABA_COORDINATES.latitude);
  const deltaLambda = toRadians(KAABA_COORDINATES.longitude - userCoords.longitude);

  const y = Math.sin(deltaLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(deltaLambda);

  let qiblaRad = Math.atan2(y, x);
  let qiblaDeg = toDegrees(qiblaRad);

  return (qiblaDeg + 360) % 360;
}

export function calculateDistanceToKaaba(userCoords: Coordinates): number {
  const dLat = toRadians(KAABA_COORDINATES.latitude - userCoords.latitude);
  const dLon = toRadians(KAABA_COORDINATES.longitude - userCoords.longitude);
  const lat1 = toRadians(userCoords.latitude);
  const lat2 = toRadians(KAABA_COORDINATES.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(EARTH_RADIUS_KM * c);
}

export function getCompassDirectionLabel(bearing: number): string {
  const normalized = (bearing + 360) % 360;
  const directions = [
    'N', 'NNE', 'NE', 'ENE',
    'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW',
    'W', 'WNW', 'NW', 'NNW'
  ];
  const index = Math.round(normalized / 22.5) % 16;
  return directions[index];
}

export function getQiblaInfo(userCoords: Coordinates): QiblaInfo {
  const bearing = calculateQiblaBearing(userCoords);
  const distanceKm = calculateDistanceToKaaba(userCoords);
  const directionLabel = getCompassDirectionLabel(bearing);

  return {
    bearing: Number(bearing.toFixed(1)),
    distanceKm,
    directionLabel,
    userCoordinates: userCoords,
    kaabaCoordinates: KAABA_COORDINATES,
  };
}
