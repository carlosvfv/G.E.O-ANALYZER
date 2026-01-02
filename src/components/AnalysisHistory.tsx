import React from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, Activity, ArrowRight, Trash2 } from 'lucide-react';
import type { Analysis } from '../types';

interface AnalysisHistoryProps {
  analyses: Analysis[];
  onClose: () => void;
  onSelectAnalysis: (analysis: Analysis) => void;
  onDeleteAnalysis: (id: string) => void;
}

export function AnalysisHistory({ analyses, onClose, onSelectAnalysis, onDeleteAnalysis }: AnalysisHistoryProps) {
  const { t } = useTranslation();

  if (analyses.length === 0) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-600">{t('history.noAnalyses')}</p>
      </div>
    );
  }

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm(t('history.confirmDelete'))) {
      onDeleteAnalysis(id);
    }
  };

  return (
    <div className="space-y-4">
      {analyses.map((analysis) => (
        <button
          key={analysis.id}
          onClick={() => onSelectAnalysis(analysis)}
          className="w-full p-4 bg-white hover:bg-gray-50 border border-gray-200 transition-colors group"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center text-sm text-gray-500 mb-3">
                <Calendar className="w-4 h-4 mr-2" />
                <span>{analysis.analysisDate}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  <img 
                    src={analysis.imageUrl} 
                    alt="Ultrasound" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-left font-light mb-2 line-clamp-2">
                    {analysis.diagnosis}
                  </p>
                  <div className="flex items-center text-sm text-gray-500">
                    <Activity className="w-4 h-4 mr-2" />
                    {t('analysis.confidence')}: {analysis.confidence}%
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => handleDelete(e, analysis.id)}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                title={t('history.delete')}
              >
                <Trash2 className="w-5 h-5" />
              </button>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}