import React, { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, IconButton, Button, Text, useTheme } from 'react-native-paper';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { useSQLiteContext } from 'expo-sqlite';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import type { HomeStackParamList } from '../navigation/types';
import { getMemo, upsertMemo, deleteMemo } from '../db/memos';
import { formatDate } from '../utils/date';

type Nav = NativeStackNavigationProp<HomeStackParamList, 'Edit'>;
type Rt = RouteProp<HomeStackParamList, 'Edit'>;

const MAX_LENGTH = 400;

export default function EditScreen() {
  const db = useSQLiteContext();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Rt>();
  const { t } = useTranslation();
  const theme = useTheme();
  const { id } = route.params;

  const [content, setContent] = useState('');
  const [createdAt, setCreatedAt] = useState<string | undefined>();
  const [dueDate, setDueDate] = useState(() => new Date());
  const [pickerVisible, setPickerVisible] = useState(false);

  useEffect(() => {
    (async () => {
      const memo = await getMemo(db, id);
      if (memo) {
        setContent(memo.content);
        setCreatedAt(memo.createdAt);
        setDueDate(new Date(memo.dueDate));
      }
    })();
  }, [db, id]);

  const handleSave = useCallback(async () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    await upsertMemo(db, { id, content: trimmed, dueDate: dueDate.toISOString(), createdAt });
    navigation.goBack();
  }, [db, id, content, dueDate, createdAt, navigation]);

  const handleDeletePress = useCallback(() => {
    Alert.alert(t('edit.deleteConfirmTitle'), t('edit.deleteConfirmMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.ok'),
        style: 'destructive',
        onPress: async () => {
          await deleteMemo(db, id);
          navigation.goBack();
        },
      },
    ]);
  }, [db, id, navigation, t]);

  const handleShowQr = useCallback(() => {
    navigation.navigate('QrCode', { text: content });
  }, [navigation, content]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <IconButton icon="qrcode" iconColor={theme.colors.onPrimaryContainer} onPress={handleShowQr} />
          <IconButton icon="delete" iconColor={theme.colors.onPrimaryContainer} onPress={handleDeletePress} />
          <IconButton icon="content-save" iconColor={theme.colors.onPrimaryContainer} onPress={handleSave} />
        </View>
      ),
    });
  }, [navigation, handleShowQr, handleDeletePress, handleSave, theme]);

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
