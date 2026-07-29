import React, { useEffect, useLayoutEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, IconButton, Button, Text, useTheme } from 'react-native-paper';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { useSQLiteContext } from 'expo-sqlite';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import type { HomeStackParamList } from '../navigation/types';
import { upsertMemo } from '../db/memos';
import { formatDate } from '../utils/date';

const MAX_LENGTH = 400;

type Nav = NativeStackNavigationProp<HomeStackParamList, 'Input'>;
type Rt = RouteProp<HomeStackParamList, 'Input'>;

export default function InputScreen() {
  const db = useSQLiteContext();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const { t } = useTranslation();
  const theme = useTheme();
  const [content, setContent] = useState('');
  const [dueDate, setDueDate] = useState(() => new Date());
  const [pickerVisible, setPickerVisible] = useState(false);

  useEffect(() => {
    const aiText = route.params?.aiGeneratedText;
    if (aiText) {
      setContent(aiText);
      navigation.setParams({ aiGeneratedText: undefined });
    }
  }, [route.params?.aiGeneratedText, navigation]);

  const handleSave = async () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    await upsertMemo(db, { content: trimmed, dueDate: dueDate.toISOString() });
    setContent('');
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <IconButton
            icon="robot-outline"
            iconColor={theme.colors.onPrimaryContainer}
            onPress={() => navigation.navigate('AiAssist', { initialText: content, returnToInput: true })}
          />
          <IconButton icon="content-save" iconColor={theme.colors.onPrimaryContainer} onPress={handleSave} />
        </View>
      ),
    });
  }, [navigation, content, dueDate, theme]);

  return (
    <View style={styles.container}>
      <Button icon="calendar" onPress={() => setPickerVisible(true)}>
        {formatDate(dueDate.toISOString())}
      </Button>
      <DateTimePickerModal
        isVisible={pickerVisible}
        mode="date"
        date={dueDate}
        onConfirm={(date) => {
          setDueDate(date);
          setPickerVisible(false);
        }}
        onCancel={() => setPickerVisible(false)}
      />
      <TextInput
        mode="outlined"
        multiline
        maxLength={MAX_LENGTH}
        placeholder={t('input.placeholder')}
        value={content}
        onChangeText={setContent}
        style={styles.input}
      />
      <Text style={styles.counter}>
        {content.length}/{MAX_LENGTH}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  input: { flex: 1, marginTop: 8 },
  counter: { alignSelf: 'flex-end', marginTop: 4, opacity: 0.6 },
  headerActions: { flexDirection: 'row' },
});
