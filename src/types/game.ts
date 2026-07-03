import type { ComponentType } from 'react';
import type { LanguageCode } from '@/settings/languages';

export interface GameDefinition {
  id: string;
  component: ComponentType;
  translations: Partial<Record<LanguageCode, Record<string, unknown>>>;
}
