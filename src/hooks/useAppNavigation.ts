import { useState } from 'react';
import type { Analysis, XRayImage } from '../types';

interface NavigationProps {
    showDashboard: boolean;
    analysis: Analysis | null;
    isAnalyzing: boolean;
    showQuestionnaire: boolean;
    xrayImage: XRayImage;
}

export function useAppNavigation() {
    const [showLanguageSelector, setShowLanguageSelector] = useState(true);

    const getCurrentStep = ({
        showDashboard,
        analysis,
        isAnalyzing,
        showQuestionnaire,
        xrayImage
    }: NavigationProps) => {
        if (showLanguageSelector) return 1;
        if (showDashboard) return 1;
        if (analysis || isAnalyzing) return 4;
        if (showQuestionnaire && xrayImage.preview) return 3;
        if (xrayImage.preview) return 3;
        return 2;
    };

    return {
        showLanguageSelector,
        setShowLanguageSelector,
        getCurrentStep
    };
}
