import React from 'react';
import { View, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useRoute, type RouteProp } from '@react-navigation/native';
import type { HomeStackParamList } from '../navigation/types';

type Rt = RouteProp<HomeStackParamList, 'QrCode'>;

export default function QrCodeScreen() {
  const route = useRoute<Rt>();
  return (
    <View style={styles.container}>
      <QRCode value={route.params.text || ' '} size={300} ecl="M" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
