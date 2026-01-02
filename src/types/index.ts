export interface Analysis {
  diagnosis: string;
  confidence: number;
  recommendations: string[];
  findings: string[];
  pregnancyDetails?: {
    gestationalWeek?: string;
    previousUltrasounds?: string;
    babyGender?: string;
    symptoms?: string;
    geneticHistory?: string;
    dueDate?: string;
    additionalTests?: string;
  };
  imageUrl: string;
  analysisDate: string;
  createdAt?: string;
  id?: string;
}

export interface XRayImage {
  file: File | null;
  preview: string;
}

export interface ImageData {
  mimeType: string;
  data: string;
}

export interface PregnancyQuestions {
  gestationalWeek: string;
  previousUltrasounds: string;
  babyGender: string;
  symptoms: string;
  geneticHistory: string;
  dueDate: string;
  additionalTests: string;
}

export interface MultipleAnalysis {
  images: XRayImage[];
  analyses: Analysis[];
}