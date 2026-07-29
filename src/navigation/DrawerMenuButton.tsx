import React from 'react';
import { IconButton, useTheme } from 'react-native-paper';
import { useNavigation, DrawerActions } from '@react-navigation/native';

export default function DrawerMenuButton() {
  const navigation = useNavigation();
  const theme = useTheme();
  return (
    <IconButton
      icon="menu"
      iconColor={theme.colors.onPrimaryContainer}
      onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
    />
  );
}
