import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { Button, Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useTranslation } from 'react-i18next';
import { upsertMemo } from '../db/memos';

export default function QrCameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scannedText, setScannedText] = useState<string | null>(null);
  const db = useSQLiteContext();
  const navigation = useNavigation();
  const { t } = useTranslation();

  useEffect(() => {
    if (!scannedText) return;
    Alert.alert(t('qrCamera.confirmTitle'), `${t('qrCamera.confirmMessage')}\n\n${scannedText}`, [
      { text: t('common.cancel'), style: 'cancel', onPress: () => setScannedText(null) },
      {
        text: t('common.ok'),
        onPress: async () => {
          const now = new Date().toISOString();
          await upsertMemo(db, { content: scannedText, dueDate: now });
          setScannedText(null);
          navigation.goBack();
        },
      },
    ]);
  }, [scannedText, db, navigation, t]);

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text>{t('qrCamera.permissionDenied')}</Text>
        <Button onPress={requestPermission}>{t('common.confirm')}</Button>
      </View>
    );
  }

  const handleScanned = (result: BarcodeScanningResult) => {
    if (scannedText) return;
    setScannedText(result.data);
  };

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={handleScanned}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
