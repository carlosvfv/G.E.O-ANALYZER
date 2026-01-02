import { useState } from 'react';
import { HeroInput } from './components/HeroInput';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { Sparkles, Activity, ShieldCheck, Zap } from 'lucide-react';

export function GeoApp() {
    const [analyzing, setAnalyzing] = useState(false);
    const [results, setResults] = useState<any>(null);
    const [timer, setTimer] = useState(0);

    const handleAnalyze = async (url: string) => {
        setAnalyzing(true);
        setResults(null);
        setTimer(0);

        const interval = setInterval(() => {
            setTimer(prev => prev < 95 ? prev + 1 : prev);
        }, 300);

        try {
            const response = await fetch('http://localhost:3000/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });

            const data = await response.json();
            if (!response.ok) {
                if (response.status === 500 && data.error === 'AI Analysis failed. Please try again later.') {
                    throw new Error("DeepSeek API: Saldo insuficiente o límite alcanzado (Error 402). Por favor, revisa tus créditos.");
                }
                throw new Error(data.error || 'Server error occurred');
            }

            setResults(data);
        } catch (error: any) {
            console.error(error);
            alert(`Error de Análisis: ${error.message}`);
        } finally {
            clearInterval(interval);
            setAnalyzing(false);
        }
    };
    return (
        <div className="min-h-screen bg-[#0a0a0f] text-white selection:bg-indigo-500 selection:text-white font-sans overflow-x-hidden">
            {/* Dynamic Background */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px] animate-pulse delay-1000" />
            </div>

            {/* Navbar */}
            <nav className="relative z-50 flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg shadow-lg shadow-indigo-500/20">
                        <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                        GEO
                    </span>
                </div>
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
                    <a href="#" className="hover:text-white transition-colors">Features</a>
                    <a href="#" className="hover:text-white transition-colors">Methodology</a>
                    <a href="#" className="hover:text-white transition-colors">Enterprise</a>
                </div>
                <button className="px-5 py-2.5 text-sm font-semibold text-white bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-all backdrop-blur-sm">
                    Get API Key
                </button>
            </nav>

            {/* Main Content */}
            <main className="relative z-10 flex flex-col items-center justify-center min-h-[80vh] px-4">
                {!results && !analyzing ? (
                    <div className="w-full max-w-4xl mx-auto text-center space-y-12">
                        <div className="space-y-6">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
                                <Zap className="w-3 h-3" />
                                <span>Generative Engine Optimization</span>
                            </div>
                            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight">
                                Rank #1 in <br />
                                <span className="bg-clip-text text-transparent bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400">
                                    AI Search Results
                                </span>
                            </h1>
                            <p className="max-w-2xl mx-auto text-lg text-gray-400 leading-relaxed">
                                Optimize your content for Gemini, ChatGPT, and Perplexity.
                                Measure your semantic authority and dominate the new era of search.
                            </p>
                        </div>

                        <HeroInput onAnalyze={handleAnalyze} />

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
                            {[
                                { icon: Activity, title: 'Real-time Scoring', desc: 'Live analysis of AI readability metrics.' },
                                { icon: ShieldCheck, title: 'Semantic Authority', desc: 'Ensure your content is cited as truth.' },
                                { icon: Zap, title: 'Instant Optimization', desc: 'Get code-ready actionable fixes.' },
                            ].map((item, i) => (
                                <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all text-left">
                                    <item.icon className="w-8 h-8 text-indigo-400 mb-4" />
                                    <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                                    <p className="text-sm text-gray-400">{item.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : analyzing ? (
                    <div className="flex flex-col items-center justify-center space-y-8">
                        <div className="relative w-24 h-24">
                            <div className="absolute inset-0 border-4 border-indigo-500/30 rounded-full" />
                            <div
                                className="absolute inset-0 border-t-4 border-indigo-500 rounded-full animate-spin"
                                style={{ transform: `rotate(${timer * 3.6}deg)` }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-indigo-400">
                                {timer}%
                            </div>
                        </div>
                        <div className="text-center space-y-2">
                            <h3 className="text-2xl font-bold">DeepSeek is Thinking...</h3>
                            <p className="text-gray-400 animate-pulse">Scanning semantic structures and entity relationships</p>
                            <p className="text-xs text-indigo-500 font-mono tracking-widest mt-4">ESTIMATED TIME: ~15s</p>
                        </div>
                    </div>
                ) : (
                    <AnalysisDashboard results={results} onReset={() => setResults(null)} />
                )}
            </main>

            {/* Footer */}
            <footer className="relative z-10 w-full border-t border-white/5 py-8 mt-auto">
                <div className="max-w-7xl mx-auto px-6 text-center text-gray-500 text-sm">
                    <p>© 2024 GEO. Built for the AI Era.</p>
                </div>
            </footer>
        </div>
    );
}
