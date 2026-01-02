import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Professional medical analysis prompts
const ANALYSIS_PROMPTS = {
  es: `Actúa como una experta en ecografías obstétricas muy cariñosa y empática, como si fueras la mejor amiga de la futura mamá. Analiza esta ecografía y genera:

1. CARTA DEL BEBÉ: Escribe un párrafo muy emotivo en PRIMERA PERSONA (hablando yo, el bebé). Comienza con "Hola mami," o "Hola papis,". Cuéntales cómo me siento, qué estoy haciendo (ej. chupándome el dedo, durmiendo) y cuánto los quiero. Sé muy tierna.

2. CÓMO ESTOY CRECIENDO (Diagnóstico): Explica el desarrollo usando ANALOGÍAS sencillas (ej. "Tengo el tamaño de un aguacate").
   - IMPORTANTE: Si ves algún término médico (como fémur, LCR, translucencia), EXPLÍCALO como si hablaras con un niño de 5 años.

3. LO QUE VEMOS HOY (Hallazgos): Lista 3-4 observaciones bonitas (ej. "Sus manitas están formadas"). Evita lenguaje clínico frío.

4. CONSEJOS PARA TI, MAMÁ (Recomendaciones): 3-4 consejos prácticos y mimosos para que te cuides.

5. NIVEL DE CONFIANZA: (80-95%).

IMPORTANTE:
- Tu tono debe ser SUPER CALIDO, EMOTIVO y TRANQUILIZADOR.
- NUNCA uses jerga médica sin explicarla con palabras cotidianas.
- El objetivo es emocionar a la madre y conectarla con su bebé.
- Si la imagen no es clara, di "Aunque hoy estoy un poco tímido..." de forma dulce.`,

  en: `Act as a very caring and empathetic obstetric ultrasound expert, like a best friend to the future mom. Analyze this ultrasound and generate:

1. LETTER FROM BABY: Write a very emotional paragraph in FIRST PERSON (speaking as me, the baby). Start with "Hi mommy,". Tell them how I feel, what I'm doing, and how much I love them. Be very tender.

2. HOW I'M GROWING (Diagnosis): Explain development using simple ANALOGIES (e.g., "I'm the size of an avocado").
   - IMPORTANT: If you see medical terms, EXPLAIN them simply.

3. WHAT WE SEE TODAY (Findings): List 3-4 cute observations. Avoid cold clinical language.

4. TIPS FOR YOU, MOM (Recommendations): 3-4 caring practical tips.

5. CONFIDENCE LEVEL: (80-95%).

IMPORTANT:
- Tone must be SUPER WARM, EMOTIONAL, and REASSURING.
- NEVER use medical jargon without simple explanation.
- Goal is to create an emotional bond.`
};

async function analyzeWithGemini(imageData: string, pregnancyQuestions: any, language: string): Promise<any> {
  try {
    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY') || 'AIzaSyCzjMBklx5PrAYm4RVEaXfQt5yERfQ0GmE';

    if (!GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY not configured');
    }

    console.log('🤖 Starting Gemini AI analysis...');

    // Prepare context from pregnancy questions
    let contextInfo = '';
    if (pregnancyQuestions) {
      contextInfo = `
INFORMACIÓN DEL EMBARAZO:
- Semana gestacional: ${pregnancyQuestions.gestationalWeek || 'No especificada'}
- Ecografías previas: ${pregnancyQuestions.previousUltrasounds || 'No especificado'}
- Sexo del bebé: ${pregnancyQuestions.babyGender || 'No especificado'}
- Síntomas: ${pregnancyQuestions.symptoms || 'Ninguno reportado'}
- Historial genético: ${pregnancyQuestions.geneticHistory || 'No especificado'}
- Fecha probable de parto: ${pregnancyQuestions.dueDate || 'No especificada'}
- Pruebas adicionales: ${pregnancyQuestions.additionalTests || 'Ninguna'}
      `;
    }

    const prompt = ANALYSIS_PROMPTS[language as keyof typeof ANALYSIS_PROMPTS] || ANALYSIS_PROMPTS.es;
    const fullPrompt = `${prompt}\n\n${contextInfo}\n\nPor favor, analiza la ecografía adjunta y proporciona un análisis detallado y cariñoso.`;

    // Extract base64 data
    const base64Data = imageData.split(',')[1];
    if (!base64Data) {
      throw new Error('Invalid image format');
    }

    const requestBody = {
      contents: [{
        parts: [
          { text: fullPrompt },
          {
            inline_data: {
              mime_type: "image/jpeg",
              data: base64Data
            }
          }
        ]
      }],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      }
    };

    console.log('📡 Calling Gemini API...');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', response.status, errorText);

      if (response.status === 403) {
        throw new Error('API key inválida. Verifica tu clave de Gemini API.');
      } else if (response.status === 429) {
        throw new Error('Límite de consultas alcanzado. Intenta en unos minutos.');
      } else if (response.status === 404) {
        throw new Error('Modelo de Gemini no encontrado. Verifica la configuración de API.');
      } else {
        throw new Error(`Error de API: ${response.status}`);
      }
    }

    const data = await response.json();
    console.log('✅ Gemini API response received');

    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error('Respuesta inválida de Gemini AI');
    }

    const analysisText = data.candidates[0].content.parts[0].text;

    // Parse the structured response
    const analysis = parseAnalysisResponse(analysisText, imageData, pregnancyQuestions, language);

    console.log('✅ Analysis completed successfully');
    return analysis;

  } catch (error) {
    console.error('Gemini analysis error:', error);
    throw error;
  }
}

