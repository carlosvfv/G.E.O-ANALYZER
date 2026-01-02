import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';
import type { PregnancyQuestions } from '../types';

interface PregnancyQuestionnaireProps {
  onSubmit: (answers: PregnancyQuestions) => void;
  initialData?: PregnancyQuestions | null;
}

export default function PregnancyQuestionnaire({ onSubmit, initialData }: PregnancyQuestionnaireProps) {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [answers, setAnswers] = useState<PregnancyQuestions>(
    initialData || {
      gestationalWeek: '',
      previousUltrasounds: '',
      babyGender: '',
      symptoms: '',
      geneticHistory: '',
      dueDate: '',
      additionalTests: '',
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(answers);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setAnswers(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="bg-white rounded-3xl p-8 shadow-soft">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2 group">
            <label className="text-sm font-bold text-gray-500 group-focus-within:text-rose-500 transition-colors uppercase tracking-wide">
              {t('questionnaire.gestationalWeek')}
            </label>
            <input
              type="text"
              name="gestationalWeek"
              value={answers.gestationalWeek}
              onChange={handleChange}
              className="input-minimal"
              placeholder="Ej. 24 semanas"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2 group">
            <label className="text-sm font-bold text-gray-500 group-focus-within:text-rose-500 transition-colors uppercase tracking-wide">
              {t('questionnaire.previousUltrasounds')}
            </label>
            <input
              type="text"
              name="previousUltrasounds"
              value={answers.previousUltrasounds}
              onChange={handleChange}
              className="input-minimal"
              placeholder="Ej. 2"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2 group">
            <label className="text-sm font-bold text-gray-500 group-focus-within:text-rose-500 transition-colors uppercase tracking-wide">
              {t('questionnaire.babyGender')}
            </label>
            <input
              type="text"
              name="babyGender"
              value={answers.babyGender}
              onChange={handleChange}
              className="input-minimal"
              placeholder="Niño / Niña / Sorpresa"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2 group">
            <label className="text-sm font-bold text-gray-500 group-focus-within:text-rose-500 transition-colors uppercase tracking-wide">
              {t('questionnaire.symptoms')}
            </label>
            <textarea
              name="symptoms"
              value={answers.symptoms}
              onChange={handleChange}
              className="input-minimal min-h-[56px] py-3 resize-none"
              placeholder="¿Cómo te has sentido?"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2 group">
            <label className="text-sm font-bold text-gray-500 group-focus-within:text-rose-500 transition-colors uppercase tracking-wide">
              {t('questionnaire.geneticHistory')}
            </label>
            <input
              type="text"
              name="geneticHistory"
              value={answers.geneticHistory}
              onChange={handleChange}
              className="input-minimal"
              placeholder="Ninguno conocido"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2 group">
            <label className="text-sm font-bold text-gray-500 group-focus-within:text-rose-500 transition-colors uppercase tracking-wide">
              {t('questionnaire.dueDate')}
            </label>
            <input
              type="text"
              name="dueDate"
              value={answers.dueDate}
              onChange={handleChange}
              className="input-minimal"
              placeholder="DD/MM/AAAA"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2 md:col-span-2 group">
            <label className="text-sm font-bold text-gray-500 group-focus-within:text-rose-500 transition-colors uppercase tracking-wide">
              {t('questionnaire.additionalTests')}
            </label>
            <input
              type="text"
              name="additionalTests"
              value={answers.additionalTests}
              onChange={handleChange}
              className="input-minimal"
              placeholder="Ej. Cribado combinado (opcional)"
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="flex justify-center pt-8">
          <button
            type="submit"
            disabled={isSubmitting}
            className="button-minimal-inverse min-w-[300px] flex items-center justify-center shadow-lg hover:shadow-glow transform hover:-translate-y-1 transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                {t('analysis.loading')}
              </>
            ) : (
              t('questionnaire.submit')
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export { PregnancyQuestionnaire }