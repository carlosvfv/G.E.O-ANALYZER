import type { XRayImage, PregnancyQuestions } from '../types';

const CACHE_KEYS = {
  XRAY_IMAGE: 'xray_image',
  PREGNANCY_DETAILS: 'pregnancy_details'
} as const;

export function saveToCache(key: keyof typeof CACHE_KEYS, data: any) {
  try {
    localStorage.setItem(CACHE_KEYS[key], JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to cache:', error);
  }
}

export function getFromCache<T>(key: keyof typeof CACHE_KEYS): T | null {
  try {
    const data = localStorage.getItem(CACHE_KEYS[key]);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error reading from cache:', error);
    return null;
  }
}

export function clearCache() {
  Object.values(CACHE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}