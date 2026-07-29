import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Alert } from 'react-native';
import { SegmentedButtons, TextInput, Button, Text, ActivityIndicator } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { AiProvider, AiSettings } from '../ai/types';
import { getAiSettings, saveAiSettings } from '../ai/settings';
import { generateText } from '../ai/providers';

const EMPTY_SETTINGS: AiSettings = {
  activeProvider: null,
  openai: { apiKey: '', model: '' },
  anthropic: { apiKey: '', model: '' },
  google: { apiKey: '', model: '' },
};

const MODEL_PLACEHOLDERS: Record<AiProvider, string> = {
  openai: '例: gpt-4.1-mini（要確認・変更される場合があります）',
  anthropic: '例: claude-haiku-4-5-20251001',
  google: '例: gemini-3.5-flash-lite（要確認・変更される場合があります）',
};

export default function AiSettingsScreen() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<AiSettings>(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    getAiSettings().then((s) => {
      setSettings(s);
      setLoading(false);
    });
  }, []);

  const provider = settings.activeProvider;
  const config = provider ? settings[provider] : null;

  const updateConfig = (patch: Partial<{ apiKey: string; model: string }>) => {
    if (!provider) return;
    setSettings((prev) => ({ ...prev, [provider]: { ...prev[provider], ...patch } }));
  };

  const handleSave = async () => {
    await saveAiSettings(settings);
    Alert.alert(t('ai.saved'));
  };

  const handleTest = async () => {
    if (!provider || !config) return;
    setTesting(true);
    try {
      await generateText(provider, config, 'Reply with the single word OK.');
      Alert.alert(t('ai.testSuccess'));
    } catch (error) {
      Alert.alert(t('ai.testFailed'), error instanceof Error ? error.message : String(error));
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return <ActivityIndicator style={styles.loading} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text variant="titleMedium">{t('ai.provider')}</Text>
      <SegmentedButtons
        value={provider ?? ''}
        onValueChange={(value) => setSettings((prev) => ({ ...prev, activeProvider: value as AiProvider }))}
        buttons={[
          { value: 'openai', label: 'OpenAI' },
          { value: 'anthropic', label: 'Anthropic' },
          { value: 'google', label: 'Google' },
        ]}
        style={styles.segmented}
      />

      {provider && config && (
        <>
          <TextInput
            mode="outlined"
            label={t('ai.apiKey')}
            value={config.apiKey}
            onChangeText={(value) => updateConfig({ apiKey: value })}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
          <TextInput
            mode="outlined"
            label={t('ai.model')}
            placeholder={MODEL_PLACEHOLDERS[provider]}
            value={config.model}
            onChangeText={(value) => updateConfig({ model: value })}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
          <Button mode="outlined" onPress={handleTest} loading={testing} disabled={testing} style={styles.button}>
            {t('ai.testConnection')}
          </Button>
        </>
      )}

      <Button mode="contained" onPress={handleSave} style={styles.button}>
        {t('common.save')}
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  loading: { flex: 1, justifyContent: 'center' },
  segmented: { marginTop: 8, marginBottom: 16 },
  input: { marginBottom: 12 },
  button: { marginTop: 8 },
});
