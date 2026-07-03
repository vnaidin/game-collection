import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useParams } from 'react-router-dom';
import AppLayout from '@/layout/AppLayout';
import { DEFAULT_LANGUAGE, isSupportedLanguage } from '@/settings/languages';

const LanguageLayout = () => {
  const { lng } = useParams<{ lng: string }>();
  const { i18n } = useTranslation();

  useEffect(() => {
    if (isSupportedLanguage(lng)) {
      i18n.changeLanguage(lng);
    }
  }, [lng, i18n]);

  if (!isSupportedLanguage(lng)) {
    return <Navigate to={`/${DEFAULT_LANGUAGE}`} replace />;
  }

  return <AppLayout />;
};

export default LanguageLayout;
