import type { Analysis, PregnancyQuestions } from '../types';
import { supabase } from './supabaseClient';

console.log('🤖 Vertex AI System Status (2025):');
console.log('Using Supabase Edge Function for secure analysis');
console.log('Environment:', import.meta.env.MODE);

// Image compression for better API performance
async function compressImage(imageData: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Optimize for Gemini API (max 512px for faster processing)
      const maxSize = 512;
      let { width, height } = img;

      if (width > height && width > maxSize) {
        height = (height * maxSize) / width;
        width = maxSize;
      } else if (height > maxSize) {
        width = (width * maxSize) / height;
        height = maxSize;
      }

      canvas.width = width;
      canvas.height = height;
      ctx?.drawImage(img, 0, 0, width, height);

      // Higher compression for API efficiency
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.src = imageData;
  });
}

// Cache for better performance
const analysisCache = new Map<string, { analysis: Analysis; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

function generateCacheKey(imageData: string, pregnancyQuestions?: PregnancyQuestions): string {
  return `${imageData.slice(0, 50)}-${JSON.stringify(pregnancyQuestions)}`;
}

// Enhanced pregnancy information
function createPersonalizedMessage(currentWeek: number, language: string, pregnancyQuestions?: PregnancyQuestions): string {
  const remainingWeeks = Math.max(0, 40 - currentWeek);
  const estimatedWeight = getEstimatedWeight(currentWeek);

  const messages = {
    es: `🌟 ¡Momento Especial! 🌟\n\nTu pequeño tesoro tiene ${currentWeek} semanas de desarrollo. Quedan ${remainingWeeks} semanas para conocer a tu bebé. El peso estimado está entre ${estimatedWeight}.\n\nCada día que pasa es un paso más cerca de tener a tu bebé en brazos. ¡Qué emocionante!`,
    en: `🌟 Special Moment! 🌟\n\nYour little treasure has ${currentWeek} weeks of development. ${remainingWeeks} weeks remaining to meet your baby. The estimated weight is between ${estimatedWeight}.\n\nEach day that passes is one step closer to having your baby in your arms. How exciting!`,
    da: `🌟 Særligt Øjeblik! 🌟\n\nDin lille skat har ${currentWeek} ugers udvikling. ${remainingWeeks} uger tilbage til at møde din baby. Den estimerede vægt er mellem ${estimatedWeight}.\n\nHver dag der går er et skridt tættere på at have din baby i armene. Hvor spændende!`,
    sv: `🌟 Speciellt Ögonblick! 🌟\n\nDin lilla skatt har ${currentWeek} veckors utveckling. ${remainingWeeks} veckor kvar att träffa din bebis. Den uppskattade vikten är mellan ${estimatedWeight}.\n\nVarje dag som går är ett steg närmare att ha din bebis i armarna. Så spännande!`
  };

  return messages[language as keyof typeof messages] || messages.es;
}

function getEstimatedWeight(week: number): string {
  if (week <= 8) return "1-2 gramos";
  if (week <= 12) return "4-14 gramos";
  if (week <= 16) return "100-140 gramos";
  if (week <= 20) return "300-350 gramos";
  if (week <= 24) return "600-700 gramos";
  if (week <= 28) return "1000-1200 gramos";
  if (week <= 32) return "1700-1900 gramos";
  if (week <= 36) return "2500-2800 gramos";
  return "3000-3500 gramos";
}

// ANALYSIS_PROMPTS moved to Edge Function for security

export async function analyzeXRay(imageData: string, pregnancyQuestions?: PregnancyQuestions, language: string = 'es'): Promise<Analysis> {
  try {
    console.log('🚀 Starting Secure Supabase analysis...');

    // Check cache first
    const cacheKey = generateCacheKey(imageData, pregnancyQuestions);
    const cached = analysisCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log('📋 Using cached result');
      return cached.analysis;
    }

    // Optimize image
    const compressedImage = await compressImage(imageData);

    // Call Supabase Edge Function
    console.log('📡 Calling Supabase Edge Function...');
    const { data, error } = await supabase.functions.invoke('analyze-ultrasound', {
      body: {
        imageData: compressedImage,
        pregnancyQuestions,
        language
      }
    });

    if (error) {
      console.error('Edge Function Error:', error);
      throw new Error(error.message || "Error connecting to analysis service");
    }

    if (!data) {
      throw new Error("No data received from analysis service");
    }

    const analysis = data as Analysis;

    // Cache
    analysisCache.set(cacheKey, { analysis, timestamp: Date.now() });

    return analysis;

  } catch (error: any) {
    console.error("Analysis Failed:", error);
    throw new Error(error.message || "Error al analizar imagen.");
  }
}