import { useState, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';
import { clearDashboardCache } from '../utils/dashboardCache';

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session);
      if (session) {
        setShowAuthModal(false);
      } else {
        clearDashboardCache();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return {
    isAuthenticated,
    showAuthModal,
    setShowAuthModal,
    handleSignOut
  };
}
