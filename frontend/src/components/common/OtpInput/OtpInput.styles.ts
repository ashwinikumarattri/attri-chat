import { Platform, StyleSheet, type TextStyle } from 'react-native';

import { colors, fontSizes, layout, lineHeights, radii, spacing } from '@/theme';

export const webInputOutlineReset: TextStyle | undefined =
  Platform.OS === 'web'
    ? ({ outlineStyle: 'none' } as unknown as TextStyle)
    : undefined;

export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
  },
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  boxSlot: {
    flex: 1,
    maxWidth: layout.otpBoxMaxWidth,
    height: layout.otpBoxHeight,
    position: 'relative',
  },
  glowRing: {
    position: 'absolute',
    top: -3,
    right: -3,
    bottom: -3,
    left: -3,
    borderRadius: radii.inputRing,
    borderWidth: 3,
  },
  boxSurface: {
    flex: 1,
    borderRadius: radii.input,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.shadowSlate,
    shadowOffset: { width: 0, height: spacing.xs },
    shadowOpacity: 0.04,
    shadowRadius: spacing.sm,
    elevation: 1,
  },
  boxDisabled: {
    opacity: 0.6,
  },
  digitInput: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    fontSize: fontSizes.otpDigit,
    fontWeight: '700',
    color: colors.textPrimary,
    padding: 0,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.tight,
    marginTop: spacing.md,
  },
  errorText: {
    fontSize: fontSizes.error,
    fontWeight: '500',
    color: colors.error,
    lineHeight: lineHeights.error,
    textAlign: 'center',
  },
});
