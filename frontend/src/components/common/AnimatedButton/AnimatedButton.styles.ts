import { Platform, StyleSheet, type ViewStyle } from 'react-native';

import { colors, fontSizes, layout, radii, spacing } from '@/theme';

export const absoluteFill = StyleSheet.absoluteFill;

export const webCursorStyle: ViewStyle | undefined =
  Platform.OS === 'web'
    ? ({ cursor: 'pointer', userSelect: 'none' } as unknown as ViewStyle)
    : undefined;

export const webDisabledCursorStyle: ViewStyle | undefined =
  Platform.OS === 'web'
    ? ({ cursor: 'not-allowed' } as unknown as ViewStyle)
    : undefined;

export function getSpinnerStyle(size: number, color: string): ViewStyle {
  return {
    width: size,
    height: size,
    borderRadius: size / 2,
    borderWidth: 2.5,
    borderColor:
      color === colors.surfaceWhite
        ? colors.spinnerTrackLight
        : colors.spinnerTrackDark,
    borderTopColor: color,
    borderRightColor: color,
  };
}

export const styles = StyleSheet.create({
  buttonBase: {
    height: layout.buttonHeight,
    borderRadius: radii.xl,
    paddingHorizontal: spacing.relaxed,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  primaryBase: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: spacing.sm },
    shadowOpacity: 0.24,
    shadowRadius: radii.xl,
    elevation: 5,
  },
  secondaryBase: {
    borderWidth: 1,
    borderColor: colors.secondaryButtonBorder,
    shadowColor: colors.shadowSlate,
    shadowOffset: { width: 0, height: spacing.xs },
    shadowOpacity: 0.05,
    shadowRadius: spacing.md,
    elevation: 2,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: fontSizes.lg,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  primaryLabel: {
    color: colors.surfaceWhite,
  },
  secondaryLabel: {
    color: colors.textPrimary,
  },
  iconLeft: {
    marginRight: spacing.sm,
  },
  iconRight: {
    marginLeft: spacing.sm,
  },
  spinnerOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
