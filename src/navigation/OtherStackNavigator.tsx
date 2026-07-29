import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import AboutScreen from '../screens/AboutScreen';
import QrCameraScreen from '../screens/QrCameraScreen';
import ImportScreen from '../screens/ImportScreen';
import ImportLegacyScreen from '../screens/ImportLegacyScreen';
import AiSettingsScreen from '../screens/AiSettingsScreen';
import DrawerMenuButton from './DrawerMenuButton';
import type { OtherStackParamList } from './types';

const Stack = createNativeStackNavigator<OtherStackParamList>();

export default function OtherStackNavigator() {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.primaryContainer },
        headerTintColor: theme.colors.onPrimaryContainer,
      }}
    >
      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{ title: t('nav.about'), headerLeft: () => <DrawerMenuButton /> }}
      />
      <Stack.Screen name="QrCamera" component={QrCameraScreen} options={{ title: t('nav.qrCamera') }} />
      <Stack.Screen name="Import" component={ImportScreen} options={{ title: t('nav.import') }} />
      <Stack.Screen
        name="ImportLegacy"
        component={ImportLegacyScreen}
        options={{ title: t('nav.importLegacy') }}
      />
      <Stack.Screen name="AiSettings" component={AiSettingsScreen} options={{ title: t('nav.aiSettings') }} />
    </Stack.Navigator>
  );
}
