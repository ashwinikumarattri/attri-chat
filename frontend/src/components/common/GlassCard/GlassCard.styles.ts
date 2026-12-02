import { Platform, StyleSheet, type ViewStyle } from 'react-native';

import { colors, radii, spacing } from '@/theme';

export const webBackdropStyle: ViewStyle | undefined =
  Platform.OS === 'web'
    ? ({
        backdropFilter: 'blur(18px)',
        WebkitBackdropFilter: 'blur(18px)',
      } as unknown as ViewStyle)
    : undefined;

export const styles = StyleSheet.create({
  shadowWrapper: Platform.select<ViewStyle>({
    android: {
      elevation: 0,
    },
    default: {
      shadowColor: colors.shadowSlate,
      shadowOffset: { width: 0, height: spacing.snug },
      shadowOpacity: 0.06,
      shadowRadius: radii.card,
    },
  }),
  surface: {
    overflow: 'hidden',
  },
  fallbackSurface: Platform.select<ViewStyle>({
    android: {
      backgroundColor: colors.glassAndroidBg,
      borderWidth: 1,
      borderColor: colors.glassAndroidBorder,
    },
    default: {
      backgroundColor: colors.glassFallbackBg,
      borderWidth: 1,
      borderColor: colors.glassFallbackBorder,
    },
  }),
});
