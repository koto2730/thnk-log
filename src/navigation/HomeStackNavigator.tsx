import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import HomeScreen from '../screens/HomeScreen';
import InputScreen from '../screens/InputScreen';
import EditScreen from '../screens/EditScreen';
import QrCodeScreen from '../screens/QrCodeScreen';
import AiAssistScreen from '../screens/AiAssistScreen';
import DrawerMenuButton from './DrawerMenuButton';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeStackNavigator() {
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
        name="Home"
        component={HomeScreen}
        options={{ title: t('nav.homeTitle'), headerLeft: () => <DrawerMenuButton /> }}
      />
      <Stack.Screen name="Input" component={InputScreen} options={{ title: t('nav.input') }} />
      <Stack.Screen name="Edit" component={EditScreen} options={{ title: t('nav.edit') }} />
      <Stack.Screen name="QrCode" component={QrCodeScreen} options={{ title: t('nav.qrCode') }} />
      <Stack.Screen name="AiAssist" component={AiAssistScreen} options={{ title: t('nav.aiAssist') }} />
    </Stack.Navigator>
  );
}
