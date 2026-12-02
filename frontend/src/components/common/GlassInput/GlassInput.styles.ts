import { Platform, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import { colors, fontSizes, layout, lineHeights, radii, spacing } from '@/theme';

export const webInputOutlineReset: TextStyle | undefined =
  Platform.OS === 'web'
    ? ({ outlineStyle: 'none' } as unknown as TextStyle)
    : undefined;

export const webToggleCursorStyle: ViewStyle | undefined =
  Platform.OS === 'web'
    ? ({ cursor: 'pointer', userSelect: 'none' } as unknown as ViewStyle)
    : undefined;

export const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.pillY,
    marginLeft: spacing.xxs,
    letterSpacing: -0.1,
  },
  labelFocused: {
    color: colors.accent,
  },
  labelError: {
    color: colors.error,
  },
  fieldOuter: {
    position: 'relative',
    borderRadius: radii.inputRing,
  },
  focusGlowRing: {
    position: 'absolute',
    top: -3,
    right: -3,
    bottom: -3,
    left: -3,
    borderRadius: radii.inputRing,
    borderWidth: 3,
  },
  fieldContainer: {
    minHeight: layout.inputMinHeight,
    borderRadius: radii.input,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.cozy,
  },
  fieldDisabled: {
    opacity: 0.6,
  },
  leftIconSlot: {
    marginRight: spacing.snug,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: fontSizes.input,
    fontWeight: '500',
    color: colors.textPrimary,
    paddingVertical: Platform.OS === 'ios' ? spacing.cozy : spacing.fieldY,
  },
  eyeButton: {
    marginLeft: spacing.sm,
    width: layout.eyeButtonSize,
    height: layout.eyeButtonSize,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.tight,
    marginTop: spacing.tight,
    marginLeft: spacing.xxs,
  },
  errorText: {
    flex: 1,
    fontSize: fontSizes.error,
    fontWeight: '500',
    color: colors.error,
    lineHeight: lineHeights.error,
  },
});
