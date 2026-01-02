import React, { useState } from 'react';
import { ArrowRight, Globe } from 'lucide-react';

interface HeroInputProps {
    onAnalyze: (url: string) => void;
}

export function HeroInput({ onAnalyze }: HeroInputProps) {
    const [url, setUrl] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (url) onAnalyze(url);
    };

    return (
        <div className="relative w-full max-w-2xl mx-auto group">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-[20px] opacity-70 blur-lg group-hover:opacity-100 transition duration-1000 group-hover:duration-200 pointer-events-none" />
            <form
                onSubmit={handleSubmit}
                className="relative z-10 flex items-center bg-[#0d0d12] border border-white/10 rounded-2xl p-2 shadow-2xl"
            >
                <div className="pl-4 pr-3 text-gray-400">
                    <Globe className="w-6 h-6" />
                </div>
                <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    autoFocus
                    placeholder="Enter your website URL (e.g. yourbusiness.com)"
                    className="flex-1 bg-transparent text-white placeholder-gray-500 text-lg outline-none py-4 px-2"
                />
                <button
                    type="submit"
                    disabled={!url}
                    className="ml-2 px-8 py-4 bg-white text-black font-bold rounded-xl hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    Analyze
                    <ArrowRight className="w-5 h-5" />
                </button>
            </form>

            <div className="absolute top-full left-0 right-0 mt-4 flex justify-center gap-4 text-xs text-gray-500">
                <span>Supported Engines:</span>
                <span className="flex items-center gap-1 text-gray-400"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full" /> Gemini</span>
                <span className="flex items-center gap-1 text-gray-400"><div className="w-1.5 h-1.5 bg-green-500 rounded-full" /> ChatGPT</span>
                <span className="flex items-center gap-1 text-gray-400"><div className="w-1.5 h-1.5 bg-purple-500 rounded-full" /> Perplexity</span>
            </div>
        </div>
    );
}