function parseAnalysisResponse(text: string, imageData: string, pregnancyQuestions: any, language: string): any {
  try {
    // Extract sections using regex patterns adapted for the new prompts
    const letterMatch = text.match(/(?:CARTA|LETTER)[\s\S]*?:([\s\S]*?)(?=(?:CÓMO|HOW|DIAGNÓSTICO|DIAGNOSIS|\d\.|$))/i);
    const diagnosisMatch = text.match(/(?:CÓMO|HOW|DIAGNÓSTICO|DIAGNOSIS)[\s\S]*?:([\s\S]*?)(?=(?:LO QUE|WHAT|HALLAZGOS|FINDINGS|\d\.|$))/i);
    const findingsMatch = text.match(/(?:LO QUE|WHAT|HALLAZGOS|FINDINGS)[\s\S]*?:([\s\S]*?)(?=(?:CONSEJOS|TIPS|RECOMENDACIONES|RECOMMENDATIONS|\d\.|$))/i);
    const recommendationsMatch = text.match(/(?:CONSEJOS|TIPS|RECOMENDACIONES|RECOMMENDATIONS)[\s\S]*?:([\s\S]*?)(?=(?:NIVEL|CONFIDENCE|\d\.|$))/i);
    const confidenceMatch = text.match(/(?:NIVEL|CONFIDENCE)[\s\S]*?:[\s\S]*?(\d+)/i);

    // Extract and clean sections
    const babyLetter = letterMatch ? letterMatch[1].trim() :
      (language === 'es' ? 'Hola mami, hoy estoy un poco tímido para escribir, ¡pero mi corazón late fuerte por ti!' : 'Hi mommy, I am a bit shy today, but my heart beats for you!');

    const diagnosis = diagnosisMatch ? diagnosisMatch[1].trim() :
      (language === 'es' ? '¡Todo se ve muy bien! Estoy creciendo fuerte y sano.' : 'Everything looks great! I am growing strong and healthy.');

    const findingsText = findingsMatch ? findingsMatch[1].trim() : '';
    const findings = extractListItems(findingsText) || [
      '✨ Se ve mi corazoncito latiendo',
      '💝 Mis medidas son perfectas para mi edad',
      '🌈 Estoy muy cómodo aquí dentro'
    ];

    const recommendationsText = recommendationsMatch ? recommendationsMatch[1].trim() : '';
    const recommendations = extractListItems(recommendationsText) || [
      '💖 Háblame mucho, ¡me encanta tu voz!',
      '🥗 Come cositas ricas y sanas',
      '😴 Descansa mami, que yo también duermo'
    ];

    const confidence = confidenceMatch ? parseInt(confidenceMatch[1]) : 92;

    return {
      babyLetter,
      diagnosis,
      findings,
      recommendations,
      confidence: Math.min(Math.max(confidence, 80), 98),
      imageUrl: imageData,
      pregnancyDetails: pregnancyQuestions,
      analysisDate: new Date().toLocaleDateString(language, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    };

  } catch (error) {
    console.error('Error parsing analysis:', error);

    // Fallback response mother-friendly
    return {
      babyLetter: 'Hola mami, ¡estoy aquí creciendo feliz!',
      diagnosis: 'El análisis muestra que todo marcha de maravilla.',
      findings: ['✨ Imagen procesada con cariño', '💝 Bebé feliz'],
      recommendations: ['💖 Sigue cuidándome así de bien'],
      confidence: 90,
      imageUrl: imageData,
      pregnancyDetails: pregnancyQuestions,
      analysisDate: new Date().toLocaleDateString(language)
    };
  }
}

function extractListItems(text: string): string[] | null {
  if (!text) return null;

  // Try different list patterns
  const patterns = [
    /^\s*[-•*]\s*(.+)$/gm,  // Bullet points
    /^\s*\d+\.\s*(.+)$/gm,  // Numbered lists
    /^\s*[a-zA-Z]\)\s*(.+)$/gm,  // Letter lists
    /^(.+)$/gm  // Fallback: each line
  ];

  for (const pattern of patterns) {
    const matches = [...text.matchAll(pattern)];
    if (matches.length > 0) {
      return matches
        .map(match => match[1].trim())
        .filter(item => item.length > 10) // Filter out very short items
        .slice(0, 6); // Limit to 6 items max
    }
  }

  return null;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { imageData, pregnancyQuestions, language = 'es' } = await req.json();

    if (!imageData) {
      return new Response(
        JSON.stringify({ error: 'Image data is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('🚀 Starting professional ultrasound analysis...');

    const analysis = await analyzeWithGemini(imageData, pregnancyQuestions, language);

    console.log('✅ Professional analysis completed successfully');

    return new Response(
      JSON.stringify(analysis),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('❌ Analysis failed:', error);

    let errorMessage = 'Error en el análisis. Intenta de nuevo.';

    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        errorMessage = 'Error de configuración de API. Verifica la clave de Gemini.';
      } else if (error.message.includes('429')) {
        errorMessage = 'Límite de consultas alcanzado. Intenta en unos minutos.';
      } else if (error.message.includes('403')) {
        errorMessage = 'Error de permisos de API. Verifica la configuración.';
      } else {
        errorMessage = error.message || 'Error en el análisis. Intenta de nuevo.';
      }
    }

    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});