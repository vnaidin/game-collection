import { List, Paper, Text, Title } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import type { TenMatcherRule } from '@/types';

const Rules = () => {
  const { t } = useTranslation('ten-matcher');
  const rules = t('rules', { returnObjects: true }) as TenMatcherRule[];

  return (
    <Paper withBorder radius="md" p="lg" maw={600} mx="auto">
      <Title order={2} mb="md">
        {t('gameRulesTitle')}
      </Title>
      <List spacing="sm">
        {rules.map((rule) => (
          <List.Item key={rule.title}>
            <Text fw={700}>{rule.title}</Text>
            <Text>{rule.description}</Text>
          </List.Item>
        ))}
      </List>
    </Paper>
  );
};

export default Rules;
