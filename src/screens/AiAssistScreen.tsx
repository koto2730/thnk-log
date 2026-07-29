import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { SegmentedButtons, TextInput, Button, Text, IconButton } from 'react-native-paper';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSQLiteContext } from 'expo-sqlite';
import { useTranslation } from 'react-i18next';
import type { HomeStackParamList } from '../navigation/types';
import { getAiSettings, getActiveProviderConfig } from '../ai/settings';
import { generateText } from '../ai/providers';
import {
  buildGeneratePrompt,
  buildPolishPrompt,
  buildMultiGeneratePrompt,
  parseMultiGenerateResponse,
} from '../ai/prompts';
import { insertMemosBulk } from '../db/memos';

const MAX_LENGTH = 400;

type Mode = 'polish' | 'generate';

type Nav = NativeStackNavigationProp<HomeStackParamList, 'AiAssist'>;
type Rt = RouteProp<HomeStackParamList, 'AiAssist'>;

export default function AiAssistScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const db = useSQLiteContext();
  const { t } = useTranslation();

  const [mode, setMode] = useState<Mode>(route.params?.initialText ? 'polish' : 'generate');
  const [draftText, setDraftText] = useState(route.params?.initialText ?? '');
  const [instruction, setInstruction] = useState('');
  const [count, setCount] = useState(1);
  const [candidates, setCandidates] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const returnToInput = route.params?.returnToInput ?? false;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const settings = await getAiSettings();
      const provider = settings.activeProvider;
      const config = getActiveProviderConfig(settings);
      if (!provider || !config || !config.apiKey || !config.model) {
        Alert.alert(t('ai.notConfiguredTitle'), t('ai.notConfiguredMessage'));
        return;
      }

      if (mode === 'polish') {
        const prompt = buildPolishPrompt(draftText, MAX_LENGTH);
        const result = await generateText(provider, config, prompt);
        setCandidates([result.trim().slice(0, MAX_LENGTH)]);
      } else if (count === 1) {
        const prompt = buildGeneratePrompt(instruction, MAX_LENGTH);
        const result = await generateText(provider, config, prompt);
        setCandidates([result.trim().slice(0, MAX_LENGTH)]);
      } else {
        const prompt = buildMultiGeneratePrompt(instruction, count, MAX_LENGTH);
        const result = await generateText(provider, config, prompt);
        setCandidates(parseMultiGenerateResponse(result, MAX_LENGTH));
      }
    } catch (error) {
      Alert.alert(t('ai.error'), error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCandidate = (index: number) => {
    setCandidates((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateCandidate = (index: number, text: string) => {
    setCandidates((prev) => prev.map((c, i) => (i === index ? text : c)));
  };

  const handleAccept = async () => {
    if (candidates.length === 0) return;
    if (candidates.length === 1 && returnToInput) {
      navigation.navigate('Input', { aiGeneratedText: candidates[0] });
      return;
    }
    const now = new Date().toISOString();
    await insertMemosBulk(
      db,
      candidates.map((content) => ({ content, createdAt: now, dueDate: now, checked: false }))
    );
    navigation.navigate('Home');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <SegmentedButtons
        value={mode}
        onValueChange={(value) => setMode(value as Mode)}
        buttons={[
          { value: 'polish', label: t('ai.modePolish') },
          { value: 'generate', label: t('ai.modeGenerate') },
        ]}
        style={styles.segmented}
      />

      {mode === 'polish' ? (
        <TextInput
          mode="outlined"
          multiline
          label={t('ai.draftLabel')}
          value={draftText}
          onChangeText={setDraftText}
          style={styles.multilineInput}
        />
      ) : (
        <>
          <TextInput
            mode="outlined"
            multiline
            label={t('ai.instructionLabel')}
            placeholder={t('ai.instructionPlaceholder')}
            value={instruction}
            onChangeText={setInstruction}
            style={styles.input}
          />
          <View style={styles.countRow}>
            <Text>{t('ai.count')}</Text>
            <IconButton icon="minus" onPress={() => setCount((c) => Math.max(1, c - 1))} />
            <Text variant="titleMedium">{count}</Text>
            <IconButton icon="plus" onPress={() => setCount((c) => Math.min(10, c + 1))} />
          </View>
        </>
      )}

      <Button
        mode="contained"
        onPress={handleGenerate}
        loading={loading}
        disabled={loading || (mode === 'polish' ? !draftText.trim() : !instruction.trim())}
        style={styles.button}
      >
        {mode === 'polish' ? t('ai.polishButton') : t('ai.generateButton')}
      </Button>

      {candidates.map((candidate, index) => (
        <View key={index} style={styles.candidateCard}>
          <TextInput
            mode="outlined"
            multiline
            value={candidate}
            onChangeText={(text) => handleUpdateCandidate(index, text)}
            style={styles.candidateInput}
          />
          <View style={styles.candidateFooter}>
            <Text style={styles.candidateCounter}>
              {candidate.length}/{MAX_LENGTH}
            </Text>
            <IconButton icon="close" onPress={() => handleRemoveCandidate(index)} />
          </View>
        </View>
      ))}

      {candidates.length > 0 && (
        <Button mode="contained" onPress={handleAccept} style={styles.button}>
          {candidates.length === 1 && returnToInput ? t('ai.adopt') : t('common.save')}
        </Button>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16 },
  segmented: { marginBottom: 16 },
  input: { marginBottom: 12 },
  multilineInput: { marginBottom: 12, minHeight: 120 },
  countRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  button: { marginTop: 8 },
  candidateCard: { marginTop: 16 },
  candidateInput: { minHeight: 80 },
  candidateFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  candidateCounter: { opacity: 0.6, marginLeft: 8 },
});
