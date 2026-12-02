import { StyleSheet } from 'react-native';

import { colors } from '@/theme';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
});

export const stackContentStyle = {
  backgroundColor: colors.canvas,
} as const;
