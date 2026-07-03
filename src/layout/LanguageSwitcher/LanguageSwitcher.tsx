import { Select } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { SUPPORTED_LANGUAGES } from '@/settings/languages';

const LanguageSwitcher = () => {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);
  const currentLanguage = segments[0];

  const handleChange = (value: string | null) => {
    if (!value) return;
    const nextSegments = [...segments];
    nextSegments[0] = value;
    navigate(`/${nextSegments.join('/')}`);
  };

  return (
    <Select
      aria-label={t('language.label')}
      value={currentLanguage}
      onChange={handleChange}
      data={SUPPORTED_LANGUAGES.map((language) => ({
        value: language.code,
        label: language.nativeName,
      }))}
      allowDeselect={false}
      w={140}
    />
  );
};

export default LanguageSwitcher;
