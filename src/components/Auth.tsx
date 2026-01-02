import { useEffect } from 'react';
import { Auth as SupabaseAuth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { useTranslation } from 'react-i18next';
import { supabase } from '../utils/supabaseClient';

interface AuthProps {
  onSignIn: () => void;
}

export function Auth({ onSignIn }: AuthProps) {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        onSignIn();
      }
    });

    return () => subscription.unsubscribe();
  }, [onSignIn]);

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg">
      <SupabaseAuth
        supabaseClient={supabase}
        appearance={{
          theme: ThemeSupa,
          variables: {
            default: {
              colors: {
                brand: '#111827',
                brandAccent: '#374151',
              },
            },
          },
          style: {
            button: {
              borderRadius: '0',
              fontWeight: '300',
              textTransform: 'uppercase',
              letterSpacing: '0.025em',
            },
            input: {
              borderRadius: '0',
              fontWeight: '300',
            },
            divider: {
              marginTop: '1.5rem',
              marginBottom: '1.5rem',
            },
          },
        }}
        providers={['google']}
        redirectTo={window.location.origin}
        localization={{
          variables: {
            sign_in: {
              email_label: t('auth.email'),
              password_label: t('auth.password'),
              button_label: t('auth.signIn'),
              social_provider_text: t('auth.googleSignIn'),
            },
            sign_up: {
              email_label: t('auth.email'),
              password_label: t('auth.password'),
              button_label: t('auth.signIn'),
              social_provider_text: t('auth.googleSignIn'),
            },
          },
        }}
      />
    </div>
  );
}