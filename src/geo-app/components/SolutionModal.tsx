import { useState } from 'react';
import { X, Copy, Check, Terminal } from 'lucide-react';

interface SolutionModalProps {
    isOpen: boolean;
    onClose: () => void;
    isLoading: boolean;
    code: string | null;
    issue: string;
}

export function SolutionModal({ isOpen, onClose, isLoading, code, issue }: SolutionModalProps) {
    const [copied, setCopied] = useState(false);

    if (!isOpen) return null;

    const handleCopy = () => {
        if (code) {
            navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-2xl bg-[#0d0d12] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-fade-in">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/5">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/10 rounded-lg">
                            <Terminal className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">AI Solution Generator</h3>
                            <p className="text-xs text-gray-400">Fixing: {issue}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-12 space-y-4">
                            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                            <p className="text-sm text-gray-400 animate-pulse">Generating optimized code...</p>
                        </div>
                    ) : (
                        <div className="relative group">
                            <div className="absolute top-3 right-3 z-10">
                                <button
                                    onClick={handleCopy}
                                    className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-lg transition-colors backdrop-blur-md"
                                >
                                    {copied ? (
                                        <>
                                            <Check className="w-3 h-3 text-green-400" />
                                            Copied!
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-3 h-3" />
                                            Copy Code
                                        </>
                                    )}
                                </button>
                            </div>
                            <pre className="w-full h-64 p-4 bg-[#0a0a0f] rounded-xl border border-white/5 overflow-auto custom-scrollbar font-mono text-sm text-gray-300">
                                <code>{code}</code>
                            </pre>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 bg-white/5 flex justify-end gap-3 text-sm">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleCopy}
                        disabled={isLoading}
                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Use Solution
                    </button>
                </div>
            </div>
        </div>
    );
}
