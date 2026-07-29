import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Alert } from 'react-native';
import { List, Text, Divider } from 'react-native-paper';
import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useTranslation } from 'react-i18next';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import type { OtherStackParamList } from '../navigation/types';
import { countMemos, vacuumDb, fetchAllMemos } from '../db/memos';
import { serializeMemosToCsv } from '../utils/csv';

type Nav = NavigationProp<OtherStackParamList, 'About'>;

export default function AboutScreen() {
  const db = useSQLiteContext();
  const navigation = useNavigation<Nav>();
  const { t } = useTranslation();
  const [count, setCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      countMemos(db).then(setCount);
    }, [db])
  );

  const handleVacuum = async () => {
    await vacuumDb(db);
    Alert.alert(t('about.vacuumDone'));
  };

  const handleExport = () => {
    Alert.alert(t('about.exportConfirmTitle'), undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.ok'),
        onPress: async () => {
          const all = await fetchAllMemos(db);
          const csv = serializeMemosToCsv(all);
          const file = new File(Paths.cache, `thnklog-export-${Date.now()}.csv`);
          file.create();
          file.write(csv);
          await Sharing.shareAsync(file.uri, { mimeType: 'text/csv' });
          file.delete();
          Alert.alert(t('about.exportDone'));
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.description}>{t('about.appDescription')}</Text>
      <List.Item
        title={t('nav.qrCamera')}
        left={(props) => <List.Icon {...props} icon="qrcode-scan" />}
        onPress={() => navigation.navigate('QrCamera')}
      />
      <Divider />
      <List.Item
        title={t('about.vacuum')}
        left={(props) => <List.Icon {...props} icon="broom" />}
        onPress={handleVacuum}
      />
      <Divider />
      <List.Item
        title={t('about.exportCsv')}
        left={(props) => <List.Icon {...props} icon="export" />}
        onPress={handleExport}
      />
      <Divider />
      <List.Item
        title={t('about.importCsv')}
        left={(props) => <List.Icon {...props} icon="import" />}
        onPress={() => navigation.navigate('Import')}
      />
      <Divider />
      <List.Item
        title={t('about.importLegacyCsv')}
        left={(props) => <List.Icon {...props} icon="database-import" />}
        onPress={() => navigation.navigate('ImportLegacy')}
      />
      <Divider />
      <List.Item
        title={t('nav.aiSettings')}
        left={(props) => <List.Icon {...props} icon="robot-outline" />}
        onPress={() => navigation.navigate('AiSettings')}
      />
      <Divider />
      <Text style={styles.count}>{t('about.memoCount', { count })}</Text>
      <Text style={styles.license}>{t('about.license')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  description: { padding: 16 },
  count: { padding: 16 },
  license: { padding: 16, opacity: 0.6, fontSize: 12 },
});
