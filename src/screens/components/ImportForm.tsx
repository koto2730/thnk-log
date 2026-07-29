import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Checkbox, Button, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';

type Props = {
  onImport: (text: string, skipHeader: boolean) => Promise<number>;
};

export default function ImportForm({ onImport }: Props) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [text, setText] = useState('');
  const [skipHeader, setSkipHeader] = useState(true);

  const handleImport = async () => {
    const count = await onImport(text, skipHeader);
    Alert.alert(t('import.done', { count }));
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <TextInput
        mode="outlined"
        multiline
        placeholder={t('import.pasteHere')}
        value={text}
        onChangeText={setText}
        style={styles.input}
      />
      <View style={styles.row}>
        <Checkbox status={skipHeader ? 'checked' : 'unchecked'} onPress={() => setSkipHeader((v) => !v)} />
        <Text onPress={() => setSkipHeader((v) => !v)}>{t('import.skipHeader')}</Text>
      </View>
      <Button mode="contained" onPress={handleImport} disabled={!text.trim()}>
        {t('import.importButton')}
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  input: { flex: 1, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
});
