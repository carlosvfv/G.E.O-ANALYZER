import React from 'react';
import { useTranslation } from 'react-i18next';
import { Baby, Calendar, Heart, Star, Trophy, Clock, Target, ChevronRight, ChevronDown, ChevronUp, X } from 'lucide-react';
import type { Analysis } from '../types';

interface PregnancyJourneySummaryProps {
  analyses: Analysis[];
  onSelectAnalysis?: (analysis: Analysis) => void;
}

export function PregnancyJourneySummary({ analyses, onSelectAnalysis }: PregnancyJourneySummaryProps) {
  const { t, i18n } = useTranslation();
  const [expandedTrimester, setExpandedTrimester] = React.useState<number | null>(null);
  const [selectedTrimester, setSelectedTrimester] = React.useState<number | null>(null);

  if (analyses.length === 0) {
    return null;
  }

  // Sort analyses by study date and get the latest one
  const sortedAnalyses = [...analyses].sort((a, b) => {
    const dateA = new Date(a.studyDate || a.analysisDate);
    const dateB = new Date(b.studyDate || b.analysisDate);
    return dateA.getTime() - dateB.getTime(); // Ascending order for timeline
  });

  const latestAnalysis = sortedAnalyses[sortedAnalyses.length - 1];
  
  // Get the gestational week from the latest analysis
  const currentWeek = latestAnalysis.gestationalWeek || 
    parseInt(latestAnalysis.pregnancyDetails?.gestationalWeek || '0');

  // Get the first analysis week for progress calculation
  const firstAnalysis = sortedAnalyses[0];
  const firstWeek = firstAnalysis.gestationalWeek || 
    parseInt(firstAnalysis.pregnancyDetails?.gestationalWeek || '0');

  // Calculate due date based on current gestational week
  const calculateDueDate = (currentWeek: number): string => {
    const totalWeeks = 40; // Full term pregnancy
    const remainingWeeks = totalWeeks - currentWeek;
    const today = new Date();
    const dueDate = new Date(today.getTime() + (remainingWeeks * 7 * 24 * 60 * 60 * 1000));
    
    return dueDate.toLocaleDateString(i18n.language, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const dueDate = latestAnalysis.pregnancyDetails?.dueDate || calculateDueDate(currentWeek);

  const getMilestoneMessage = (week: number) => {
    if (week >= 37) {
      return {
        icon: Trophy,
        title: t('journey.fullTerm'),
        message: t('journey.fullTermMessage'),
        color: 'from-green-400 to-emerald-500',
        bgColor: 'from-green-50 to-emerald-50',
        dotColor: 'bg-green-500',
        borderColor: 'border-green-200'
      };
    } else if (week >= 28) {
      return {
        icon: Star,
        title: t('journey.thirdTrimester'),
        message: t('journey.thirdTrimesterMessage'),
        color: 'from-blue-400 to-indigo-500',
        bgColor: 'from-blue-50 to-indigo-50',
        dotColor: 'bg-blue-500',
        borderColor: 'border-blue-200'
      };
    } else if (week >= 13) {
      return {
        icon: Heart,
        title: t('journey.secondTrimester'),
        message: t('journey.secondTrimesterMessage'),
        color: 'from-purple-400 to-pink-500',
        bgColor: 'from-purple-50 to-pink-50',
        dotColor: 'bg-purple-500',
        borderColor: 'border-purple-200'
      };
    } else {
      return {
        icon: Baby,
        title: t('journey.firstTrimester'),
        message: t('journey.firstTrimesterMessage'),
        color: 'from-pink-400 to-rose-500',
        bgColor: 'from-pink-50 to-rose-50',
        dotColor: 'bg-pink-500',
        borderColor: 'border-pink-200'
      };
    }
  };

  const milestone = getMilestoneMessage(currentWeek);
  const MilestoneIcon = milestone.icon;

  return (
    <div className="bg-white border border-gray-100 p-6 lg:p-8 mb-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-2xl lg:text-3xl font-light text-center mb-4">
            {milestone.title}
          </h2>
          <p className="text-lg text-gray-600 text-center font-light max-w-2xl mx-auto">
            {milestone.message}
          </p>
        </div>

        {/* Horizontal Timeline */}
        <div className="space-y-12">
          <h3 className="text-2xl font-light text-center">
            {t('journey.developmentTimeline')}
          </h3>
          
          {/* Trimester Timeline */}
          <div className="relative w-full max-w-5xl mx-auto px-8 sm:px-12">
            {/* Main timeline line */}
            <div className="absolute top-16 sm:top-20 left-8 sm:left-12 right-8 sm:right-12 h-1 sm:h-2 bg-gradient-to-r from-pink-200 via-purple-200 via-blue-200 to-green-200 rounded-full"></div>
            
            {/* Active progress line */}
            <div 
              className="absolute top-16 sm:top-20 left-8 sm:left-12 h-1 sm:h-2 bg-gradient-to-r from-pink-500 via-purple-500 via-blue-500 to-green-500 rounded-full transition-all duration-1000 ease-out"
              style={{ 
                width: `calc(${Math.min((currentWeek / 40) * 100, 100)}% * (100% - 6rem) / 100% + 0rem)`
              }}
            ></div>
            
            {/* Trimester markers */}
            <div className="relative z-10 h-32 sm:h-40">
              {(() => {
                // Group analyses by trimester
                const firstTrimester = sortedAnalyses.filter(a => {
                  const week = a.gestationalWeek || parseInt(a.pregnancyDetails?.gestationalWeek || '0');
                  return week > 0 && week <= 12;
                });
                const secondTrimester = sortedAnalyses.filter(a => {
                  const week = a.gestationalWeek || parseInt(a.pregnancyDetails?.gestationalWeek || '0');
                  return week >= 13 && week <= 27;
                });
                const thirdTrimester = sortedAnalyses.filter(a => {
                  const week = a.gestationalWeek || parseInt(a.pregnancyDetails?.gestationalWeek || '0');
                  return week >= 28 && week <= 40;
                });

                const trimesters = [
                  {
                    name: t('journey.firstTrimester'),
                    icon: <img src="/creame-1-icono-por-separado-para-una-app-que-muest copy copy.png" alt="First trimester" className="w-12 h-12 object-contain" />,
                    weeks: '1-12',
                    analyses: firstTrimester,
                    color: 'from-pink-400 to-rose-500',
                    bgColor: 'from-pink-50 to-rose-50',
                    borderColor: 'border-pink-200',
                    position: '8%'
                  },
                  {
                    name: t('journey.secondTrimester'),
                    icon: <img src="/creame-1-icono-por-separado-para-una-app-que-muest (1).png" alt="Second trimester" className="w-12 h-12 object-contain" />,
                    weeks: '13-27',
                    analyses: secondTrimester,
                    color: 'from-purple-400 to-pink-500',
                    bgColor: 'from-purple-50 to-pink-50',
                    borderColor: 'border-purple-200',
                    position: '35%'
                  },
                  {
                    name: t('journey.thirdTrimester'),
                    icon: <img src="/creame-1-icono-por-separado-para-una-app-que-muest (2).png" alt="Third trimester" className="w-12 h-12 object-contain" />,
                    weeks: '28-40',
                    analyses: thirdTrimester,
                    color: 'from-blue-400 to-indigo-500',
                    bgColor: 'from-blue-50 to-indigo-50',
                    borderColor: 'border-blue-200',
                    position: '70%'
                  },
                  {
                    name: t('journey.dueDate'),
                    icon: <img src="/creame-1-icono-por-separado-para-una-app-que-muest (3).png" alt="Due date" className="w-12 h-12 object-contain" />,
                    weeks: '40',
                    analyses: [],
                    color: 'from-green-400 to-emerald-500',
                    bgColor: 'from-green-50 to-emerald-50',
                    borderColor: 'border-green-200',
                    position: '92%'
                  }
                ];

                return trimesters.map((trimester, index) => {
                  const isActive = (() => {
                    if (index === 0) return currentWeek <= 12;
                    if (index === 1) return currentWeek >= 13 && currentWeek <= 27;
                    if (index === 2) return currentWeek >= 28 && currentWeek <= 40;
                    return currentWeek >= 40;
                  })();

                  return (
                    <div 
                      key={index}
                      className="absolute flex flex-col items-center"
                      style={{ 
                        left: trimester.position,
                        transform: 'translateX(-50%)'
                      }}
                    >
                      {/* Timeline dot */}
                      <button 
                        onClick={() => setSelectedTrimester(index)}
                        className="relative mb-4 sm:mb-6 group cursor-pointer focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-50 rounded-full"
                      >
                        <div className={`
                          w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full 
                          bg-gradient-to-br ${trimester.color}
                          flex items-center justify-center text-white 
                          shadow-lg group-hover:shadow-xl
                          border-2 sm:border-3 border-white relative z-10
                          ${isActive ? 'animate-pulse scale-105 sm:scale-110' : 'scale-100 group-hover:scale-105'}
                          transition-all duration-300 ease-out
                        `}>
                          <div className="flex items-center justify-center">
                            {trimester.icon}
                          </div>
                        </div>
                        
                        {/* Analysis count badge */}
                        {trimester.analyses.length > 0 && (
                          <div className="absolute -top-1 sm:-top-2 -right-1 sm:-right-2 w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 bg-gray-900 text-white rounded-full flex items-center justify-center text-xs sm:text-sm font-medium z-20 shadow-md">
                            {trimester.analyses.length}
                          </div>
                        )}
                        
                        {/* Active indicator */}
                        {isActive && (
                          <div className={`
                            absolute top-0 left-0 w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full 
                            bg-gradient-to-br ${trimester.color} opacity-30 animate-ping
                          `}></div>
                        )}
                      </button>
                      
                      {/* Trimester label */}
                      <div className="text-center mt-2 sm:mt-3 max-w-20 sm:max-w-24">
                        <h4 className="text-xs sm:text-sm font-light text-gray-700 leading-tight">
                          {trimester.name}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1">
                          {trimester.weeks === '40' ? t('journey.week') + ' 40' : t('journey.week') + 's ' + trimester.weeks}
                        </p>
                      </div>
                    </div>
                  );
                });
              })()}
            </div>
            
            {/* Week markers */}
          </div>
        </div>
      </div>
      
      {/* Trimester Popup Modal */}
      {selectedTrimester !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="relative bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
            {(() => {
              const trimester = [
                {
                  name: t('journey.firstTrimester'),
                  icon: <div className="w-3 h-3 rounded-full bg-white"></div>,
                  weeks: '1-12',
                  analyses: analyses.filter(a => {
                    const week = a.gestationalWeek || parseInt(a.pregnancyDetails?.gestationalWeek || '0');
                    return week > 0 && week <= 12;
                  }),
                  color: 'from-pink-400 to-rose-500',
                  bgColor: 'from-pink-50 to-rose-50',
                  borderColor: 'border-pink-200'
                },
                {
                  name: t('journey.secondTrimester'),
                  icon: <div className="w-4 h-4 rounded-full bg-white"></div>,
                  weeks: '13-27',
                  analyses: analyses.filter(a => {
                    const week = a.gestationalWeek || parseInt(a.pregnancyDetails?.gestationalWeek || '0');
                    return week >= 13 && week <= 27;
                  }),
                  color: 'from-purple-400 to-pink-500',
                  bgColor: 'from-purple-50 to-pink-50',
                  borderColor: 'border-purple-200'
                },
                {
                  name: t('journey.thirdTrimester'),
                  icon: <div className="w-5 h-5 rounded-full bg-white"></div>,
                  weeks: '28-40',
                  analyses: analyses.filter(a => {
                    const week = a.gestationalWeek || parseInt(a.pregnancyDetails?.gestationalWeek || '0');
                    return week >= 28 && week <= 40;
                  }),
                  color: 'from-blue-400 to-indigo-500',
                  bgColor: 'from-blue-50 to-indigo-50',
                  borderColor: 'border-blue-200'
                },
                {
                  name: t('journey.dueDate'),
                  icon: <div className="w-6 h-6 rounded-full bg-white border-2 border-white shadow-sm"></div>,
                  weeks: '40',
                  analyses: [],
                  color: 'from-green-400 to-emerald-500',
                  bgColor: 'from-green-50 to-emerald-50',
                  borderColor: 'border-green-200'
                }
              ][selectedTrimester];
              
              const isActive = (() => {
                if (selectedTrimester === 0) return currentWeek <= 12;
                if (selectedTrimester === 1) return currentWeek >= 13 && currentWeek <= 27;
                if (selectedTrimester === 2) return currentWeek >= 28 && currentWeek <= 40;
                return currentWeek >= 40;
              })();

              return (
                <>
                  {/* Close button */}
                  <button
                    onClick={() => setSelectedTrimester(null)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-10"
                  >
                    <X className="w-6 h-6" />
                  </button>
                  
                  {/* Header */}
                  <div className={`bg-gradient-to-br ${trimester.bgColor} p-6 rounded-t-lg border-b-2 ${trimester.borderColor}`}>
                    <div className="flex items-center justify-center mb-4">
                      <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${trimester.color} flex items-center justify-center text-white shadow-lg`}>
                        <div className="flex items-center justify-center">
                          {trimester.icon}
                        </div>
                      </div>
                    </div>
                    <div className="text-center">
                      <h3 className="text-xl font-light text-gray-900 mb-2">
                        {trimester.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {trimester.weeks === '40' ? t('journey.week') + ' 40' : t('journey.week') + 's ' + trimester.weeks}
                      </p>
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Análisis realizados:</span>
                        <span className="text-2xl font-light text-gray-900">
                          {trimester.analyses.length}
                        </span>
                      </div>
                      
                      {/* Current week indicator */}
                      {isActive && (
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <div className="text-center">
                            <div className="text-sm text-gray-600 mb-1">Semana actual:</div>
                            <div className="text-xl font-light text-gray-900">{currentWeek}</div>
                          </div>
                        </div>
                      )}
                      
                      {/* Studies list */}
                      {trimester.analyses.length > 0 && (
                        <div className="border-t border-gray-200 pt-4">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-gray-600">Estudios realizados:</span>
                            <button
                              onClick={() => setExpandedTrimester(expandedTrimester === selectedTrimester ? null : selectedTrimester)}
                              className="flex items-center text-xs text-gray-500 hover:text-gray-700 transition-colors"
                            >
                              {expandedTrimester === selectedTrimester ? (
                                <>
                                  <span className="mr-1">Ocultar</span>
                                  <ChevronUp className="w-4 h-4" />
                                </>
                              ) : (
                                <>
                                  <span className="mr-1">Ver todos</span>
                                  <ChevronDown className="w-4 h-4" />
                                </>
                              )}
                            </button>
                          </div>
                          
                          {expandedTrimester === selectedTrimester && (
                            <div className="space-y-2 animate-fade-in">
                              {trimester.analyses.map((analysis) => {
                                const week = analysis.gestationalWeek || 
                                  parseInt(analysis.pregnancyDetails?.gestationalWeek || '0');
                                return (
                                  <button
                                    key={analysis.id}
                                    onClick={() => {
                                      onSelectAnalysis?.(analysis);
                                      setSelectedTrimester(null);
                                    }}
                                    className="w-full text-left p-3 hover:bg-gray-50 rounded-lg transition-colors border border-gray-100 hover:border-gray-200"
                                  >
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-sm font-medium text-gray-900">
                                        Semana {week}
                                      </span>
                                      <span className="text-sm text-gray-500">
                                        {analysis.confidence}% confianza
                                      </span>
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      {analysis.analysisDate}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                      
                      {trimester.analyses.length === 0 && selectedTrimester !== 3 && (
                        <div className="text-center py-8 text-gray-500">
                          <div className="text-sm">No hay análisis en este trimestre</div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}