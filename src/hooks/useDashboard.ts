import { useState, useCallback } from 'react';
import { getUserAnalyses, saveAnalysis, deleteAnalysis } from '../utils/supabaseClient';
import { getDashboardData, saveDashboardData } from '../utils/dashboardCache';
import type { Analysis } from '../types';

export function useDashboard(isAuthenticated: boolean) {
    const [showDashboard, setShowDashboard] = useState(false);
    const [showHistoryPanel, setShowHistoryPanel] = useState(false);
    const [previousAnalyses, setPreviousAnalyses] = useState<Analysis[]>([]);
    const [isLoadingAnalyses, setIsLoadingAnalyses] = useState(false);
    const [isRefreshingData, setIsRefreshingData] = useState(false);
    const [dashboardError, setDashboardError] = useState<string | null>(null);

    const loadUserAnalyses = useCallback(async (forceRefresh = false) => {
        if (!isAuthenticated) return;

        if (!forceRefresh) {
            const cachedData = getDashboardData();
            if (cachedData) {
                setPreviousAnalyses(cachedData);
                return;
            }
        }

        setIsLoadingAnalyses(true);
        setDashboardError(null);

        try {
            const analyses = await getUserAnalyses();
            setPreviousAnalyses(analyses);
            saveDashboardData(analyses);
        } catch (error) {
            console.error('Error loading analyses:', error);
            setDashboardError(error instanceof Error ? error.message : 'Error loading analyses');
            setPreviousAnalyses([]);
        } finally {
            setIsLoadingAnalyses(false);
        }
    }, [isAuthenticated]);

    const refreshDashboardData = async () => {
        setIsRefreshingData(true);
        await loadUserAnalyses(true);
        setIsRefreshingData(false);
    };

    return {
        showDashboard,
        setShowDashboard,
        showHistoryPanel,
        setShowHistoryPanel,
        previousAnalyses,
        setPreviousAnalyses, // Exporting setter for clearing on signout if needed
        isLoadingAnalyses,
        isRefreshingData,
        dashboardError,
        loadUserAnalyses,
        refreshDashboardData,
        deleteUserAnalysis: async (id: string) => {
            await deleteAnalysis(id);
            await loadUserAnalyses(true);
        }
    };
}
