import { X } from 'lucide-react';

export function OptimizationTips() {
    return (
        <div className="space-y-4">
            <div className="bg-white/5 border border-white/10 p-4 rounded-xl">
                <h3 className="font-bold text-white mb-2">Immediate Actions</h3>
                <ul className="space-y-2 text-sm text-gray-400">
                    <li className="flex items-center gap-2">
                        <X className="w-4 h-4 text-red-500" />
                        Add Article Schema to Blog Posts
                    </li>
                    <li className="flex items-center gap-2">
                        <X className="w-4 h-4 text-red-500" />
                        Improve "About Us" page entity clarity
                    </li>
                </ul>
            </div>
        </div>
    )
}
