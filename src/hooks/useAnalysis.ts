import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { analyzeXRay } from '../utils/gemini';
import { saveToCache, getFromCache, clearCache } from '../utils/cache';
import type { Analysis, XRayImage, PregnancyQuestions } from '../types';

export function useAnalysis() {
    const { i18n } = useTranslation();

    const [xrayImage, setXrayImage] = useState<XRayImage>(() => {
        return getFromCache<XRayImage>('XRAY_IMAGE') || {
            file: null,
            preview: '',
        };
    });

    const [showCamera, setShowCamera] = useState(false);
    const [analysis, setAnalysis] = useState<Analysis | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showQuestionnaire, setShowQuestionnaire] = useState(false);
    const [pregnancyDetails, setPregnancyDetails] = useState<PregnancyQuestions | null>(() => {
        return getFromCache<PregnancyQuestions>('PREGNANCY_DETAILS') || null;
    });

    useEffect(() => {
        if (xrayImage.preview) {
            saveToCache('XRAY_IMAGE', xrayImage);
        }
    }, [xrayImage]);

    useEffect(() => {
        if (pregnancyDetails) {
            saveToCache('PREGNANCY_DETAILS', pregnancyDetails);
        }
    }, [pregnancyDetails]);

    const handleImageSelect = (file: File) => {
        setError(null);
        const reader = new FileReader();
        reader.onloadend = () => {
            setXrayImage({
                file,
                preview: reader.result as string,
            });
            setShowQuestionnaire(true);
        };
        reader.readAsDataURL(file);
    };

    const handleCameraCapture = (imageSrc: string) => {
        setError(null);
        setXrayImage({
            file: null,
            preview: imageSrc,
        });
        setShowQuestionnaire(true);
        setShowCamera(false);
    };

    const clearAnalysisState = () => {
        setAnalysis(null);
        setShowQuestionnaire(false);
        clearCache();
        setPregnancyDetails(null);
    };

    const handleAnalyze = async (pregnancyQuestions?: PregnancyQuestions) => {
        if (!xrayImage.preview) return;

        setIsAnalyzing(true);
        setError(null);
        try {
            const result = await analyzeXRay(xrayImage.preview, pregnancyQuestions, i18n.language);
            setAnalysis(result);
            setShowQuestionnaire(false);
            clearCache(); // Keep cache until success? Application logic says clearCache after success.
            setPregnancyDetails(null);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'An error occurred while analyzing the image');
            setAnalysis(null);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const resetAnalysis = () => {
        setAnalysis(null);
        setXrayImage({ file: null, preview: '' });
        setShowQuestionnaire(false);
        clearCache();
    };

    return {
        xrayImage,
        analysis,
        setAnalysis,
        isAnalyzing,
        error,
        setError,
        showQuestionnaire,
        setShowQuestionnaire,
        pregnancyDetails,
        setPregnancyDetails,
        handleImageSelect,
        handleCameraCapture,
        handleAnalyze,
        resetAnalysis,
        clearAnalysisState,
        showCamera,
        setShowCamera
    };
}
