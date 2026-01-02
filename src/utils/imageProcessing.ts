import { ImageData } from '../types';

export function processImageData(imageData: string): ImageData {
  try {
    if (!imageData.includes('base64')) {
      throw new Error('Formato de imagen inválido: no es base64');
    }

    const [header, base64Data] = imageData.split(',');
    if (!header || !base64Data) {
      throw new Error('Formato de imagen inválido: estructura incorrecta');
    }

    const mimeType = header.match(/data:(.*?);/)?.[1] || 'image/jpeg';
    
    // Validate base64 string
    if (!/^[A-Za-z0-9+/=]+$/.test(base64Data.trim())) {
      throw new Error('Datos de imagen inválidos: codificación base64 incorrecta');
    }

    return {
      mimeType,
      data: base64Data
    };
  } catch (error) {
    console.error('Error processing image:', error);
    throw new Error(error instanceof Error ? error.message : 'Error al procesar la imagen');
  }
}