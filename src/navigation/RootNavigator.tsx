import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useTranslation } from 'react-i18next';
import HomeStackNavigator from './HomeStackNavigator';
import OtherStackNavigator from './OtherStackNavigator';
import type { DrawerParamList } from './types';

const Drawer = createDrawerNavigator<DrawerParamList>();

export default function RootNavigator() {
  const { t } = useTranslation();
  return (
    <Drawer.Navigator screenOptions={{ headerShown: false }}>
      <Drawer.Screen name="HomeStack" component={HomeStackNavigator} options={{ title: t('nav.homeTitle') }} />
      <Drawer.Screen name="OtherStack" component={OtherStackNavigator} options={{ title: t('nav.otherTitle') }} />
    </Drawer.Navigator>
  );
}
