import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, CheckCircle, FileText, Info, Download, Mail, Check, Save } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Use the shared supabase client
import { supabase } from '../utils/supabaseClient';

interface AnalysisResultProps {
  analysis: {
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
    babyLetter?: string;
  };
  isLoading: boolean;
  onSave: () => void;
  isAuthenticated: boolean;
}

export function AnalysisResult({ analysis, isLoading, onSave, isAuthenticated }: AnalysisResultProps) {
  const { t } = useTranslation();
  const reportRef = useRef<HTMLDivElement>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleDownloadPDF = () => {
    if (reportRef.current) {
      const opt = {
        margin: [0.3, 0.3],
        filename: 'analisis-ecografia.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
      };

      html2pdf().set(opt).from(reportRef.current).save();
    }
  };

  const handleSave = async () => {
    try {
      await onSave();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving analysis:', error);
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError(t('newsletter.error'));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { error: insertError } = await supabase
        .from('newsletter_subscriptions')
        .insert([
          {
            email: email.toLowerCase().trim(),
            status: 'active'
          }
        ]);

      if (insertError) {
        if (insertError.code === '23505') {
          setError('Este correo electrónico ya está registrado');
          return;
        }
        throw insertError;
      }

      setIsSubscribed(true);
      setEmail('');
    } catch (error) {
      console.error('Error subscribing:', error);
      setError(t('newsletter.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white p-8 text-center">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900" />
          <p className="text-lg text-gray-600 font-light tracking-wide">
            {t('analysis.loading')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-warm-50 fade-in">
      <div ref={reportRef} className="grid-layout max-w-4xl mx-auto">

        {/* Soft Warning / Disclaimer */}
        <div className="bg-white border-l-4 border-rose-400 p-6 rounded-r-xl shadow-sm mb-8 flex items-start">
          <Info className="w-6 h-6 mr-4 text-rose-400 flex-shrink-0" />
          <p className="text-sm text-gray-600 leading-relaxed font-medium">
            <strong>Nota para mamá:</strong> Esta herramienta es una ayuda para conectar con tu bebé usando IA.
            Recuerda que <strong>no sustituye a tu médico</strong>. Disfruta de este análisis como un recuerdo especial.
          </p>
        </div>

        {/* Header Section */}
        <div className="bg-white rounded-3xl p-8 shadow-soft mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex-1">
              <div className="inline-block px-4 py-1.5 bg-rose-100 text-rose-600 rounded-full text-sm font-bold tracking-wide mb-4">
                ✨ {t('analysis.title')}
              </div>
              <h2 className="text-4xl text-gray-800 mb-2 font-display">
                {analysis.pregnancyDetails?.babyGender ?
                  (analysis.pregnancyDetails.babyGender.toLowerCase().includes('niñ') ?
                    `Tu ${analysis.pregnancyDetails.babyGender}` : 'Tu Bebé')
                  : 'Tu Bebé'}
              </h2>
              <p className="text-gray-500 font-medium text-lg">
                {analysis.analysisDate}
              </p>
            </div>

            <div className="md:w-1/3">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-inner border-4 border-white ring-1 ring-gray-100">
                <img
                  src={analysis.imageUrl}
                  alt="Ultrasonido"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Baby Letter Section - NEW FEATURE */}
        {analysis.babyLetter && (
          <div className="bg-gradient-to-br from-rose-50 to-white border border-rose-100 rounded-3xl p-8 shadow-soft mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-rose-100 rounded-full opacity-50 blur-xl"></div>
            <h3 className="flex items-center text-2xl text-rose-600 mb-6 font-display relative z-10">
              <span className="bg-white p-2 rounded-full shadow-sm mr-3">💌</span>
              Carta para Mamá
            </h3>
            <div className="prose prose-rose max-w-none relative z-10">
              <p className="text-lg text-gray-700 italic leading-relaxed font-display">
                "{analysis.babyLetter}"
              </p>
            </div>
          </div>
        )}

        {/* Pregnancy Details Grid */}
        {analysis.pregnancyDetails && (
          <div className="bg-white rounded-3xl p-8 shadow-soft mb-8">
            <h3 className="text-xl text-gray-800 mb-6 font-display flex items-center">
              <span className="w-8 h-8 rounded-full bg-sage-100 text-sage-600 flex items-center justify-center mr-3 text-sm">📝</span>
              {t('analysis.pregnancyInfo')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {[
                { label: t('questionnaire.gestationalWeek'), value: analysis.pregnancyDetails.gestationalWeek },
                { label: t('questionnaire.babyGender'), value: analysis.pregnancyDetails.babyGender },
                { label: t('questionnaire.symptoms'), value: analysis.pregnancyDetails.symptoms },
                { label: t('questionnaire.dueDate'), value: analysis.pregnancyDetails.dueDate },
              ].map((item, i) => (
                <div key={i} className="group">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 group-hover:text-rose-400 transition-colors">
                    {item.label}
                  </p>
                  <p className="text-gray-700 font-semibold text-lg">{item.value || '—'}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Diagnosis & Growth */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-3xl p-8 shadow-soft h-full">
            <h3 className="flex items-center text-xl text-gray-800 mb-6 font-display">
              <span className="w-8 h-8 rounded-full bg-rose-100 text-rose-500 flex items-center justify-center mr-3">🌟</span>
              {t('analysis.babyStatus')}
            </h3>
            <p className="text-gray-600 leading-loose">
              {analysis.diagnosis}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-soft h-full">
            <h3 className="flex items-center text-xl text-gray-800 mb-6 font-display">
              <span className="w-8 h-8 rounded-full bg-sage-100 text-sage-600 flex items-center justify-center mr-3">🔎</span>
              {t('analysis.findings')}
            </h3>
            <ul className="space-y-3">
              {analysis.findings.map((finding, index) => (
                <li key={index} className="flex items-start text-gray-600">
                  <span className="mr-2 text-sage-500 mt-1">•</span>
                  {finding}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recommendations */}
        <div className="bg-rose-500 rounded-3xl p-8 shadow-lg text-white mb-8">
          <h3 className="flex items-center text-xl text-white mb-6 font-display">
            <span className="bg-white/20 p-2 rounded-full mr-3">💖</span>
            {t('analysis.recommendations')}
          </h3>
          <div className="grid sm:grid-cols-2 gap-6">
            {analysis.recommendations.map((rec, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/10">
                <p className="font-medium">
                  {rec}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Actions */}
      <div className="mt-12 space-y-8 no-print pb-20">
        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={handleDownloadPDF}
              className="button-minimal"
            >
              <Download className="w-5 h-5 mr-2" />
              {t('analysis.downloadPDF')}
            </button>

            <button
              onClick={handleSave}
              className="button-minimal-inverse shadow-glow"
            >
              <Save className="w-5 h-5 mr-2" />
              {isAuthenticated ? t('analysis.save') : t('analysis.signInToSave')}
            </button>
          </div>

          {saveSuccess && (
            <div className="fade-in px-6 py-2 bg-sage-100 text-sage-700 rounded-full font-bold text-sm shadow-sm flex items-center">
              <Check className="w-4 h-4 mr-2" />
              {t('analysis.saveSuccess')}
            </div>
          )}
        </div>

        {!isSubscribed ? (
          <div className="max-w-xl mx-auto px-4">
            <form onSubmit={handleSubscribe} className="bg-white p-2 pl-6 rounded-full shadow-soft border border-gray-100 flex items-center">
              <Mail className="w-5 h-5 text-gray-400 mr-3 flex-shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('newsletter.emailPlaceholder')}
                className="flex-1 bg-transparent border-none focus:ring-0 text-gray-600 placeholder-gray-400"
                required
                disabled={isSubmitting}
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-gray-900 text-white px-6 py-2 rounded-full text-sm font-bold tracking-wide hover:bg-gray-800 transition-all"
              >
                {t('newsletter.subscribe')}
              </button>
            </form>
            {error && (
              <p className="text-center text-rose-500 text-sm mt-3 font-medium bg-rose-50 inline-block py-1 px-3 rounded-full mx-auto block w-fit">
                {error}
              </p>
            )}
          </div>
        ) : (
          <div className="text-center text-sage-600 font-bold bg-sage-50 py-3 px-6 rounded-full inline-block mx-auto flex items-center w-fit">
            <Check className="w-5 h-5 mr-2" />
            {t('newsletter.subscribed')}
          </div>
        )}
      </div>
    </div>
  );
}