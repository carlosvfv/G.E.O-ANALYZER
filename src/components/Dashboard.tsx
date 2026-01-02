import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity, Calendar, TrendingUp, Baby, History, X, RefreshCw, LogIn } from 'lucide-react';
import { AnalysisHistory } from './AnalysisHistory';
import { PregnancyJourneySummary } from './PregnancyJourneySummary';
import type { Analysis } from '../types';

interface DashboardProps {
  analyses: Analysis[];
  onSelectAnalysis: (analysis: Analysis) => void;
  onDeleteAnalysis: (id: string) => void;
  onShowHistory: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  isAuthenticated: boolean;
  onSignIn: () => void;
  isLoading: boolean;
}

export function Dashboard({
  analyses,
  onSelectAnalysis,
  onDeleteAnalysis,
  onShowHistory,
  onRefresh,
  isRefreshing,
  isAuthenticated,
  onSignIn,
  isLoading
}: DashboardProps) {
  const { t, i18n } = useTranslation();
  const [showFullHistory, setShowFullHistory] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6">
        <div className="text-center max-w-lg mx-auto">
          <div className="w-20 h-20 mx-auto mb-12 bg-gray-50 rounded-full flex items-center justify-center">
            <LogIn className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-3xl font-extralight mb-6 tracking-tight text-gray-900">
            {t('auth.signIn')}
          </h2>
          <p className="text-lg text-gray-500 mb-12 font-light leading-relaxed">
            {t('dashboard.signInMessage')}
          </p>
          <button
            onClick={onSignIn}
            className="px-12 py-4 bg-gray-900 text-white hover:bg-gray-800 transition-all duration-300 text-sm font-light tracking-wider uppercase"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            {t('auth.signIn')}
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border border-gray-200 border-t-gray-900"></div>
      </div>
    );
  }

  if (analyses.length === 0 && !isRefreshing) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6">
        <div className="text-center max-w-lg mx-auto">
          <div className="w-20 h-20 mx-auto mb-12 bg-gray-50 rounded-full flex items-center justify-center">
            <Activity className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-3xl font-extralight mb-6 tracking-tight text-gray-900">
            {t('history.noAnalyses')}
          </h2>
        </div>
      </div>
    );
  }

  const getConfidenceAverage = () => {
    if (analyses.length === 0) return 0;
    return Math.round(analyses.reduce((acc, curr) => acc + curr.confidence, 0) / analyses.length);
  };

  const getLatestAnalyses = () => {
    return analyses.slice(0, 5);
  };

  const getWeeklyProgress = () => {
    const today = new Date();
    const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    return analyses.filter(analysis => new Date(analysis.created_at!) >= lastWeek).length;
  };

  const getChartData = () => {
    return analyses.slice(-10).map(analysis => ({
      confidence: analysis.confidence,
      date: new Date(analysis.created_at || analysis.analysisDate).toLocaleDateString(),
    }));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h2 className="text-4xl text-rose-600 mb-2 font-display">
            {isAuthenticated ? 'Hola, Mamá 👋' : t('dashboard.title')}
          </h2>
          <p className="text-xl text-gray-500 font-medium">
            {isAuthenticated ? 'Aquí tienes el diario de crecimiento de tu bebé.' : t('dashboard.welcome')}
          </p>
        </div>
        {!isAuthenticated && (
          <button
            onClick={onSignIn}
            className="button-minimal-inverse shadow-glow flex items-center"
          >
            <span className="mr-2">🔐</span>
            {t('auth.signIn')}
          </button>
        )}
      </div>

      {/* Chart Section */}
      <div className="mb-20">
        <div className="bg-white">
          <div className="flex items-center justify-between p-12 border-b border-gray-50">
            <div>
              <h3 className="text-3xl lg:text-4xl font-thin tracking-tighter text-gray-900 mb-3">
                {t('dashboard.confidenceChart')}
              </h3>
              <p className="text-sm font-normal text-gray-400 tracking-wide">
                {t('dashboard.lastTenAnalyses')}
              </p>
            </div>
            <button
              onClick={() => setShowFullHistory(true)}
              className="text-sm font-normal tracking-wide text-gray-500 hover:text-gray-900 transition-colors duration-300 px-8 py-4 border border-gray-200 hover:border-gray-900"
            >
              {t('history.viewAll')}
            </button>
          </div>

          <div className="p-12">
            <div className="relative h-96 lg:h-[28rem]">
              {/* Y-axis labels */}
              <div className="absolute left-0 top-0 bottom-0 w-20 flex flex-col justify-between text-xs font-normal text-gray-300 tracking-wider">
                <span>100%</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>0%</span>
              </div>

              {/* Chart area */}
              <div className="absolute left-24 right-0 top-0 bottom-0">
                <div className="h-full flex items-end space-x-3 lg:space-x-6">
                  {getChartData().map((data, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center group">
                      <div
                        className="w-full bg-gray-900 hover:bg-gray-600 transition-all duration-500 cursor-pointer relative"
                        style={{ height: `${data.confidence}%` }}
                        title={`${data.confidence}% - ${data.date}`}
                      >
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-6 px-6 py-3 bg-gray-900 text-white text-xs font-normal opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
                          {data.confidence}% - {data.date}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between mb-8">
                  <Activity className="w-6 h-6 text-gray-300" />
                </div>
                <div className="flex items-center justify-between mb-8">
                  <Baby className="w-6 h-6 text-gray-300" />
                </div>

                {/* Grid lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  {[0, 1, 2, 3, 4].map((_, i) => (
                    <div key={i} className="border-t border-gray-25 w-full" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full History Modal */}
      {showFullHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-20 flex items-center justify-center z-50 p-8">
          <div className="flex items-center justify-between mb-8">
            <Calendar className="w-6 h-6 text-gray-300" />
          </div>
          <div className="relative bg-white max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-12 border-b border-gray-50">
              <div>
                <h2 className="text-3xl lg:text-4xl font-thin tracking-tighter text-gray-900 mb-3">
                  {t('history.title')}
                </h2>
                <div className="w-16 h-px bg-gray-200"></div>
              </div>
              <button
                onClick={() => setShowFullHistory(false)}
                className="w-12 h-12 flex items-center justify-center text-gray-300 hover:text-gray-900 transition-colors duration-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-12">
              <AnalysisHistory
                analyses={analyses}
                onSelectAnalysis={onSelectAnalysis}
                onDeleteAnalysis={onDeleteAnalysis}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}