import type { Analysis } from '../types';

const CACHE_KEY = 'dashboard_data';
const CACHE_EXPIRY = 5 * 60 * 1000; // 5 minutes

interface CachedData {
  analyses: Analysis[];
  timestamp: number;
}

export function saveDashboardData(analyses: Analysis[]) {
  const data: CachedData = {
    analyses,
    timestamp: Date.now()
  };
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving dashboard data to cache:', error);
  }
}

export function getDashboardData(): Analysis[] | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const data: CachedData = JSON.parse(cached);
    
    // Check if cache is expired
    if (Date.now() - data.timestamp > CACHE_EXPIRY) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return data.analyses;
  } catch (error) {
    console.error('Error reading dashboard data from cache:', error);
    return null;
  }
}

export function clearDashboardCache() {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.error('Error clearing dashboard cache:', error);
  }
}