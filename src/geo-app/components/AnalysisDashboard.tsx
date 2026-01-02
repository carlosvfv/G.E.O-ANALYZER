import { useState } from 'react';
import { ArrowLeft, CheckCircle2, AlertTriangle, XCircle, Share2, Download, Zap } from 'lucide-react';
import { SolutionModal } from './SolutionModal';

interface AnalysisDashboardProps {
  results: any;
  onReset: () => void;
}

export function AnalysisDashboard({ results, onReset }: AnalysisDashboardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingFix, setLoadingFix] = useState(false);
  const [fixCode, setFixCode] = useState<string | null>(null);
  const [currentIssue, setCurrentIssue] = useState('');

  const handleFix = async (issue: string) => {
    setCurrentIssue(issue);
    setModalOpen(true);
    setLoadingFix(true);
    setFixCode(null);

    try {
      const response = await fetch('http://localhost:3000/fix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issue,
          context: results.url
        })
      });
      const data = await response.json();
      setFixCode(data.code);
    } catch (error) {
      setFixCode('Error generating solution. Please try again.');
    } finally {
      setLoadingFix(false);
    }
  };

  const getGrade = (score: number) => {
    if (score >= 90) return { label: 'A+', color: 'text-green-400' };
    if (score >= 80) return { label: 'A', color: 'text-green-400' };
    if (score >= 70) return { label: 'B', color: 'text-yellow-400' };
    return { label: 'C', color: 'text-red-400' };
  };

  const grade = getGrade(results.score);

  return (
    <div className="w-full max-w-6xl mx-auto animate-fade-in pb-20">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onReset}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Search
        </button>
        <div className="flex gap-3">
          <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
            <Share2 className="w-5 h-5 text-gray-300" />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition-colors text-sm font-semibold">
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Score Card */}
        <div className="lg:col-span-2 space-y-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#13131f] border border-white/10 p-8">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-3xl font-bold mb-2">Overall GEO Score</h2>
                <p className="text-gray-400">Estimated visibility in AI Engines</p>
              </div>
              <div className={`text-6xl font-black ${grade.color}`}>
                {results.score}<span className="text-2xl text-gray-500">/100</span>
              </div>
            </div>

            <div className="mt-8 relative h-4 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 transition-all duration-1000 ease-out"
                style={{ width: `${results.score}%` }}
              />
            </div>
            <div className="mt-6 grid grid-cols-4 gap-4 text-center">
              <div className="p-4 rounded-2xl bg-white/5">
                <div className="text-2xl font-bold text-indigo-400">{results.metrics.aiReadability}%</div>
                <div className="text-xs text-gray-500 mt-1">Readability</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/5">
                <div className="text-2xl font-bold text-purple-400">{results.metrics.semanticClarity}%</div>
                <div className="text-xs text-gray-500 mt-1">Clarity</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/5">
                <div className="text-2xl font-bold text-pink-400">{results.metrics.schemaPresence}%</div>
                <div className="text-xs text-gray-500 mt-1">Schema</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/5">
                <div className="text-2xl font-bold text-yellow-400">{results.metrics.citationAuthority}%</div>
                <div className="text-xs text-gray-500 mt-1">Authority</div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-[#13131f] border border-white/10 p-8">
            <h3 className="text-xl font-bold mb-6">Optimization Checklist</h3>
            <div className="space-y-4">
              {results.tips?.map((item: any, i: number) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                  {item.status === 'success' && <CheckCircle2 className="w-6 h-6 text-green-500 shrink-0" />}
                  {item.status === 'warning' && <AlertTriangle className="w-6 h-6 text-yellow-500 shrink-0" />}
                  {item.status === 'error' && <XCircle className="w-6 h-6 text-red-500 shrink-0" />}
                  <span className="text-sm font-medium text-gray-300 flex-1">{item.text}</span>
                  {item.status !== 'success' && (
                    <button
                      onClick={() => handleFix(item.text)}
                      className="px-3 py-1 text-xs font-bold bg-indigo-500/10 text-indigo-400 rounded-lg hover:bg-indigo-500/20 transition-colors"
                    >
                      Fix Issue
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <div className="rounded-3xl bg-[#13131f] border border-white/10 p-6">
            <h3 className="text-lg font-bold mb-4">AI Platform Reach</h3>
            <div className="space-y-6">
              {[
                { name: 'Google Gemini', val: results.platforms?.gemini || 0, color: 'bg-blue-500' },
                { name: 'ChatGPT', val: results.platforms?.chatgpt || 0, color: 'bg-green-500' },
                { name: 'Perplexity', val: results.platforms?.perplexity || 0, color: 'bg-purple-500' },
              ].map((platform) => (
                <div key={platform.name}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">{platform.name}</span>
                    <span className="font-bold text-white">{platform.val}%</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${platform.color}`}
                      style={{ width: `${platform.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pro CTAs... */}
          <div className="rounded-3xl bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border border-indigo-500/20 p-6 text-center">
            <div className="w-16 h-16 bg-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/30">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Unlock Pro Analysis</h3>
            <p className="text-sm text-gray-300 mb-6">
              Get deep-dive entity analysis, competitor tracking, and auto-fix code generation.
            </p>
            <button className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors">
              Upgrade Plan
            </button>
          </div>
        </div>
      </div>

      <SolutionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        isLoading={loadingFix}
        code={fixCode}
        issue={currentIssue}
      />
    </div>
  );
}
